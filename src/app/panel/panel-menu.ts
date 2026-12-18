import { Component, inject } from '@angular/core';
import { Platillo } from '../datos/menu';
import { Almacen, Tarea } from '../servicios/almacen';
import { MenuService } from '../servicios/menu.service';

@Component({
  selector: 'app-panel-menu',
  template: `
    <h2>Precios y disponibilidad</h2>
    <p>Los cambios se guardan solos y se ven de inmediato en el menú.</p>
    @if (tarea.error()) { <p class="error" role="alert">{{ tarea.error() }}</p> }
    <ul>
      @for (p of menu.platillos(); track p.id) {
        <li>
          <b>{{ p.nombre }}</b>
          <label class="precio">$<input type="number" min="1" max="20000" inputmode="decimal" step="0.01" [id]="'m-' + p.id" [value]="p.precio" (change)="precio(p, $any($event.target))" [attr.aria-label]="'Precio de ' + p.nombre"></label>
          <label class="agotado"><input type="checkbox" [id]="'a-' + p.id" [checked]="!!p.agotado" (change)="agotado(p, $any($event.target))"> Agotado</label>
        </li>
      }
    </ul>
    <button class="enlace" type="button" (click)="tarea.hacer(restaurar)">Volver a los precios originales</button>
  `,
  styles: `
    h2 { font-size: 30px; }
    p { margin-top: 8px; }
    ul { list-style: none; margin: 20px 0 12px; padding: 0; border-top: 3px solid var(--vino); }
    li { display: grid; grid-template-columns: minmax(0, 1fr) 130px 120px; gap: 8px 20px; align-items: center; padding-block: 10px; border-bottom: 1px solid var(--linea); }
    label { display: flex; align-items: center; gap: 10px; min-height: 46px; }
    .precio { font-weight: 700; }
    .precio input { width: 100%; min-height: 46px; padding: 8px 12px; border: 1.5px solid #a77a8d; border-radius: 6px; background: #fff; }
    .agotado { cursor: pointer; }
    .agotado input { width: 22px; height: 22px; accent-color: var(--vino); }
    @media (max-width: 600px) { li { grid-template-columns: repeat(2, minmax(0, 1fr)); } li b { grid-column: 1 / -1; } }
  `,
})
export class PanelMenu {
  private readonly almacen = inject(Almacen);
  protected readonly menu = inject(MenuService);
  protected readonly tarea = new Tarea();
  protected readonly restaurar = () => this.almacen.restaurarMenu();

  /** Si no se pudo guardar, el campo vuelve al valor anterior. */
  protected async precio(p: Platillo, campo: HTMLInputElement): Promise<void> {
    const v = Math.round(+campo.value * 100) / 100;
    const bien = v > 0 && v <= 20000 && (await this.tarea.hacer(() => this.almacen.modificarPlatillo(p.id, { precio: v })));
    if (!bien) campo.value = String(p.precio);
  }

  protected async agotado(p: Platillo, campo: HTMLInputElement): Promise<void> {
    const bien = await this.tarea.hacer(() => this.almacen.modificarPlatillo(p.id, { agotado: campo.checked }));
    if (!bien) campo.checked = !!p.agotado;
  }
}
