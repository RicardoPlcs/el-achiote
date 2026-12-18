import { Injectable, computed, inject } from '@angular/core';
import { MENU, Platillo } from '../datos/menu';
import { Almacen } from './almacen';

/** Une los platillos del código con los precios y la disponibilidad que se cambian en el panel. */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly almacen = inject(Almacen);
  readonly platillos = computed<readonly Platillo[]>(() => MENU.map((p) => ({ ...p, ...this.almacen.menu()[p.id] })));

  buscar(id: string): Platillo | undefined {
    return this.platillos().find((p) => p.id === id);
  }
}
