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
    section { background: var(--masa); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: clamp(32px, 6vw, 88px); align-items: center; }
    .personas { margin-top: 36px; }
    .personas label { font-size: 18px; }
    output { font: 800 30px var(--titulos); color: var(--vino); margin-left: 6px; }
    input[type=range] { padding: 0; border: 0; background: none; accent-color: var(--vino); }
    fieldset { border: 0; margin: 24px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    legend { font-weight: 650; font-size: 18px; margin-bottom: 10px; padding: 0; }
    fieldset label { position: relative; cursor: pointer; }
    fieldset input { position: absolute; opacity: 0; inset: 0; }
    fieldset span { display: block; height: 100%; padding: 12px 14px; border: 2px solid var(--vino); border-radius: 8px; font-weight: 700; line-height: 1.3; }
    fieldset small { display: block; font-weight: 500; font-size: 14px; }
    fieldset input:checked + span { background: var(--vino); color: #fff; }
    fieldset input:focus-visible + span { outline: 3px solid var(--naranja); outline-offset: 3px; }
    .resultado { background: var(--vino); color: #fff; padding: clamp(28px, 4vw, 48px); border-radius: 8px; }
    .kilos { font: 850 clamp(52px, 7.5vw, 92px)/1 var(--titulos); letter-spacing: -.03em; color: var(--naranja); margin-bottom: 14px; }
    .costo { margin-block: 20px; font: 800 30px var(--titulos); }
    .costo small { font: 500 15px var(--cuerpo); }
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
