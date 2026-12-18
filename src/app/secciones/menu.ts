import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CATEGORIAS, Categoria, PRECIOS_DE_EJEMPLO } from '../datos/menu';
import { CREDITOS } from '../datos/fotos';
import { MenuService } from '../servicios/menu.service';
import { PedidoService } from '../servicios/pedido.service';
import { Buscador, simple } from './buscador';

@Component({
  selector: 'app-menu',
  imports: [Buscador, CurrencyPipe],
  template: `
    <section id="menu" class="seccion">
      <div class="ancho carta">
        <h2>Menú</h2>
        <p class="guia">Agrega lo que se te antoje y elige a qué hora pasas a recogerlo.</p>

        <div class="filtros">
          <div class="categorias" role="group" aria-label="Filtrar por categoría">
            <button type="button" [attr.aria-pressed]="!categoria()" (click)="categoria.set(null)">Todo</button>
            @for (c of categorias; track c) {
              <button type="button" [attr.aria-pressed]="categoria() === c" (click)="categoria.set(c)">{{ c }}</button>
            }
          </div>
          <app-buscador [(texto)]="busqueda" (elegido)="categoria.set(null)"/>
        </div>

        <div class="paginas" [class.una]="grupos().length < 2">
          @for (g of grupos(); track g.categoria) {
            <h3>{{ g.categoria }}</h3>
            <ul>
              @for (p of g.platillos; track p.id) {
                <li>
                  <img [src]="'img/' + p.foto" [alt]="p.nombre" width="360" height="360" loading="lazy">
                  <div class="renglon"><h4>{{ p.nombre }}</h4><i></i><strong>{{ p.precio | currency: 'MXN' : '$' : '1.0-0' }}</strong></div>
                  <p>{{ p.descripcion }}</p>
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

        @if (ejemplo) { <p class="aviso">Precios y descripciones de ejemplo, pendientes de confirmar con el negocio.</p> }
        @if (fotosProvisionales) { <p class="aviso">Fotografías de referencia, no corresponden a los platillos del negocio.</p> }
      </div>
    </section>
  `,
  styles: `
    /* Hoja con doble marco, como una carta impresa. */
    .carta { padding: clamp(40px, 5vw, 68px) clamp(24px, 5vw, 72px); border: 3px solid var(--vino); outline: 1.5px solid var(--naranja); outline-offset: -13px; text-align: center; }
    h2 { font-size: clamp(44px, 6vw, 72px); color: var(--vino); }
    .guia { margin-inline: auto; }
    .filtros { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 28px; }
    app-buscador { flex: 0 1 260px; text-align: left; }
    .categorias { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    .categorias button { min-height: 46px; padding: 8px 16px; border: 1.5px solid var(--vino); border-radius: 8px; background: #fff; color: var(--vino); font-weight: 650; }
    .categorias button:hover { background: var(--masa); }
    .categorias button[aria-pressed=true] { background: var(--vino); color: #fff; }
    .paginas { columns: 2; column-gap: 80px; column-rule: 1px solid var(--linea); margin-top: 36px; }
    h3 { display: flex; align-items: center; gap: 16px; padding-block: 16px 8px; font-size: 28px; color: var(--vino); break-after: avoid; break-inside: avoid; }
    h3::before, h3::after { content: ''; flex: 1; height: 5px; border-block: 1px solid var(--naranja); }
    ul { list-style: none; margin: 0 0 12px; padding: 0; }
    li { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto; gap: 2px 16px; align-items: center; padding-block: 12px; text-align: left; break-inside: avoid; }
    img { grid-row: span 2; width: 84px; height: 84px; border-radius: 50%; object-fit: cover; }
    .renglon { grid-column: 2 / -1; display: flex; align-items: baseline; gap: 8px; }
    h4 { margin: 0; font: 750 19px/1.25 var(--titulos); }
    i { flex: 1 0 16px; border-bottom: 2px dotted #a77a8d; }
    strong { flex: none; font: 800 21px var(--titulos); color: var(--vino); }
    li p { font-size: 16px; line-height: 1.4; color: var(--texto); }
    li .boton { min-height: 44px; padding: 6px 14px; color: var(--vino); font-size: 16px; }
    .agotado { font-weight: 650; font-size: 15px; color: var(--texto); }
    .vacio { display: grid; gap: 16px; justify-items: center; }
    .aviso { margin-top: 8px; font-size: 15px; color: var(--texto); }
    .paginas + .aviso { margin-top: 32px; }
    .una { columns: 1; max-width: 600px; margin-inline: auto; }
    @media (max-width: 1000px) { .paginas { columns: 1; } }
    @media (max-width: 600px) {
      .carta { padding-inline: 20px; outline-offset: -9px; }
      .categorias button { padding-inline: 12px; }
      app-buscador { flex: 1 1 100%; }
      li { grid-template-columns: 64px minmax(0, 1fr); column-gap: 12px; align-items: start; }
      img { grid-row: span 3; width: 64px; height: 64px; }
      h4 { font-size: 18px; }
      li .boton, .cantidad, .agotado { grid-column: 2; justify-self: end; margin-top: 4px; }
    }
  `,
})
export class Menu {
  private readonly menu = inject(MenuService);
  protected readonly pedido = inject(PedidoService);
  protected readonly categorias = CATEGORIAS;
  protected readonly fotosProvisionales = CREDITOS.length > 0;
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
