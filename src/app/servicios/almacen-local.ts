import { Injectable } from '@angular/core';
import { MENU } from '../datos/menu';
import { CambioMenu, Cliente, Estado, Movimiento, Pedido, PedidoNuevo, Revision } from '../datos/modelos';
import { COMPRAS_POR_DIA, RECOMPENSAS, puntosPor } from '../datos/puntos';
import { Almacen, ErrorDeDatos } from './almacen';
import { senalGuardada } from './memoria';
import { firmar, leerPase, normalizarCodigo, periodoActual } from './pase';

/** Sin letras ni números que se confundan (0, O, 1, I, L). */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function codigoNuevo(): string {
  const t = Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => LETRAS[n % LETRAS.length]).join('');
  return `ACH-${t.slice(0, 4)}-${t.slice(4)}`;
}

/**
 * Versión de prueba: guarda en el navegador y hace de servidor. Estas reglas son las mismas que
 * debe aplicar la API, porque en el navegador cualquiera puede modificarlas.
 */
@Injectable()
export class AlmacenLocal extends Almacen {
  readonly menu = senalGuardada<Record<string, CambioMenu>>('achiote.menu', {});
  readonly clientes = senalGuardada<Cliente[]>('achiote.clientes', []);
  readonly movimientos = senalGuardada<Movimiento[]>('achiote.movimientos', []);
  readonly pedidos = senalGuardada<Pedido[]>('achiote.pedidos', []);
  readonly miCodigo = senalGuardada<string>('achiote.mi-codigo', '');
  private readonly pasesUsados = senalGuardada<string[]>('achiote.pases-usados', []);
  private readonly permisos = new Map<string, string>();

  async modificarPlatillo(id: string, cambio: CambioMenu): Promise<void> {
    this.menu.update((c) => ({ ...c, [id]: { ...c[id], ...cambio } }));
  }

  async restaurarMenu(): Promise<void> {
    this.menu.set({});
  }

  async sacarTarjeta(nombre: string, telefono: string): Promise<void> {
    const codigo = codigoNuevo();
    this.clientes.update((l) => [...l, { codigo, nombre, telefono, clave: crypto.randomUUID() }]);
    this.miCodigo.set(codigo);
  }

  async registrarTarjeta(codigo: string, nombre: string): Promise<void> {
    if (this.cliente(codigo)) throw new ErrorDeDatos('Esa tarjeta ya está registrada.');
    this.clientes.update((l) => [...l, { codigo, nombre, telefono: '' }]);
  }

  async revisar(texto: string): Promise<Revision> {
    const pase = leerPase(texto);
    if (!pase) {
      const codigo = normalizarCodigo(texto);
      if (!codigo) throw new ErrorDeDatos('Este código no es de una tarjeta de El Achiote.');
      return { codigo, lectura: 'sin comprobar' };
    }
    const { codigo, periodo, firma } = pase;
    const clave = this.cliente(codigo)?.clave;
    if (!clave) return { codigo, lectura: 'sin comprobar' };
    if (firma !== (await firmar(clave, codigo, periodo))) throw new ErrorDeDatos('Este QR no es auténtico.');
    const antiguedad = periodoActual() - periodo;
    if (antiguedad < 0 || antiguedad > 1) return { codigo, lectura: 'vencido' };
    if (this.pasesUsados().includes(firma)) return { codigo, lectura: 'usado' };
    this.pasesUsados.update((l) => [firma, ...l].slice(0, 200));
    this.permisos.set(firma, codigo);
    return { codigo, lectura: 'vigente', permiso: firma };
  }

