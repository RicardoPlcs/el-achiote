import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PESOS_POR_PUNTO, RECOMPENSAS } from '../datos/puntos';
import { ClubService } from '../servicios/club.service';
import { crearPase, periodoActual, segundosRestantes } from '../servicios/pase';
import { CodigoQr } from './codigo-qr';

@Component({
  selector: 'app-mis-puntos',
  imports: [DatePipe, CodigoQr],
  template: `
    <section class="arriba">
      <div class="ancho rejilla">
        @if (club.miTarjeta(); as t) {
          <div class="tarjeta">
            @if (pase()) { <app-codigo-qr [texto]="pase()"/> }
            <p class="cambia">Se renueva en {{ segundos() }} s</p>
            <p class="codigo">{{ t.codigo }}</p>
            <p>Muéstralo al pagar. Una captura guardada no sirve para canjear.</p>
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
            @if (error()) { <p id="t-error" class="error" role="alert">{{ error() }}</p> }
            <button class="boton" type="submit">Crear mi tarjeta</button>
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
    .arriba { background: var(--gris); border-bottom: 1px solid var(--linea); padding-block: clamp(40px, 6vw, 72px); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: clamp(32px, 6vw, 80px); align-items: center; }
    h1 { overflow-wrap: anywhere; }
    .tarjeta, .hoja { background: #fff; border: 1px solid var(--linea); padding: clamp(20px, 3vw, 32px); }
    .tarjeta { width: 100%; max-width: 370px; justify-self: center; text-align: center; }
    app-codigo-qr { aspect-ratio: 1; }
    .cambia { font-variant-numeric: tabular-nums; color: var(--texto); }
    .codigo { margin-top: 8px; font-size: 21px; font-weight: 600; }
    .saldo { margin-top: 10px; }
    .saldo strong { font: 600 46px/1.2 var(--titulos); }
    ul { list-style: none; margin: 20px 0 0; padding: 0; }
    .premio { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px 16px; padding-block: 10px; }
    .premio b, .regla b { font-weight: 600; }
    progress { grid-column: 1 / -1; width: 100%; height: 6px; appearance: none; border: 0; background: var(--linea); }
    progress::-webkit-progress-bar { background: var(--linea); }
    progress::-webkit-progress-value { background: var(--acento); }
    progress::-moz-progress-bar { background: var(--acento); }
    .nota, .entrada { margin-top: 12px; color: var(--texto); }
    .regla { padding-block: 11px; border-top: 1px solid var(--linea); }
    .regla b { display: inline-block; min-width: 112px; }
    .hoja { display: grid; gap: 16px; }
    .abajo { padding-block: 48px 64px; }
    .movimientos { margin-bottom: 28px; border-top: 1px solid #8a8a87; }
    .movimientos li { display: flex; justify-content: space-between; gap: 16px; padding-block: 12px; border-bottom: 1px solid var(--linea); }
    small { display: block; font-size: 15px; color: var(--texto); }
    .movimientos strong { font-weight: 600; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class MisPuntos {
  protected readonly club = inject(ClubService);
  protected readonly recompensas = RECOMPENSAS;
  protected readonly pesos = PESOS_POR_PUNTO;
  protected readonly error = signal('');
  protected readonly saldo = computed(() => this.club.saldo(this.club.miCodigo()));
  protected readonly historial = computed(() => this.club.historial(this.club.miCodigo()));

  protected readonly pase = signal('');
  protected readonly segundos = signal(segundosRestantes());
  private ultimo = '';

  constructor() {
    const reloj = setInterval(() => this.renovar(), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));
    this.renovar();
  }

  private async renovar(): Promise<void> {
    this.segundos.set(segundosRestantes());
    const t = this.club.miTarjeta();
    const turno = `${t?.codigo}.${periodoActual()}`;
    if (!t?.clave || turno === this.ultimo) return;
    this.ultimo = turno;
    this.pase.set(await crearPase(t.clave, t.codigo));
  }

  protected sacar(e: Event, nombre: string, telefono: string): void {
    e.preventDefault();
    const tel = telefono.replace(/\D/g, '');
    if (!nombre.trim()) return this.error.set('Escribe tu nombre.');
    if (tel && tel.length !== 10) return this.error.set('El teléfono debe tener 10 dígitos, o déjalo vacío.');
    this.error.set('');
    this.club.sacarTarjeta(nombre.trim(), tel);
    this.renovar();
    scrollTo({ top: 0 });
  }
}
