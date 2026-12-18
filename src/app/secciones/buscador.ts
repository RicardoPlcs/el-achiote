import { Component, computed, inject, model, output, signal } from '@angular/core';
import { MenuService } from '../servicios/menu.service';

interface Sugerencia {
  texto: string;
  /** Posición donde empieza lo que coincide, para resaltarlo. */
  desde: number;
}

/** Sin acentos ni mayúsculas, conservando el largo del texto. */
export const simple = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const COMUNES = new Set(['para', 'tres', 'seis', 'aparte', 'encima', 'servidos', 'grande', 'medio', 'litro', 'personas', 'piezas', 'recipiente', 'vaso', 'rellena']);
const MAXIMO = 6;

/** Buscador que completa con platillos e ingredientes del menú mientras se escribe. */
@Component({
  selector: 'app-buscador',
  template: `
    <div class="campo">
      <label class="oculto" for="buscar">Buscar en el menú</label>
      <input id="buscar" type="search" placeholder="Buscar en el menú" autocomplete="off" role="combobox" aria-autocomplete="list"
             aria-controls="sugerencias" [attr.aria-expanded]="visible()" [attr.aria-activedescendant]="visible() && marcada() >= 0 ? 'sugerencia-' + marcada() : null"
             [value]="texto()" (input)="escribir($any($event.target).value)" (focus)="abierto.set(true)" (blur)="abierto.set(false)" (keydown)="tecla($event)">
    </div>
    <ul id="sugerencias" role="listbox" aria-label="Sugerencias" [hidden]="!visible()">
      @for (s of sugerencias(); track s.texto) {
        <li role="option" [id]="'sugerencia-' + $index" [attr.aria-selected]="$index === marcada()" [class.marcada]="$index === marcada()"
            (mousedown)="$event.preventDefault()" (click)="elegir(s.texto)">{{ s.texto.slice(0, s.desde) }}<b>{{ s.texto.slice(s.desde, s.desde + largo()) }}</b>{{ s.texto.slice(s.desde + largo()) }}</li>
      }
    </ul>
  `,
  styles: `
    :host { position: relative; display: block; }
    ul { position: absolute; z-index: 10; inset: calc(100% + 4px) 0 auto; margin: 0; padding: 0; list-style: none; background: #fff; border: 1.5px solid #a77a8d; border-radius: 6px; overflow: hidden; }
    li { display: block; min-height: 44px; padding: 10px 12px; font-size: 16px; line-height: 1.4; cursor: pointer; }
    li + li { border-top: 1px solid var(--linea); }
    li:hover, .marcada { background: var(--masa); }
    .marcada { box-shadow: inset 3px 0 0 var(--vino); }
    b { font-weight: 700; color: var(--vino); }
  `,
})
export class Buscador {
  readonly texto = model('');
  readonly elegido = output<string>();
  private readonly menu = inject(MenuService);
  protected readonly abierto = signal(false);
  protected readonly marcada = signal(-1);
  private readonly buscado = computed(() => simple(this.texto().trim()));
  protected readonly largo = computed(() => this.buscado().length);

  private readonly vocabulario = computed(() => {
    const platillos = this.menu.platillos();
    const palabras = platillos.flatMap((p) => p.descripcion.match(/[\p{L}]{4,}/gu) ?? []).map((p) => p.toLowerCase()).filter((p) => !COMUNES.has(p));
    return [...platillos.map((p) => p.nombre), ...new Set(palabras)];
  });

  /** Primero los textos que empiezan igual y luego los que tienen una palabra que empieza igual. */
  protected readonly sugerencias = computed<Sugerencia[]>(() => {
    const b = this.buscado();
    if (!b) return [];
    return this.vocabulario()
      .map((texto) => ({ texto, desde: ` ${simple(texto)}`.indexOf(` ${b}`) }))
      .filter((s) => s.desde >= 0 && simple(s.texto) !== b)
      .sort((x, y) => Number(x.desde > 0) - Number(y.desde > 0))
      .slice(0, MAXIMO);
  });
  protected readonly visible = computed(() => this.abierto() && this.sugerencias().length > 0);

  protected escribir(valor: string): void {
    this.texto.set(valor);
    this.marcada.set(-1);
    this.abierto.set(true);
  }

  protected elegir(valor: string): void {
    this.texto.set(valor);
    this.marcada.set(-1);
    this.abierto.set(false);
    this.elegido.emit(valor);
  }

  protected tecla(e: KeyboardEvent): void {
    const total = this.sugerencias().length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!total) return;
      e.preventDefault();
      const paso = e.key === 'ArrowDown' ? 1 : -1;
      const desde = this.visible() ? this.marcada() : -1;
      this.abierto.set(true);
      this.marcada.set(desde < 0 ? (paso > 0 ? 0 : total - 1) : (desde + paso + total) % total);
    } else if (e.key === 'Enter') {
      if (this.visible() && this.marcada() >= 0) this.elegir(this.sugerencias()[this.marcada()].texto);
      else this.abierto.set(false);
    } else if (e.key === 'Escape' && this.visible()) {
      e.preventDefault();
      this.abierto.set(false);
      this.marcada.set(-1);
    }
  }
}
