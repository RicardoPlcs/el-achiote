import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CATEGORIAS, Categoria } from '../datos/menu';
import { MenuService } from '../servicios/menu.service';
import { PedidoService } from '../servicios/pedido.service';
import { Buscador, simple } from './buscador';

@Component({
  selector: 'app-menu',
  imports: [Buscador, CurrencyPipe, NgTemplateOutlet],
  template: `
    <section id="menu" class="seccion">
      <div class="ancho">
        <div class="cuaderno" #cuaderno [class.atras]="atras()">
          <div class="cabeza"><ng-container [ngTemplateOutlet]="cabeza" [ngTemplateOutletContext]="{ $implicit: true }"/></div>
          @for (h of [hoja()]; track h.seccion) {
            <div class="hoja" animate.enter="entra" animate.leave="sale">
              <div class="contenido">
                <div class="cabeza copia" inert aria-hidden="true"><ng-container [ngTemplateOutlet]="cabeza"/></div>
                <div class="columnas" [class.una]="h.grupos.length < 2">
                  @for (g of h.grupos; track g.categoria) {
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
              </div>
            </div>
          }
        </div>
        <div class="flechas">
          <button class="boton linea" type="button" [disabled]="numero() === 0" (click)="mover(-1, cuaderno)">Anterior</button>
          <span aria-live="polite">{{ numero() + 1 }} de {{ secciones.length }}</span>
          <button class="boton" type="button" [disabled]="numero() === secciones.length - 1" (click)="mover(1, cuaderno)">Siguiente</button>
        </div>
      </div>
    </section>

    <!-- Se dibuja dos veces: una fija, que es la que se usa, y una copia en cada hoja para que gire con ella. -->
    <ng-template #cabeza let-fija>
      <h2>Menú</h2>
      <p class="guia">Agrega lo que se te antoje y elige a qué hora pasas a recogerlo.</p>
      <div class="filtros">
        <div class="categorias" role="group" aria-label="Secciones de la carta">
          @for (c of secciones; track c) {
            <button type="button" [attr.aria-pressed]="categoria() === c" (click)="pasar(c)">{{ c ?? 'Todo' }}</button>
          }
        </div>
        @if (fija) {
          <app-buscador class="buscar" [texto]="busqueda()" (textoChange)="busqueda.set($event); pasar(null)"/>
        } @else {
          <div class="campo buscar"><input type="search" placeholder="Buscar en el menú" [value]="busqueda()"></div>
        }
      </div>
    </ng-template>
  `,
  styles: `
    h2 { font-size: clamp(44px, 6vw, 68px); color: var(--vino); }
    .guia { margin-inline: auto; }
    .filtros, .categorias, .flechas { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; align-items: center; }
    .filtros { gap: 14px; margin-top: 24px; }
    .buscar { flex: 0 1 260px; text-align: left; }
    .categorias button { min-height: 46px; padding: 8px 16px; border: 1.5px solid var(--vino); border-radius: 8px; background: none; color: var(--vino); font-weight: 650; }
    .categorias button:hover { background: var(--masa); }
    .categorias button[aria-pressed=true] { background: var(--vino); color: #fff; }

    /* Cuaderno: las sombras de abajo son las demás hojas y ::after es la espiral, siempre encima. */
    .cuaderno { position: relative; margin: 0 10px 26px 22px; background: #fff; color: var(--tinta); perspective: 2600px; scroll-margin-top: 96px;
      box-shadow: 4px 4px 0 -1px #f3e4ea, 5px 5px 0 #b98fa2, 9px 9px 0 -1px #f3e4ea, 10px 10px 0 #b98fa2; }
    .cuaderno::after { content: ''; position: absolute; z-index: 4; inset: 14px auto 14px -24px; width: 52px; pointer-events: none;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='38'%3E%3Ccircle cx='42' cy='21' r='5.5' fill='%237b003e'/%3E%3Cg fill='none' stroke-linecap='round'%3E%3Cpath d='M42 20C38 4 8 4 6 17c-1 9 12 11 20 8' stroke='%233d0020' stroke-width='6'/%3E%3Cpath d='M42 20C38 4 8 4 6 17c-1 9 12 11 20 8' stroke='%23e9dfe3' stroke-width='3.6'/%3E%3C/g%3E%3C/svg%3E") 0 0 / 52px 38px round; }
    .hoja { position: relative; min-height: 600px; background: #fff; transform-origin: left; text-align: center; }
    .contenido, .cuaderno > .cabeza { padding: 36px clamp(20px, 4vw, 56px) 40px clamp(44px, 6vw, 84px); }
    .cuaderno > .cabeza { position: absolute; z-index: 1; inset: 0 0 auto; text-align: center; }
    /* La copia aparta el espacio de la cabeza fija y solo se ve mientras la hoja gira. */
    .copia { margin-bottom: 28px; visibility: hidden; }
    .sale .copia, .atras .entra .copia { visibility: visible; }
    /* Hacia adelante gira la hoja que se va; hacia atrás regresa la que entra. */
    .sale { position: absolute; inset: 0 0 auto; pointer-events: none; animation: girar .95s ease-in-out forwards; z-index: 2; }
    .sale .contenido { animation: reverso .95s ease-in-out forwards; }
    .atras .sale { animation-name: quieta; z-index: 1; }
    .atras .sale .contenido { animation: none; }
    .atras .entra { animation: girar .95s ease-in-out reverse; z-index: 2; }
    .atras .entra .contenido { animation: reverso .95s ease-in-out reverse; }
    @keyframes girar {
      40% { background: #ead5de; box-shadow: 30px 0 60px rgb(61 0 32 / .45); }
      85% { opacity: 1; }
      to { transform: rotateY(-180deg); background: #f3e4ea; opacity: 0; }
    }
    @keyframes reverso { 39% { opacity: 1; } 40%, to { opacity: 0; } }
    @keyframes quieta { to { opacity: 1; } }
    @keyframes fundir { to { opacity: 0; } }
    /* Con movimiento reducido no hay giro: la hoja anterior solo se desvanece. */
    @media (prefers-reduced-motion: reduce) { .cuaderno .sale { animation: fundir .35s forwards !important; z-index: 2; } }

    .columnas { columns: 2; column-gap: 72px; column-rule: 1px solid var(--linea); }
    .una { columns: 1; max-width: 640px; margin-inline: auto; }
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
    li .boton { min-height: 44px; padding: 6px 14px; color: var(--vino); }
    .agotado { font-weight: 650; font-size: 15px; color: var(--texto); }
    .vacio { display: grid; gap: 16px; justify-items: center; }
    .flechas { justify-content: space-between; }
    @media (max-width: 1000px) { .columnas { columns: 1; } }
    @media (max-width: 600px) {
      .cuaderno { margin-inline: 12px 4px; }
      .cuaderno::after { left: -20px; scale: .8 1; transform-origin: left; }
      .contenido, .cuaderno > .cabeza { padding: 24px 14px 28px 32px; }
      .categorias button { padding-inline: 12px; }
      .buscar { flex: 1 1 100%; }
      li { grid-template-columns: 64px minmax(0, 1fr); column-gap: 12px; align-items: start; }
      img { grid-row: span 3; width: 64px; height: 64px; }
      li .boton, .cantidad, .agotado { grid-column: 2; justify-self: end; margin-top: 4px; }
    }
  `,
})
export class Menu {
  private readonly menu = inject(MenuService);
  protected readonly pedido = inject(PedidoService);
  /** Una hoja por sección; null es la hoja con todo. */
  protected readonly secciones: readonly (Categoria | null)[] = [null, ...CATEGORIAS];
  protected readonly categoria = signal<Categoria | null>(null);
  protected readonly numero = computed(() => this.secciones.indexOf(this.categoria()));
  protected readonly atras = signal(false);
  protected readonly busqueda = signal('');

  protected readonly hoja = computed(() => {
    const texto = simple(this.busqueda().trim());
    const visibles = this.menu.platillos().filter(
      (p) => (!this.categoria() || p.categoria === this.categoria()) && simple(`${p.nombre} ${p.descripcion}`).includes(texto),
    );
    const grupos = CATEGORIAS
      .map((categoria) => ({ categoria, platillos: visibles.filter((p) => p.categoria === categoria) }))
      .filter((g) => g.platillos.length);
    return { seccion: this.categoria(), grupos };
  });

  protected limpiar(): void {
    this.busqueda.set('');
    this.pasar(null);
  }

  protected pasar(seccion: Categoria | null): void {
    this.atras.set(this.secciones.indexOf(seccion) < this.numero());
    this.categoria.set(seccion);
  }

  protected mover(paso: number, cuaderno: HTMLElement): void {
    this.pasar(this.secciones[this.numero() + paso]);
    cuaderno.scrollIntoView({ block: 'start' });
  }
}
