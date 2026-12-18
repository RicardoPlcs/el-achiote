import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CATEGORIAS, Categoria, PRECIOS_DE_EJEMPLO } from '../datos/menu';
import { FOTOS_PROVISIONALES } from '../datos/fotos';
import { MenuService } from '../servicios/menu.service';
import { PedidoService } from '../servicios/pedido.service';
import { Buscador, simple } from './buscador';

@Component({
  selector: 'app-menu',
  imports: [Buscador, CurrencyPipe],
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
          <app-buscador [(texto)]="busqueda" (elegido)="categoria.set(null)"/>
        </div>

        @for (g of grupos(); track g.categoria) {
          <h3 class="grupo">{{ g.categoria }}</h3>
          <ul>
            @for (p of g.platillos; track p.id) {
              <li>
                <img [src]="'img/' + p.foto" [alt]="p.nombre" width="360" height="360" loading="lazy">
                <div class="info">
                  <h4>{{ p.nombre }}</h4>
                  <p>{{ p.descripcion }}</p>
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
                      <button class="boton vino" type="button" [attr.aria-label]="'Agregar ' + p.nombre" (click)="pedido.cambiar(p.id, 1)">Agregar</button>
                    }
                  </div>
                </div>
              </li>
            }
          </ul>
        } @empty {
          <div class="vacio">
            <p>No hay platillos que coincidan con “{{ busqueda() }}”.</p>
            <button class="boton vino" type="button" (click)="limpiar()">Ver todo el menú</button>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .aviso { margin-top: 10px; font-size: 15px; color: var(--texto); }
    .filtros { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; margin-top: 32px; }
    .filtros app-buscador { flex: 0 1 280px; }
    .categorias { display: flex; flex-wrap: wrap; gap: 8px; }
    .categorias button { min-height: 46px; padding: 8px 18px; border: 1.5px solid var(--vino); border-radius: 8px; background: #fff; color: var(--vino); font-weight: 650; }
    .categorias button:hover { background: var(--masa); }
    .categorias button[aria-pressed=true] { background: var(--vino); color: #fff; }
    .grupo { margin-top: 48px; padding-bottom: 12px; border-bottom: 3px solid var(--vino); font-size: 26px; color: var(--vino); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 48px; }
    li { display: grid; grid-template-columns: 148px minmax(0, 1fr); gap: 20px; padding-block: 24px; border-bottom: 1px solid var(--linea); }
    li img { width: 100%; height: auto; border-radius: 8px; align-self: center; }
    .info { display: flex; flex-direction: column; }
    h4 { margin: 0; font: 750 20px/1.25 var(--titulos); }
    .info p { margin-top: 4px; font-size: 16px; line-height: 1.45; color: var(--texto); }
    .pie { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 12px; }
    .pie strong { font: 800 24px var(--titulos); color: var(--vino); }
    .pie .boton { min-height: 46px; padding: 6px 20px; }
    .agotado { padding: 10px 0; font-weight: 650; color: var(--texto); }
    .vacio { margin-top: 48px; display: grid; gap: 16px; justify-items: start; }
    @media (max-width: 960px) { ul { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) {
      .filtros app-buscador { flex: 1 1 100%; }
      .categorias button { padding-inline: 14px; }
      li { grid-template-columns: 108px minmax(0, 1fr); gap: 16px; }
      li img { align-self: start; }
    }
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
