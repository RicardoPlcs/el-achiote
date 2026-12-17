import { Injectable, computed } from '@angular/core';
import { COMPRAS_POR_DIA, PESOS_POR_PUNTO, Recompensa } from '../datos/puntos';
import { senalGuardada } from './memoria';
import { firmar, leerPase, periodoActual } from './pase';

export interface Cliente {
  codigo: string;
  nombre: string;
  telefono: string;
  /** Secreto con el que se firma el QR. Falta si la tarjeta se creó en otro dispositivo. */
  clave?: string;
}

/** Solo un QR vigente permite canjear; con los demás únicamente se suman puntos. */
export type Lectura = 'vigente' | 'vencido' | 'usado' | 'sin comprobar';

export interface Movimiento {
  id: string;
  codigo: string;
  fecha: number;
  detalle: string;
  /** Pesos de la compra; 0 en los canjes. */
  monto: number;
  /** Positivo si suma, negativo si se canjea. */
  puntos: number;
  /** Número de ticket. No se puede repetir. */
  ticket?: string;
}

/** Sin letras ni números que se confundan (0, O, 1, I, L). */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const FORMATO = /^ACH-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

function codigoNuevo(): string {
  const azar = crypto.getRandomValues(new Uint32Array(8));
  const t = Array.from(azar, (n) => LETRAS[n % LETRAS.length]).join('');
  return `ACH-${t.slice(0, 4)}-${t.slice(4)}`;
}

/** Acepta el código como venga: minúsculas, sin guiones o con espacios. */
export function normalizarCodigo(texto: string): string | null {
  const t = texto.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^ACH/, '');
  const codigo = `ACH-${t.slice(0, 4)}-${t.slice(4)}`;
  return FORMATO.test(codigo) ? codigo : null;
}

/**
 * Clientes y puntos. Hoy vive en el navegador; con base de datos, el servidor
 * debe calcular los puntos y revisar que quien los suma sea un empleado.
 */
@Injectable({ providedIn: 'root' })
export class ClubService {
  readonly clientes = senalGuardada<Cliente[]>('achiote.clientes', []);
  readonly movimientos = senalGuardada<Movimiento[]>('achiote.movimientos', []);
  readonly miCodigo = senalGuardada<string>('achiote.mi-codigo', '');
  private readonly pasesUsados = senalGuardada<string[]>('achiote.pases-usados', []);
  readonly miTarjeta = computed(() => this.buscar(this.miCodigo()));

  constructor() {
    const mia = this.miTarjeta();
    if (mia && !mia.clave) {
      this.clientes.update((l) => l.map((c) => (c.codigo === mia.codigo ? { ...c, clave: crypto.randomUUID() } : c)));
    }
  }

  /** Revisa lo que leyó el escáner. Un QR vigente queda gastado al leerse. */
  async revisar(texto: string): Promise<{ codigo: string; lectura: Lectura } | null> {
    const pase = leerPase(texto);
    if (!pase) {
      const codigo = normalizarCodigo(texto);
      return codigo ? { codigo, lectura: 'sin comprobar' } : null;
    }
    const { codigo, periodo, firma } = pase;
    const clave = this.buscar(codigo)?.clave;
    if (!clave) return { codigo, lectura: 'sin comprobar' };
    if (firma !== (await firmar(clave, codigo, periodo))) return null;
    const antiguedad = periodoActual() - periodo;
    if (antiguedad < 0 || antiguedad > 1) return { codigo, lectura: 'vencido' };
    if (this.pasesUsados().includes(firma)) return { codigo, lectura: 'usado' };
    this.pasesUsados.update((l) => [firma, ...l].slice(0, 200));
    return { codigo, lectura: 'vigente' };
  }

  /** Motivo por el que una compra no puede sumar puntos, o texto vacío si todo está bien. */
  impedimento(codigo: string, ticket: string): string {
    const t = ticket.trim().toUpperCase();
    if (!t) return 'Escribe el número del ticket.';
    if (this.movimientos().some((m) => m.ticket === t)) return `El ticket ${t} ya sumó puntos.`;
    const hoy = new Date().toDateString();
    const compras = this.historial(codigo).filter((m) => m.ticket && new Date(m.fecha).toDateString() === hoy);
    return compras.length >= COMPRAS_POR_DIA ? `Esta tarjeta ya llegó al máximo de ${COMPRAS_POR_DIA} compras por día.` : '';
  }

  buscar(codigo: string): Cliente | undefined {
    return this.clientes().find((c) => c.codigo === codigo);
  }

  saldo(codigo: string): number {
    return this.historial(codigo).reduce((s, m) => s + m.puntos, 0);
  }

  historial(codigo: string): Movimiento[] {
    return this.movimientos().filter((m) => m.codigo === codigo);
  }

  puntosPor(monto: number): number {
    return Math.floor(monto / PESOS_POR_PUNTO);
  }

  registrar(nombre: string, telefono = '', codigo = codigoNuevo(), clave?: string): string {
    this.clientes.update((c) => [...c, { codigo, nombre, telefono, clave }]);
    return codigo;
  }

  sacarTarjeta(nombre: string, telefono: string): void {
    this.miCodigo.set(this.registrar(nombre, telefono, undefined, crypto.randomUUID()));
  }

  comprar(codigo: string, monto: number, detalle: string, ticket?: string): Movimiento {
    return this.anotar({ codigo, monto, detalle, ticket: ticket?.trim().toUpperCase(), puntos: this.puntosPor(monto) });
  }

  canjear(codigo: string, r: Recompensa): Movimiento | null {
    if (this.saldo(codigo) < r.puntos) return null;
    return this.anotar({ codigo, monto: 0, detalle: `Canje: ${r.nombre.toLowerCase()}`, puntos: -r.puntos });
  }

  deshacer(id: string): void {
    this.movimientos.update((l) => l.filter((m) => m.id !== id));
  }

  borrarTodo(): void {
    this.clientes.set([]);
    this.movimientos.set([]);
    this.miCodigo.set('');
    this.pasesUsados.set([]);
  }

  private anotar(m: Omit<Movimiento, 'id' | 'fecha'>): Movimiento {
    const nuevo = { ...m, id: crypto.randomUUID(), fecha: Date.now() };
    this.movimientos.update((l) => [nuevo, ...l]);
    return nuevo;
  }
}
