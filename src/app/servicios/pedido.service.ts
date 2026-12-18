import { Injectable, computed, inject, signal } from '@angular/core';
import { MenuService } from './menu.service';
import { senalGuardada } from './memoria';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly menu = inject(MenuService);
  private readonly cantidades = senalGuardada<Record<string, number>>('achiote.pedido', {});

  readonly panelAbierto = signal(false);

  readonly renglones = computed(() =>
    this.menu.platillos()
      .filter((p) => this.cantidades()[p.id] > 0 && !p.agotado)
      .map((p) => ({ platillo: p, cantidad: this.cantidades()[p.id], importe: p.precio * this.cantidades()[p.id] })),
  );
  readonly piezas = computed(() => this.renglones().reduce((s, r) => s + r.cantidad, 0));
  readonly total = computed(() => this.renglones().reduce((s, r) => s + r.importe, 0));

  cantidad(id: string): number {
    return this.cantidades()[id] ?? 0;
  }

  cambiar(id: string, diferencia: number): void {
    if (diferencia > 0 && this.menu.buscar(id)?.agotado) return;
    this.cantidades.update((c) => ({ ...c, [id]: Math.min(99, Math.max(0, (c[id] ?? 0) + diferencia)) }));
  }

  vaciar(): void {
    this.cantidades.set({});
  }
}
