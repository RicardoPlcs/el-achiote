import { Injectable, inject } from '@angular/core';
import { ClubService } from './club.service';
import { senalGuardada } from './memoria';

export type Estado = 'Nuevo' | 'Listo' | 'Entregado' | 'Cancelado';

export interface PedidoRecibido {
  folio: string;
  fecha: number;
  estado: Estado;
  nombre: string;
  nota: string;
  recoge: string;
  total: number;
  productos: { nombre: string; cantidad: number }[];
  /** Tarjeta de puntos del cliente, si tiene. */
  codigo: string;
}

@Injectable({ providedIn: 'root' })
export class PedidosRecibidosService {
  private readonly club = inject(ClubService);
  readonly pedidos = senalGuardada<PedidoRecibido[]>('achiote.pedidos', []);

  registrar(p: Omit<PedidoRecibido, 'folio' | 'fecha' | 'estado'>): string {
    const mayor = this.pedidos().reduce((m, x) => Math.max(m, Number(x.folio.slice(1))), 0);
    const folio = `A${String(mayor + 1).padStart(3, '0')}`;
    this.pedidos.update((l) => [{ ...p, folio, fecha: Date.now(), estado: 'Nuevo' }, ...l]);
    return folio;
  }

  /** Al entregar se suman los puntos una sola vez: un pedido entregado o cancelado ya no cambia. */
  cambiar(folio: string, estado: Estado): void {
    const p = this.pedidos().find((x) => x.folio === folio);
    if (!p || p.estado === 'Entregado' || p.estado === 'Cancelado') return;
    this.pedidos.update((l) => l.map((x) => (x.folio === folio ? { ...x, estado } : x)));
    if (estado === 'Entregado' && this.club.buscar(p.codigo)) this.club.comprar(p.codigo, p.total, `Pedido ${folio}`);
  }
}
