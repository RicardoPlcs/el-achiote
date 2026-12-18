import { Signal, signal } from '@angular/core';
import { CambioMenu, Cliente, Estado, Movimiento, Pedido, PedidoNuevo, Revision } from '../datos/modelos';

/**
 * Único lugar por donde entran y salen los datos. Hoy lo cumple AlmacenLocal (navegador);
 * con base de datos lo cumplirá una clase que llame a la API, y se cambia en app.config.ts.
 * Las rutas de la API están en BASE-DE-DATOS.md.
 *
 * Las señales son lo último que se sabe de cada colección y las pantallas se redibujan con ellas.
 * Las operaciones rechazan con ErrorDeDatos cuando una regla no se cumple.
 */
export abstract class Almacen {
  abstract readonly menu: Signal<Record<string, CambioMenu>>;
  abstract readonly clientes: Signal<Cliente[]>;
  abstract readonly movimientos: Signal<Movimiento[]>;
  abstract readonly pedidos: Signal<Pedido[]>;
  /** Código de la tarjeta de este dispositivo, o vacío. */
  abstract readonly miCodigo: Signal<string>;

  abstract modificarPlatillo(id: string, cambio: CambioMenu): Promise<void>;
  abstract restaurarMenu(): Promise<void>;

  abstract sacarTarjeta(nombre: string, telefono: string): Promise<void>;
  /** Registra aquí una tarjeta creada en otro dispositivo. Con base de datos deja de hacer falta. */
  abstract registrarTarjeta(codigo: string, nombre: string): Promise<void>;
  /** Revisa lo que leyó el escáner y gasta el QR si estaba vigente. */
  abstract revisar(texto: string): Promise<Revision>;
  abstract sumarCompra(codigo: string, monto: number, ticket: string): Promise<Movimiento>;
  abstract canjear(codigo: string, recompensa: string, permiso: string): Promise<Movimiento>;
  abstract deshacer(movimiento: string): Promise<void>;

  /** Devuelve el folio. */
  abstract crearPedido(p: PedidoNuevo): Promise<string>;
  /** Al pasar a Entregado se suman los puntos, una sola vez. */
  abstract cambiarPedido(folio: string, estado: Estado): Promise<void>;

  /** Solo para la versión de prueba. */
  abstract borrarTodo(): Promise<void>;
}

/** Error con un mensaje que se le puede mostrar a la persona. */
export class ErrorDeDatos extends Error {}

/** Lleva el estado de una operación: evita el doble clic y guarda el mensaje si falla. */
export class Tarea {
  readonly ocupada = signal(false);
  readonly error = signal('');

  /** Devuelve true si la operación terminó bien. */
  async hacer(accion: () => Promise<unknown>): Promise<boolean> {
    if (this.ocupada()) return false;
    this.ocupada.set(true);
    this.error.set('');
    try {
      await accion();
      return true;
    } catch (e) {
      if (!(e instanceof ErrorDeDatos)) console.error(e);
      this.error.set(e instanceof ErrorDeDatos ? e.message : 'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.');
      return false;
    } finally {
      this.ocupada.set(false);
    }
  }
}
