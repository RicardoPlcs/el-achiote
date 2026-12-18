import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Lectura, Movimiento } from '../datos/modelos';
import { RECOMPENSAS, Recompensa, puntosPor } from '../datos/puntos';
import { LectorQr } from '../puntos/lector-qr';
import { Almacen, Tarea } from '../servicios/almacen';
import { ClubService } from '../servicios/club.service';

@Component({
  selector: 'app-panel-puntos',
  imports: [CurrencyPipe, LectorQr],
  template: `
    @if (!codigo()) {
      <div class="angosto">
        <h2>Escanea la tarjeta del cliente</h2>
        <app-lector-qr (leido)="leer($event)"/>
        @if (tarea.error()) { <p class="error" role="alert">{{ tarea.error() }}</p> }
      </div>
    } @else if (cliente(); as c) {
      <div class="rejilla">
        <div>
          <h2>{{ c.nombre }}</h2>
          <p>{{ c.codigo }}</p>
          <p class="saldo"><strong>{{ saldo() }}</strong> puntos</p>
          <button class="enlace" type="button" (click)="otro()">Atender a otro cliente</button>
        </div>
        <div>
          <form class="cobro" (submit)="sumar($event)">
            <div class="campo">
              <label for="s-monto">Total de la compra</label>
              <input id="s-monto" type="number" inputmode="decimal" min="1" max="20000" step="0.01" placeholder="$" [value]="monto()" (input)="monto.set($any($event.target).value)">
            </div>
            <div class="campo">
              <label for="s-ticket">Número de ticket</label>
              <input id="s-ticket" autocomplete="off" maxlength="20" [value]="ticket()" (input)="ticket.set($any($event.target).value)">
            </div>
            @if (tarea.error()) { <p class="error" role="alert">{{ tarea.error() }}</p> }
            <button class="boton vino" type="submit" [disabled]="!valido() || tarea.ocupada()">{{ valido() ? 'Sumar ' + puntosPor(+monto()) + ' puntos' : 'Sumar puntos' }}</button>
          </form>
          @if (ultimo(); as u) {
            <p class="hecho" role="status">
              @if (u.puntos < 0) { Canje registrado: {{ u.puntos }} puntos. } @else { Listo: +{{ u.puntos }} puntos por {{ u.monto | currency: 'MXN' : '$' }}. }
              <button class="enlace" type="button" (click)="deshacer(u)">Deshacer</button>
            </p>
          }
          <h3>Canjear</h3>
          <p>{{ textos[lectura()] }}</p>
          <div class="canjes">
            @for (r of recompensas; track r.id) {
              <button class="boton linea" type="button" [disabled]="lectura() !== 'vigente' || tarea.ocupada() || saldo() < r.puntos" (click)="canjear(r)">{{ r.nombre }}: {{ r.puntos }} puntos</button>
            }
          </div>
        </div>
      </div>
    } @else {
      <form class="angosto" (submit)="alta($event, nuevo.value)">
        <h2>Tarjeta sin registro aquí</h2>
        <p>El código {{ codigo() }} se creó en otro dispositivo. Escribe el nombre para atenderlo en este.</p>
        <div class="campo"><label for="a-nombre">Nombre del cliente</label><input #nuevo id="a-nombre" maxlength="40" required></div>
        <button class="boton vino" type="submit">Registrar tarjeta</button>
        <button class="enlace" type="button" (click)="otro()">Cancelar</button>
      </form>
    }
  `,
  styles: `
    h2 { font-size: 30px; overflow-wrap: anywhere; }
    h3 { margin-top: 32px; }
    .angosto { max-width: 520px; display: grid; gap: 18px; }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 32px 64px; }
    .saldo { margin-block: 12px; font-size: 20px; }
    .saldo strong { font: 850 76px/1 var(--titulos); color: var(--vino); }
    .cobro { display: grid; gap: 14px; }
    .hecho { margin-top: 16px; padding: 10px 16px; border-radius: 6px; background: var(--masa); font-weight: 650; }
    .canjes { display: grid; gap: 10px; margin-top: 12px; color: var(--vino); }
    @media (max-width: 760px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class PanelPuntos {
  private readonly almacen = inject(Almacen);
  private readonly club = inject(ClubService);
  protected readonly recompensas = RECOMPENSAS;
  protected readonly codigo = signal('');
  protected readonly monto = signal('');
  protected readonly ticket = signal('');
  protected readonly tarea = new Tarea();
  protected readonly puntosPor = puntosPor;
  /** Autoriza un canje. Lo entrega la lectura de un QR vigente. */
  private permiso = '';
  protected readonly lectura = signal<Lectura>('sin comprobar');
  protected readonly textos: Record<Lectura, string> = {
    vigente: 'QR comprobado. Sirve para un canje.',
    vencido: 'Este QR ya venció. Pide al cliente que abra su tarjeta y vuelve a escanearla.',
    usado: 'Este QR ya se usó. Espera a que se renueve y vuelve a escanearlo.',
    'sin comprobar': 'Para canjear hay que escanear el QR desde el celular del cliente.',
  };
  protected readonly ultimo = signal<Movimiento | null>(null);
  protected readonly cliente = computed(() => this.club.buscar(this.codigo()));
  protected readonly saldo = computed(() => this.club.saldo(this.codigo()));
  protected readonly valido = computed(() => +this.monto() > 0 && +this.monto() <= 20000);

  protected leer(texto: string): void {
    this.tarea.hacer(async () => {
      const r = await this.almacen.revisar(texto);
      this.lectura.set(r.lectura);
      this.permiso = r.permiso ?? '';
      this.codigo.set(r.codigo);
    });
  }

  protected async sumar(e: Event): Promise<void> {
    e.preventDefault();
    if (!this.valido()) return;
    const bien = await this.tarea.hacer(async () => this.ultimo.set(await this.almacen.sumarCompra(this.codigo(), +this.monto(), this.ticket())));
    if (!bien) return;
    this.monto.set('');
    this.ticket.set('');
  }

  protected async canjear(r: Recompensa): Promise<void> {
    const bien = await this.tarea.hacer(async () => this.ultimo.set(await this.almacen.canjear(this.codigo(), r.id, this.permiso)));
    if (bien) this.lectura.set('usado');
  }

  protected async deshacer(m: Movimiento): Promise<void> {
    if (await this.tarea.hacer(() => this.almacen.deshacer(m.id))) this.ultimo.set(null);
  }

  protected alta(e: Event, nombre: string): void {
    e.preventDefault();
    if (nombre.trim()) this.tarea.hacer(() => this.almacen.registrarTarjeta(this.codigo(), nombre.trim()));
  }

  protected otro(): void {
    this.codigo.set('');
    this.permiso = '';
    this.lectura.set('sin comprobar');
    this.tarea.error.set('');
    this.ticket.set('');
    this.monto.set('');
    this.ultimo.set(null);
  }
}
