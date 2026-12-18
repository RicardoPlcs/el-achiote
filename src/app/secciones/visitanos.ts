import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { FOTOS } from '../datos/fotos';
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
          @if (foto) { <img class="local" [src]="'img/' + foto" alt="Local de El Achiote" width="1200" height="750" loading="lazy"> }
          <div class="mapa">
          <p class="respaldo">El mapa no se puede mostrar aquí. Usa “Abrir en Google Maps” para ver la ubicación.</p>
          @if (!mapaBloqueado()) {
            <iframe loading="lazy" [src]="mapaInteractivo" title="Mapa de Google con la ubicación de El Achiote" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
          }
          </div>
          <h3>{{ negocio.calle }}</h3>
          <p>{{ negocio.ciudad }}</p>
          <div class="acciones">
            <a class="boton" [href]="mapa" target="_blank" rel="noopener">Abrir en Google Maps</a>
            @if (negocio.telefono) { <a class="boton linea" [href]="'tel:+52' + negocio.telefono">Llamar al {{ telefono }}</a> }
            <button class="boton linea" type="button" (click)="copiarDireccion()">{{ aviso() || 'Copiar dirección' }}</button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    section { border-top: 1px solid var(--linea); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: clamp(40px, 6vw, 80px); }
    .estado { margin-top: 12px; color: var(--texto); }
    .luz { display: inline-block; width: 9px; height: 9px; margin-right: 9px; border-radius: 50%; border: 1px solid var(--acento); }
    .luz.si { background: var(--acento); }
    table { width: 100%; margin-top: 20px; border-collapse: collapse; border-top: 1px solid #8a8a87; }
    th, td { padding: 11px 0; border-bottom: 1px solid var(--linea); text-align: left; font-weight: 400; }
    td { text-align: right; font-variant-numeric: tabular-nums; }
    .hoy th, .hoy td { color: var(--acento); font-weight: 600; }
    .local { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; margin-bottom: 16px; }
    .mapa { position: relative; aspect-ratio: 16 / 10; background: var(--gris); border: 1px solid var(--linea); display: grid; place-items: center; }
    .respaldo { max-width: 34ch; padding: 20px; text-align: center; color: var(--texto); }
    iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    .lugar h3 { margin-top: 20px; }
    .acciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Visitanos {
  protected readonly horario = inject(HorarioService);
  protected readonly negocio = NEGOCIO;
  protected readonly foto = FOTOS.local;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly aviso = signal('');
  private readonly direccion = `${NEGOCIO.calle}, ${NEGOCIO.ciudad}`;
  protected readonly mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`El Achiote Cochinita Pibil, ${this.direccion}`)}&query_place_id=${NEGOCIO.fichaGoogle}`;
  protected readonly mapaInteractivo = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${encodeURIComponent(`El Achiote Cochinita Pibil, ${this.direccion}`)}&z=17&hl=es&output=embed`,
  );
  /** Si el sitio donde está publicada la página no permite mapas externos, queda visible el texto. */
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
