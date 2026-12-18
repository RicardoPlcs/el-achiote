/** Forma de los datos que se guardan. Cada interfaz con colección propia lo indica. */

/** Colección `clientes`. */
export interface Cliente {
  /** Único. Es lo que va en el QR. */
  codigo: string;
  nombre: string;
  telefono: string;
  /** Secreto con el que se firma el QR. Solo lo conocen el dispositivo del cliente y el servidor. */
  clave?: string;
}

/** Colección `movimientos`. El saldo es la suma de los puntos; nunca se guarda aparte. */
export interface Movimiento {
  id: string;
  codigo: string;
  fecha: number;
  detalle: string;
  /** Pesos de la compra; 0 en los canjes. */
  monto: number;
  /** Positivo si suma, negativo si se canjea. */
  puntos: number;
  /** Único. Evita que una compra sume dos veces. */
  ticket?: string;
}

export type Estado = 'Nuevo' | 'Listo' | 'Entregado' | 'Cancelado';

/** Lo que manda el cliente. No incluye precios ni total: los calcula quien guarda. */
export interface PedidoNuevo {
  nombre: string;
  nota: string;
  recoge: string;
  /** Tarjeta de puntos del cliente, o vacío. */
  codigo: string;
  productos: { id: string; cantidad: number }[];
}

/** Colección `pedidos`. */
export interface Pedido extends Omit<PedidoNuevo, 'productos'> {
  /** Único. */
  folio: string;
  fecha: number;
  estado: Estado;
  total: number;
  /** Copia del nombre y precio del día, para que el pedido no cambie si cambia el menú. */
  productos: { id: string; nombre: string; precio: number; cantidad: number }[];
}

/** Colección `menu`: precio y disponibilidad de cada platillo. */
export interface CambioMenu {
  precio?: number;
  agotado?: boolean;
}

/** Solo un QR vigente permite canjear; con los demás únicamente se suman puntos. */
export type Lectura = 'vigente' | 'vencido' | 'usado' | 'sin comprobar';

export interface Revision {
  codigo: string;
  lectura: Lectura;
  /** Autoriza un solo canje. Solo viene si la lectura es vigente. */
  permiso?: string;
}