  async sumarCompra(codigo: string, monto: number, ticket: string): Promise<Movimiento> {
    const t = ticket.trim().toUpperCase();
    if (!t) throw new ErrorDeDatos('Escribe el número del ticket.');
    if (!(monto > 0 && monto <= 20000)) throw new ErrorDeDatos('Escribe un total entre $1 y $20,000.');
    if (this.movimientos().some((m) => m.ticket === t)) throw new ErrorDeDatos(`El ticket ${t} ya sumó puntos.`);
    const hoy = new Date().toDateString();
    const compras = this.movimientos().filter((m) => m.codigo === codigo && m.ticket && new Date(m.fecha).toDateString() === hoy);
    if (compras.length >= COMPRAS_POR_DIA) throw new ErrorDeDatos(`Esta tarjeta ya llegó al máximo de ${COMPRAS_POR_DIA} compras por día.`);
    return this.anotar({ codigo, monto, detalle: `Compra, ticket ${t}`, ticket: t, puntos: puntosPor(monto) });
  }

  async canjear(codigo: string, recompensa: string, permiso: string): Promise<Movimiento> {
    const r = RECOMPENSAS.find((x) => x.id === recompensa);
    if (!r || this.permisos.get(permiso) !== codigo) throw new ErrorDeDatos('Vuelve a escanear el QR del cliente para canjear.');
    const saldo = this.movimientos().reduce((s, m) => (m.codigo === codigo ? s + m.puntos : s), 0);
    if (saldo < r.puntos) throw new ErrorDeDatos('No tiene puntos suficientes.');
    this.permisos.delete(permiso);
    return this.anotar({ codigo, monto: 0, detalle: `Canje: ${r.nombre.toLowerCase()}`, puntos: -r.puntos });
  }

  async deshacer(movimiento: string): Promise<void> {
    this.movimientos.update((l) => l.filter((m) => m.id !== movimiento));
  }

  async crearPedido({ productos, ...datos }: PedidoNuevo): Promise<string> {
    const detalle = productos.map(({ id, cantidad }) => {
      const p = MENU.find((x) => x.id === id);
      const cambio = this.menu()[id];
      if (!p || cambio?.agotado || !(cantidad > 0)) throw new ErrorDeDatos(`${p?.nombre ?? 'Un platillo'} ya no está disponible. Quítalo e inténtalo de nuevo.`);
      return { id, nombre: p.nombre, precio: cambio?.precio ?? p.precio, cantidad };
    });
    if (!detalle.length) throw new ErrorDeDatos('El pedido está vacío.');
    const mayor = this.pedidos().reduce((m, x) => Math.max(m, Number(x.folio.slice(1))), 0);
    const folio = `A${String(mayor + 1).padStart(3, '0')}`;
    const total = detalle.reduce((s, x) => s + x.precio * x.cantidad, 0);
    this.pedidos.update((l) => [{ ...datos, productos: detalle, total, folio, fecha: Date.now(), estado: 'Nuevo' }, ...l]);
    return folio;
  }

  async cambiarPedido(folio: string, estado: Estado): Promise<void> {
    const p = this.pedidos().find((x) => x.folio === folio);
    if (!p || p.estado === 'Entregado' || p.estado === 'Cancelado') throw new ErrorDeDatos('Este pedido ya estaba terminado.');
    this.pedidos.update((l) => l.map((x) => (x.folio === folio ? { ...x, estado } : x)));
    if (estado === 'Entregado' && this.cliente(p.codigo)) {
      this.anotar({ codigo: p.codigo, monto: p.total, detalle: `Pedido ${folio}`, puntos: puntosPor(p.total) });
    }
  }

  async borrarTodo(): Promise<void> {
    this.clientes.set([]);
    this.movimientos.set([]);
    this.pedidos.set([]);
    this.miCodigo.set('');
    this.pasesUsados.set([]);
  }

  private cliente(codigo: string): Cliente | undefined {
    return this.clientes().find((c) => c.codigo === codigo);
  }

  private anotar(m: Omit<Movimiento, 'id' | 'fecha'>): Movimiento {
    const nuevo = { ...m, id: crypto.randomUUID(), fecha: Date.now() };
    this.movimientos.update((l) => [nuevo, ...l]);
    return nuevo;
  }
}
