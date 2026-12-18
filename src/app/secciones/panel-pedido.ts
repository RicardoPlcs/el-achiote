import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { PRECIOS_DE_EJEMPLO } from '../datos/menu';
import { Almacen, Tarea } from '../servicios/almacen';
import { ClubService } from '../servicios/club.service';
import { HorarioService } from '../servicios/horario.service';
import { guardar, leer } from '../servicios/memoria';
import { PedidoService } from '../servicios/pedido.service';
import { MensajeListo } from './mensaje-listo';

const CLAVE = 'achiote.datos-pedido';

@Component({
  selector: 'app-panel-pedido',
  imports: [CurrencyPipe, MensajeListo],
  template: `
    <dialog #panel aria-labelledby="titulo-pedido" (close)="cerrado()" (click)="fondo($event)">
      <div class="contenido">
        <header>
          <h2 id="titulo-pedido">Mi pedido</h2>
          <button type="button" class="cerrar" aria-label="Cerrar" (click)="panel.close()">×</button>
        </header>

        @if (enviado(); as folio) {
          <h3>Pedido {{ folio }} registrado</h3>
          <p>{{ club.miTarjeta() ? 'Tus puntos se suman cuando el negocio lo marque como entregado.' : 'Saca tu tarjeta para sumar puntos en tu próxima compra.' }}</p>
          <a class="boton vino" href="#mis-puntos" (click)="panel.close()">{{ club.miTarjeta() ? 'Ver mis puntos' : 'Sacar mi tarjeta' }}</a>
        } @else if (!pedido.piezas()) {
          <p>Todavía no agregas nada. Elige algo del menú y aparecerá aquí.</p>
          <button class="boton vino" type="button" (click)="irAlMenu()">Ver el menú</button>
        } @else if (mensaje()) {
          <app-mensaje-listo asunto="Pedido para recoger" [texto]="mensaje()" (volver)="mensaje.set('')"/>
          @if (tarea.error()) { <p class="error" role="alert">{{ tarea.error() }}</p> }
          <button class="texto" type="button" [disabled]="tarea.ocupada()" (click)="nuevo()">Ya lo envié</button>
        } @else {
          <ul>
            @for (r of pedido.renglones(); track r.platillo.id) {
              <li>
                <b>{{ r.platillo.nombre }}</b>
                <strong>{{ r.importe | currency: 'MXN' : '$' : '1.0-0' }}</strong>
                <small>{{ r.platillo.precio | currency: 'MXN' : '$' : '1.0-0' }} cada uno</small>
                <div class="cantidad">
                  <button type="button" [attr.aria-label]="'Quitar uno: ' + r.platillo.nombre" (click)="pedido.cambiar(r.platillo.id, -1)">−</button>
                  <span aria-live="polite">{{ r.cantidad }}</span>
                  <button type="button" [attr.aria-label]="'Agregar uno: ' + r.platillo.nombre" (click)="pedido.cambiar(r.platillo.id, 1)">+</button>
                </div>
              </li>
            }
          </ul>
          <p class="total"><span>Total</span><strong>{{ pedido.total() | currency: 'MXN' : '$' : '1.0-0' }}</strong></p>
          <p class="nota">@if (ejemplo) { Precios de ejemplo. } Pagas al recoger en el local.</p>

          <form (submit)="preparar($event)" novalidate>
            <div class="campo todo">
              <label for="p-nombre">¿A nombre de quién?</label>
              <input id="p-nombre" autocomplete="name" [value]="nombre()" (input)="nombre.set($any($event.target).value)" aria-describedby="p-error">
              @if (intento() && !nombre().trim()) { <p id="p-error" class="error">Escribe un nombre para entregar el pedido.</p> }
            </div>
            <div class="campo todo">
              <label for="p-dia">Día</label>
              <select id="p-dia" (change)="dia.set($any($event.target).value)">
                @for (d of horario.recoleccion(); track d.clave) { <option [value]="d.clave" [selected]="d.clave === diaElegido()?.clave">{{ d.etiqueta }}</option> }
              </select>
            </div>
            <div class="campo todo">
              <label for="p-hora">Hora</label>
              <select id="p-hora" (change)="hora.set($any($event.target).value)">
                @for (h of diaElegido()?.horas; track h) { <option [value]="h" [selected]="h === horaElegida()">{{ h }}</option> }
              </select>
            </div>
            <div class="campo todo">
              <label for="p-nota">Indicaciones (opcional)</label>
              <input id="p-nota" [value]="nota()" (input)="nota.set($any($event.target).value)" placeholder="Por ejemplo, sin cebolla">
            </div>
            <button class="boton vino todo" type="submit">Preparar pedido</button>
          </form>
          <button class="texto" type="button" (click)="pedido.vaciar()">Vaciar pedido</button>
        }
      </div>
    </dialog>
  `,
  styles: `
    dialog { position: fixed; inset: 0 0 0 auto; width: min(480px, 100%); max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; background: #fff; color: var(--tinta); overflow-y: auto; overscroll-behavior: contain; }
    dialog[open] { animation: entra .22s ease-out; }
    dialog::backdrop { background: rgb(61 0 32 / .6); }
    @keyframes entra { from { transform: translateX(60px); opacity: 0; } }
    .contenido { padding: 24px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    h2 { font-size: 32px; color: var(--vino); }
    .cerrar { width: 46px; height: 46px; border: 0; background: none; font-size: 34px; line-height: 1; }
    .contenido > .boton { margin-top: 20px; }
    ul { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--vino); }
    li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; align-items: center; padding-block: 14px; border-bottom: 1px solid var(--linea); }
    li strong { text-align: right; font-size: 18px; }
    small { color: var(--texto); font-size: 15px; }
    .total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 16px; font: 800 22px var(--titulos); }
    .total strong { font-size: 32px; color: var(--vino); }
    .nota { font-size: 15px; color: var(--texto); }
    form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin-top: 24px; }
    .todo { grid-column: 1 / -1; }
    .texto { display: block; margin: 12px auto 0; min-height: 44px; border: 0; background: none; color: var(--vino); font-weight: 650; text-decoration: underline; text-underline-offset: 3px; }
  `,
})
export class PanelPedido {
  protected readonly pedido = inject(PedidoService);
  protected readonly horario = inject(HorarioService);
  protected readonly club = inject(ClubService);
  private readonly almacen = inject(Almacen);
  protected readonly enviado = signal('');
  protected readonly ejemplo = PRECIOS_DE_EJEMPLO;
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('panel');

