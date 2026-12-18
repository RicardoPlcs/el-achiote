import { Injectable, computed, inject } from '@angular/core';
import { Cliente, Movimiento } from '../datos/modelos';
import { Almacen } from './almacen';

const SIN_MOVIMIENTOS: Movimiento[] = [];

/** Consultas de tarjetas y puntos. Agrupa una sola vez para no recorrer todo por cada cliente. */
@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly almacen = inject(Almacen);
  private readonly porCodigo = computed(() => new Map(this.almacen.clientes().map((c) => [c.codigo, c])));
  private readonly movimientos = computed(() => {
    const grupos = new Map<string, Movimiento[]>();
    for (const m of this.almacen.movimientos()) {
      const g = grupos.get(m.codigo);
      if (g) g.push(m);
      else grupos.set(m.codigo, [m]);
    }
    return grupos;
  });

  readonly miTarjeta = computed(() => this.buscar(this.almacen.miCodigo()));

  buscar(codigo: string): Cliente | undefined {
    return this.porCodigo().get(codigo);
  }

  historial(codigo: string): Movimiento[] {
    return this.movimientos().get(codigo) ?? SIN_MOVIMIENTOS;
  }

  saldo(codigo: string): number {
    return this.historial(codigo).reduce((s, m) => s + m.puntos, 0);
  }
}
