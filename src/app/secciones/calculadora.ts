import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MenuService } from '../servicios/menu.service';
import { PedidoService } from '../servicios/pedido.service';

@Component({
  selector: 'app-calculadora',
  imports: [CurrencyPipe],
  template: `
    <section id="calculadora" class="seccion">
      <div class="ancho rejilla">
        <div>
          <h2>¿Cuánta cochinita necesitas para tu reunión?</h2>
          <div class="campo personas">
            <label for="personas">Personas: <output for="personas">{{ personas() }}</output></label>
            <input id="personas" type="range" min="2" max="60" [value]="personas()" (input)="personas.set(+$any($event.target).value)">
          </div>
          <fieldset>
            <legend>¿Qué tanta hambre llevan?</legend>
            @for (a of apetitos; track a.gramos) {
              <label><input type="radio" name="apetito" [value]="a.gramos" [checked]="gramos() === a.gramos" (change)="gramos.set(a.gramos)"><span>{{ a.texto }}<small>{{ a.gramos }} g por persona</small></span></label>
            }
          </fieldset>
        </div>
        <div class="resultado" aria-live="polite">
          <p class="kilos">{{ texto() }}</p>
          <p>de cochinita, redondeado al cuarto de kilo. Alcanza para unos {{ tacos() }} tacos.</p>
          <p class="costo">{{ costo() | currency: 'MXN' : '$' : '1.0-0' }} <small>con los precios del menú</small></p>
          <button type="button" class="boton" [disabled]="agotado()" (click)="agregar()">{{ agotado() ? 'Agotado por hoy' : 'Agregar al pedido' }}</button>
        </div>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--gris); border-block: 1px solid var(--linea); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, .8fr); gap: clamp(32px, 6vw, 88px); align-items: center; }
    .personas { margin-top: 28px; }
    output { font-weight: 600; }
    input[type=range] { padding: 0; border: 0; background: none; accent-color: var(--acento); }
    fieldset { border: 0; margin: 20px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    legend { font-weight: 600; font-size: 16px; margin-bottom: 8px; padding: 0; }
    fieldset label { position: relative; cursor: pointer; }
    fieldset input { position: absolute; opacity: 0; inset: 0; }
    fieldset span { display: block; height: 100%; padding: 11px 14px; border: 1px solid #8a8a87; border-radius: 2px; background: #fff; line-height: 1.35; }
    fieldset small { display: block; font-size: 15px; color: var(--texto); }
    fieldset input:checked + span { border-color: var(--acento); box-shadow: inset 0 0 0 1px var(--acento); font-weight: 600; }
    fieldset input:checked + span small { font-weight: 400; }
    fieldset input:focus-visible + span { outline: 2px solid var(--acento); outline-offset: 3px; }
    .resultado { background: #fff; border: 1px solid var(--linea); border-top: 2px solid var(--acento); padding: clamp(24px, 3vw, 36px); }
    .kilos { font: 600 38px/1.2 var(--titulos); margin-bottom: 6px; }
    .costo { margin-block: 16px; font-size: 22px; font-weight: 600; }
    .costo small { font-size: 16px; font-weight: 400; color: var(--texto); }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 480px) { fieldset { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Calculadora {
  private readonly menu = inject(MenuService);
  private readonly pedido = inject(PedidoService);
  protected readonly apetitos = [
    { texto: 'Un antojo', gramos: 100 },
    { texto: 'Comida normal', gramos: 160 },
    { texto: 'Mucha hambre', gramos: 220 },
  ];
  protected readonly personas = signal(12);
  protected readonly gramos = signal(160);

  private readonly cuartos = computed(() => Math.ceil((this.personas() * this.gramos()) / 250));
  /** Combina kilos, medios y cuartos para usar siempre la presentación más grande. */
  private readonly reparto = computed(() => {
    const c = this.cuartos();
    return [
      { id: 'kilo', n: Math.floor(c / 4) },
      { id: 'medio', n: Math.floor((c % 4) / 2) },
      { id: 'cuarto', n: c % 2 },
    ];
  });
  protected readonly agotado = computed(() => this.reparto().some((r) => r.n && this.menu.buscar(r.id)?.agotado));
  protected readonly texto = computed(() => {
    const c = this.cuartos();
    const enteros = Math.floor(c / 4) || '';
    return `${enteros}${['', '¼', '½', '¾'][c % 4]} ${c > 4 ? 'kilos' : 'kilo'}`;
  });
  protected readonly tacos = computed(() => Math.floor((this.cuartos() * 250) / 50));
  protected readonly costo = computed(() => this.reparto().reduce((s, r) => s + r.n * (this.menu.buscar(r.id)?.precio ?? 0), 0));

  protected agregar(): void {
    for (const r of this.reparto()) if (r.n) this.pedido.cambiar(r.id, r.n);
    this.pedido.panelAbierto.set(true);
  }
}