  private readonly previo = leer(CLAVE, { nombre: '', nota: '' });
  protected readonly nombre = signal(this.previo.nombre);
  protected readonly nota = signal(this.previo.nota);
  protected readonly dia = signal('');
  protected readonly hora = signal('');
  private readonly recoge = signal('');
  protected readonly intento = signal(false);
  protected readonly mensaje = signal('');
  protected readonly tarea = new Tarea();

  /** Si el día u hora elegidos dejan de estar disponibles, se usa el primero que sí lo esté. */
  protected readonly diaElegido = computed(() => {
    const dias = this.horario.recoleccion();
    return dias.find((d) => d.clave === this.dia()) ?? dias[0];
  });
  protected readonly horaElegida = computed(() => {
    const horas = this.diaElegido()?.horas ?? [];
    return horas.includes(this.hora()) ? this.hora() : horas[0];
  });

  constructor() {
    effect(() => {
      const d = this.dialogo().nativeElement;
      if (this.pedido.panelAbierto() && !d.open) {
        d.showModal();
        document.body.classList.add('sin-scroll');
      }
    });
    effect(() => guardar(CLAVE, { nombre: this.nombre(), nota: this.nota() }));
  }

  protected cerrado(): void {
    this.pedido.panelAbierto.set(false);
    this.enviado.set('');
    this.mensaje.set('');
    document.body.classList.remove('sin-scroll');
  }

  protected fondo(e: MouseEvent): void {
    if (e.target === this.dialogo().nativeElement) this.dialogo().nativeElement.close();
  }

  protected irAlMenu(): void {
    this.dialogo().nativeElement.close();
    document.body.classList.remove('sin-scroll');
    document.getElementById('menu')?.scrollIntoView();
  }

  protected async nuevo(): Promise<void> {
    let folio = '';
    const bien = await this.tarea.hacer(async () => (folio = await this.almacen.crearPedido({
      nombre: this.nombre().trim(),
      nota: this.nota().trim(),
      recoge: this.recoge(),
      productos: this.pedido.renglones().map((r) => ({ id: r.platillo.id, cantidad: r.cantidad })),
      codigo: this.almacen.miCodigo(),
    })));
    if (!bien) return;
    this.pedido.vaciar();
    this.mensaje.set('');
    this.nota.set('');
    this.enviado.set(folio);
  }

  protected preparar(e: Event): void {
    e.preventDefault();
    this.intento.set(true);
    if (!this.nombre().trim()) {
      document.getElementById('p-nombre')?.focus();
      return;
    }
    this.recoge.set(`${this.diaElegido()?.etiqueta.replace(/^(Hoy|Mañana), /, '')}, ${this.horaElegida()}`);
    const lista = this.pedido.renglones().map((r) => `${r.cantidad} × ${r.platillo.nombre}: $${r.importe.toLocaleString('es-MX')}`).join('\n');
    const nota = this.nota().trim() ? `\nIndicaciones: ${this.nota().trim()}` : '';
    this.mensaje.set(
      `Hola, quiero hacer este pedido para recoger:\n\n${lista}\n\nTotal: $${this.pedido.total().toLocaleString('es-MX')}\n` +
      `A nombre de: ${this.nombre().trim()}\nRecojo: ${this.recoge()}${this.almacen.miCodigo() ? `\nTarjeta de puntos: ${this.almacen.miCodigo()}` : ''}${nota}`,
    );
    this.intento.set(false);
  }
}
