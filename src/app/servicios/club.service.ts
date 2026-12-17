import { Injectable, computed } from '@angular/core';
import { PESOS_POR_PUNTO, Recompensa } from '../datos/puntos';
import { senalGuardada } from './memoria';

export interface Cliente {
  codigo: string;
  nombre: string;
  telefono: string;
}

export interface Movimiento {
  id: string;
  codigo: string;
  fecha: number;
  detalle: string;
  /** Pesos de la compra; 0 en los canjes. */
  monto: number;
  /** Positivo si suma, negativo si se canjea. */
  puntos: number;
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
  readonly miTarjeta = computed(() => this.buscar(this.miCodigo()));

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

  registrar(nombre: string, telefono = '', codigo = codigoNuevo()): string {
    this.clientes.update((c) => [...c, { codigo, nombre, telefono }]);
    return codigo;
  }

  sacarTarjeta(nombre: string, telefono: string): void {
    this.miCodigo.set(this.registrar(nombre, telefono));
  }

  comprar(codigo: string, monto: number, detalle = 'Compra en el local'): Movimiento {
    return this.anotar({ codigo, monto, detalle, puntos: this.puntosPor(monto) });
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
  }

  private anotar(m: Omit<Movimiento, 'id' | 'fecha'>): Movimiento {
    const nuevo = { ...m, id: crypto.randomUUID(), fecha: Date.now() };
    this.movimientos.update((l) => [nuevo, ...l]);
    return nuevo;
  }
}
