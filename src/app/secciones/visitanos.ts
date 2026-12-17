import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NEGOCIO, SEMANA, telefonoLegible } from '../datos/negocio';
import { HorarioService, formatoHora } from '../servicios/horario.service';
import { copiar } from '../servicios/memoria';

@Component({
  selector: 'app-visitanos',
  template: `
    <section id="visitanos" class="seccion">
      <div class="ancho rejilla">
        <div>
          <h2>Visítanos</h2>
          <p class="estado"><span class="luz" [class.si]="horario.abierto()"></span>{{ horario.estado() }}</p>
          <table>
            <caption class="oculto">Horario por día</caption>
            <tbody>
              @for (d of dias; track d.indice) {
                <tr [class.hoy]="d.indice === horario.hoy()">
                  <th scope="row">{{ d.nombre }}@if (d.indice === horario.hoy()) { <span>&nbsp;(hoy)</span> }</th>
                  <td>{{ d.horas }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="lugar">
          <div class="mapa">
          <svg viewBox="0 0 640 400" role="img" aria-label="Croquis: El Achiote está sobre la calle Alonso de Escalona">
            <rect width="640" height="400" fill="#f6d9b8"/>
            <g fill="#ecc497"><path d="M0 0H92L0 160ZM130 0H342L262 136 78 34ZM400 0H640V250L316 164ZM56 72 238 172 110 400H0V168ZM296 204 640 296V400H186Z"/></g>
            <g stroke="#fff" fill="none" stroke-linecap="round"><path d="M-20 20 270 178 660 284" stroke-width="30"/><path d="M382-20 140 420" stroke-width="26"/><path d="M112-20-20 210M560 262 480 420" stroke-width="16"/></g>
            <path id="calle" d="M296 190 660 290" fill="none"/>
            <text font-size="17" font-weight="650" fill="#3d0020" dy="5"><textPath href="#calle" startOffset="64">Calle Alonso de Escalona</textPath></text>
            <path d="M270 184C236 138 222 120 222 92A48 48 0 0 1 318 92C318 120 304 138 270 184Z" fill="#7b003e"/><circle cx="270" cy="92" r="33" fill="#fc931e"/>
            <path d="M257 110 270 72 283 110M262 98H278" stroke="#7b003e" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          @if (!mapaBloqueado()) {
            <iframe loading="lazy" [src]="mapaInteractivo" title="Mapa de Google con la ubicación de El Achiote" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
          }
          </div>
          <h3>{{ negocio.calle }}</h3>
          <p>{{ negocio.ciudad }}</p>
          <div class="acciones">
            <a class="boton vino" [href]="mapa" target="_blank" rel="noopener">Abrir en Google Maps</a>
            @if (negocio.telefono) { <a class="boton linea" [href]="'tel:+52' + negocio.telefono">Llamar al {{ telefono }}</a> }
            <button class="boton linea" type="button" (click)="copiarDireccion()">{{ aviso() || 'Copiar dirección' }}</button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: clamp(40px, 6vw, 88px); }
    .estado { margin-top: 18px; font-weight: 650; font-size: 18px; }
    .luz { display: inline-block; width: 12px; height: 12px; margin-right: 10px; border-radius: 50%; border: 2.5px solid var(--vino); }
    .luz.si { background: #1f7a33; border-color: #1f7a33; }
    table { width: 100%; margin-top: 20px; border-collapse: collapse; }
    th, td { padding: 13px 14px; border-bottom: 1px solid var(--linea); text-align: left; font-weight: 500; }
    td { text-align: right; font-variant-numeric: tabular-nums; }
    th span { font-weight: 500; }
    .hoy th, .hoy td { background: var(--vino); color: #fff; font-weight: 700; }
    svg { display: block; width: 100%; height: auto; border-radius: 8px; }
    .mapa { position: relative; overflow: hidden; border-radius: 8px; aspect-ratio: 16 / 10; }
    iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    .lugar h3 { margin-top: 22px; font-size: 24px; }
    .acciones { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; }
    .acciones .linea { color: var(--vino); }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 480px) { th, td { padding-inline: 8px; font-size: 16px; } }
  `,
})
export class Visitanos {
  protected readonly horario = inject(HorarioService);
  protected readonly negocio = NEGOCIO;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly aviso = signal('');
  private readonly direccion = `${NEGOCIO.calle}, ${NEGOCIO.ciudad}`;
  protected readonly mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`El Achiote Cochinita Pibil, ${this.direccion}`)}&query_place_id=${NEGOCIO.fichaGoogle}`;
  protected readonly mapaInteractivo = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${encodeURIComponent(`El Achiote Cochinita Pibil, ${this.direccion}`)}&z=17&hl=es&output=embed`,
  );
  /** Si el sitio donde está publicada la página no permite mapas externos, queda visible el croquis. */
  protected readonly mapaBloqueado = signal(false);

  constructor() {
    const alBloquear = (e: SecurityPolicyViolationEvent) => {
      if (/^(frame|child|default)-src/.test(e.effectiveDirective)) this.mapaBloqueado.set(true);
    };
    document.addEventListener('securitypolicyviolation', alBloquear);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('securitypolicyviolation', alBloquear));
  }

  /** Lunes primero, como se lee la semana en México. */
  protected readonly dias = [1, 2, 3, 4, 5, 6, 0].map((indice) => {
    const { nombre, abre, cierra } = SEMANA[indice];
    return { indice, nombre, horas: abre === null || cierra === null ? 'Cerrado' : `${formatoHora(abre)} a ${formatoHora(cierra)}` };
  });

  protected async copiarDireccion(): Promise<void> {
    this.aviso.set((await copiar(this.direccion)) ? 'Dirección copiada' : 'No se pudo copiar');
    setTimeout(() => this.aviso.set(''), 2500);
  }
}
