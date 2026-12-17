import { Injectable, computed } from '@angular/core';
import { MENU, Platillo } from '../datos/menu';
import { senalGuardada } from './memoria';

type Cambio = Partial<Pick<Platillo, 'precio' | 'agotado'>>;

/**
 * Única puerta de acceso al menú: une los platillos del código con los cambios
 * hechos en el panel. Con base de datos, solo cambia este archivo.
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly cambios = senalGuardada<Record<string, Cambio>>('achiote.menu', {});

  readonly platillos = computed<readonly Platillo[]>(() => MENU.map((p) => ({ ...p, ...this.cambios()[p.id] })));

  buscar(id: string): Platillo | undefined {
    return this.platillos().find((p) => p.id === id);
  }

  modificar(id: string, cambio: Cambio): void {
    this.cambios.update((c) => ({ ...c, [id]: { ...c[id], ...cambio } }));
  }

  restaurar(): void {
    this.cambios.set({});
  }
}
