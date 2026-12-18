import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CATEGORIAS, Categoria, PRECIOS_DE_EJEMPLO } from '../datos/menu';
import { FOTOS_PROVISIONALES } from '../datos/fotos';
import { MenuService } from '../servicios/menu.service';
import { PedidoService } from '../servicios/pedido.service';

const simple = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

@Component({
  selector: 'app-menu',
  imports: [CurrencyPipe],
  template: `
    <section id="menu" class="seccion">
      <div class="ancho">
        <h2>Menú</h2>
        <p class="guia">Agrega lo que se te antoje y elige a qué hora pasas a recogerlo.</p>
        @if (ejemplo) { <p class="aviso">Precios y descripciones de ejemplo, pendientes de confirmar con el negocio.</p> }
        @if (fotosProvisionales) { <p class="aviso">Fotografías de referencia, no corresponden a los platillos del negocio.</p> }

        <div class="filtros">
          <div class="categorias" role="group" aria-label="Filtrar por categoría">
            <button type="button" [attr.aria-pressed]="!categoria()" (click)="categoria.set(null)">Todo</button>
            @for (c of categorias; track c) {
              <button type="button" [attr.aria-pressed]="categoria() === c" (click)="categoria.set(c)">{{ c }}</button>
            }
          </div>
          <div class="campo">
            <label class="oculto" for="buscar">Buscar en el menú</label>
            <input id="buscar" type="search" placeholder="Buscar en el menú" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)">
          </div>
        </div>

        @for (g of grupos(); track g.categoria) {
          <h3 class="grupo">{{ g.categoria }}</h3>
          <ul>
            @for (p of g.platillos; track p.id) {
              <li>
                @if (p.foto) { <img [src]="'img/' + p.foto" [alt]="p.nombre" width="240" height="240" loading="lazy"> }
                <div class="info">
                  <div><h4>{{ p.nombre }}</h4><p>{{ p.descripcion }}</p></div>
                  <div class="pie">
                    <strong>{{ p.precio | currency: 'MXN' : '$' : '1.0-0' }}</strong>
                    @if (p.agotado) {
                      <span class="agotado">Agotado por hoy</span>
                    } @else if (pedido.cantidad(p.id); as n) {
                      <div class="cantidad">
                        <button type="button" [attr.aria-label]="'Quitar uno: ' + p.nombre" (click)="pedido.cambiar(p.id, -1)">−</button>
                        <span aria-live="polite">{{ n }}</span>
                        <button type="button" [attr.aria-label]="'Agregar uno: ' + p.nombre" (click)="pedido.cambiar(p.id, 1)">+</button>
                      </div>
                    } @else {
                      <button class="boton linea" type="button" [attr.aria-label]="'Agregar ' + p.nombre" (click)="pedido.cambiar(p.id, 1)">Agregar</button>
                    }
                  </div>
                </div>
              </li>
            }
          </ul>
        } @empty {
          <div class="vacio">
            <p>No hay platillos que coincidan con “{{ busqueda() }}”.</p>
            <button class="boton" type="button" (click)="limpiar()">Ver todo el menú</button>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .aviso { margin-top: 6px; font-size: 15px; color: var(--texto); }
    .filtros { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 16px 32px; margin-top: 28px; border-bottom: 1px solid var(--linea); }
    .filtros .campo { flex: 0 1 260px; padding-bottom: 12px; }
    .categorias { display: flex; flex-wrap: wrap; gap: 0 24px; }
    .categorias button { min-height: 46px; padding: 8px 0; border: 0; border-bottom: 2px solid transparent; background: none; }
    .categorias button:hover { color: var(--acento); }
    .categorias button[aria-pressed=true] { border-color: var(--acento); color: var(--acento); font-weight: 600; }
    .grupo { margin-top: 40px; font-size: 23px; }
    ul { list-style: none; margin: 8px 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 64px; }
    li { display: flex; gap: 20px; padding-block: 18px; border-bottom: 1px solid var(--linea); }
    li img { flex: 0 0 120px; width: 120px; height: 120px; object-fit: cover; }
    .info { flex: 1; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 20px; align-items: center; }
    h4 { margin: 0; font-size: 18px; font-weight: 600; line-height: 1.3; }
    .info p { margin-top: 2px; font-size: 16px; line-height: 1.45; color: var(--texto); }
    .pie { display: grid; justify-items: end; gap: 8px; }
    .pie strong { font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .pie .boton { min-height: 44px; padding: 6px 16px; }
    .agotado { color: var(--texto); }
    .vacio { margin-top: 40px; display: grid; gap: 16px; justify-items: start; }
    @media (max-width: 960px) { ul { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) { .filtros .campo { flex: 1 1 100%; } li img { flex-basis: 84px; width: 84px; height: 84px; } }
  `,
})
export class Menu {
  private readonly menu = inject(MenuService);
  protected readonly pedido = inject(PedidoService);
  protected readonly categorias = CATEGORIAS;
  protected readonly fotosProvisionales = FOTOS_PROVISIONALES;
  protected readonly ejemplo = PRECIOS_DE_EJEMPLO;
  protected readonly categoria = signal<Categoria | null>(null);
  protected readonly busqueda = signal('');

  protected readonly grupos = computed(() => {
    const texto = simple(this.busqueda().trim());
    const visibles = this.menu.platillos().filter(
      (p) => (!this.categoria() || p.categoria === this.categoria()) && simple(`${p.nombre} ${p.descripcion}`).includes(texto),
    );
    return CATEGORIAS
      .map((categoria) => ({ categoria, platillos: visibles.filter((p) => p.categoria === categoria) }))
      .filter((g) => g.platillos.length);
  });

  protected limpiar(): void {
    this.busqueda.set('');
    this.categoria.set(null);
  }
}
