import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PESOS_POR_PUNTO, RECOMPENSAS } from '../datos/puntos';
import { Almacen, Tarea } from '../servicios/almacen';
import { ClubService } from '../servicios/club.service';
import { crearPase, periodoActual } from '../servicios/pase';
import { CodigoQr } from './codigo-qr';
import { Wallet } from './wallet';

@Component({
  selector: 'app-mis-puntos',
  imports: [DatePipe, CodigoQr, Wallet],
  template: `
    <section class="arriba">
      <div class="ancho rejilla">
        @if (club.miTarjeta(); as t) {
          <div class="tarjeta">
            @if (pase()) { <app-codigo-qr [texto]="pase()"/> }
            <p class="codigo">{{ t.codigo }}</p>
            <p>Muéstralo al pagar. Una captura guardada no sirve para canjear.</p>
            @if (conGoogleWallet) { <app-wallet [codigo]="t.codigo"/> }
          </div>
          <div>
            <h1>Hola, {{ t.nombre }}</h1>
            <p class="saldo"><strong>{{ saldo() }}</strong> {{ saldo() === 1 ? 'punto' : 'puntos' }}</p>
            <ul>
              @for (r of recompensas; track r.id) {
                <li class="premio">
                  <b>{{ r.nombre }}</b>
                  <span>{{ saldo() >= r.puntos ? 'Ya lo puedes canjear' : 'Te faltan ' + (r.puntos - saldo()) }}</span>
                  <progress [value]="saldo()" [max]="r.puntos" [attr.aria-label]="r.nombre + ', ' + r.puntos + ' puntos'"></progress>
                </li>
              }
            </ul>
            <p class="nota">Canjéalos en el local con esta misma tarjeta.</p>
          </div>
        } @else {
          <div>
            <h1>Junta puntos en cada compra</h1>
            <p class="entrada">Por cada {{ '$' + pesos }} sumas 1 punto. Saca tu tarjeta, muéstrala al pagar y cámbialos por comida.</p>
            <ul>
              @for (r of recompensas; track r.id) { <li class="regla"><b>{{ r.puntos }} puntos</b> {{ r.nombre }}</li> }
            </ul>
          </div>
          <form class="hoja" (submit)="sacar($event, nombre.value, tel.value)" novalidate>
            <h2>Saca tu tarjeta</h2>
            <div class="campo">
              <label for="t-nombre">Nombre</label>
              <input #nombre id="t-nombre" autocomplete="given-name" maxlength="40" aria-describedby="t-error">
            </div>
            <div class="campo">
              <label for="t-tel">Teléfono (opcional)</label>
              <input #tel id="t-tel" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10 dígitos">
            </div>
            @if (tarea.error()) { <p id="t-error" class="error" role="alert">{{ tarea.error() }}</p> }
            <button class="boton vino" type="submit" [disabled]="tarea.ocupada()">Crear mi tarjeta</button>
          </form>
        }
      </div>
    </section>
    <section class="abajo">
      <div class="ancho">
        @if (club.miTarjeta()) {
          <h2>Tus movimientos</h2>
          <ul class="movimientos">
            @for (m of historial(); track m.id) {
              <li><span>{{ m.detalle }}<small>{{ m.fecha | date: "d 'de' MMMM, h:mm a" }}</small></span><strong>{{ m.puntos > 0 ? '+' : '' }}{{ m.puntos }}</strong></li>
            } @empty { <li>Todavía no hay compras. La primera aparecerá aquí.</li> }
          </ul>
        }
        <p class="demo">Versión de prueba: la tarjeta y los puntos se guardan solo en este navegador, y las recompensas son de ejemplo.</p>
      </div>
    </section>
  `,
  styles: `
    .arriba { background: var(--vino); color: #fff; padding-block: clamp(40px, 6vw, 80px); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: clamp(32px, 6vw, 80px); align-items: center; }
    h1 { font-size: clamp(34px, 5vw, 56px); color: var(--naranja); overflow-wrap: anywhere; }
    h2 { font-size: 30px; }
    .tarjeta, .hoja { background: #fff; color: var(--tinta); padding: clamp(20px, 3vw, 36px); border-radius: 8px; }
    .tarjeta { width: 100%; max-width: 400px; justify-self: center; text-align: center; }
    app-codigo-qr { aspect-ratio: 1; }
    .codigo { margin-top: 12px; font: 800 24px var(--titulos); }
    .saldo { margin-top: 12px; font-size: 22px; }
    .saldo strong { font: 850 clamp(64px, 9vw, 104px)/1 var(--titulos); }
    ul { list-style: none; margin: 24px 0 0; padding: 0; }
    .premio { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px 16px; padding-block: 12px; }
    progress { grid-column: 1 / -1; width: 100%; height: 10px; appearance: none; border: 0; border-radius: 5px; overflow: hidden; background: var(--tinta); }
    progress::-webkit-progress-bar { background: var(--tinta); }
    progress::-webkit-progress-value { background: var(--naranja); }
    progress::-moz-progress-bar { background: var(--naranja); }
    .nota { margin-top: 12px; }
    .entrada { margin-top: 18px; font-size: 19px; }
    .regla { padding-block: 12px; border-top: 1px solid rgb(255 255 255 / .3); }
    .regla b { display: inline-block; min-width: 118px; color: #ffb35e; }
    .hoja { display: grid; gap: 18px; }
    .abajo { padding-block: 56px 72px; background: var(--vino); color: #fff; border-top: 1px solid var(--linea-clara); }
    .abajo h2 { color: var(--naranja); }
    .movimientos { margin-bottom: 32px; border-top: 3px solid var(--naranja); }
    .movimientos li { display: flex; justify-content: space-between; gap: 16px; padding-block: 14px; border-bottom: 1px solid var(--linea-clara); }
    small { display: block; font-size: 15px; }
    .movimientos strong { font: 800 22px var(--titulos); color: var(--naranja); }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class MisPuntos {
  private readonly almacen = inject(Almacen);
  protected readonly club = inject(ClubService);
  protected readonly recompensas = RECOMPENSAS;
  protected readonly pesos = PESOS_POR_PUNTO;
  protected readonly tarea = new Tarea();
  protected readonly conGoogleWallet = !/iphone|ipad|ipod/i.test(navigator.userAgent);
  protected readonly saldo = computed(() => this.club.saldo(this.almacen.miCodigo()));
  protected readonly historial = computed(() => this.club.historial(this.almacen.miCodigo()));

  protected readonly pase = signal('');
  private ultimo = '';

  constructor() {
    const reloj = setInterval(() => this.renovar(), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));
    this.renovar();
  }

  private async renovar(): Promise<void> {
    const t = this.club.miTarjeta();
    const turno = `${t?.codigo}.${periodoActual()}`;
    if (!t?.clave || turno === this.ultimo) return;
    this.ultimo = turno;
    this.pase.set(await crearPase(t.clave, t.codigo));
  }

  protected async sacar(e: Event, nombre: string, telefono: string): Promise<void> {
    e.preventDefault();
    const tel = telefono.replace(/\D/g, '');
    if (!nombre.trim()) return this.tarea.error.set('Escribe tu nombre.');
    if (tel && tel.length !== 10) return this.tarea.error.set('El teléfono debe tener 10 dígitos, o déjalo vacío.');
    if (!(await this.tarea.hacer(() => this.almacen.sacarTarjeta(nombre.trim(), tel)))) return;
    this.renovar();
    scrollTo({ top: 0 });
  }
}
