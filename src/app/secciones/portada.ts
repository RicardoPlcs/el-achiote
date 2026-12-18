import { Component, inject } from '@angular/core';
import { FOTOS } from '../datos/fotos';
import { NEGOCIO } from '../datos/negocio';
import { HorarioService } from '../servicios/horario.service';

@Component({
  selector: 'app-portada',
  template: `
    <section id="inicio">
      <div class="ancho rejilla">
        <div>
          <h1>Cochinita pibil al horno en el centro de Tlaxcala</h1>
          <p>Carne de cerdo marinada en achiote, horneada hasta deshebrarse y servida con cebolla morada. Arma tu pedido aquí y pasa por él.</p>
          <div class="acciones">
            <a class="boton" href="#menu">Ver el menú</a>
            <a class="boton linea" href="#visitanos">Cómo llegar</a>
          </div>
        </div>
        @if (foto) { <img [src]="'img/' + foto" alt="Cochinita pibil de El Achiote" width="1400" height="933" fetchpriority="high"> }
        <dl [class.franja]="foto">
          <div><dt>Hoy</dt><dd>{{ horario.estado() }}</dd></div>
          <div><dt>Horario</dt><dd>Martes a sábado, de 10:00 a.m. a 5:00 p.m.</dd></div>
          <div><dt>Dirección</dt><dd>{{ negocio.calle }}, Centro</dd></div>
        </dl>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--gris); border-bottom: 1px solid var(--linea); }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); align-items: center; gap: 40px clamp(40px, 7vw, 96px); padding-block: clamp(48px, 8vw, 104px); }
    p { margin-top: 18px; max-width: 54ch; font-size: 19px; color: var(--texto); }
    .acciones { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
    img { width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
    dl { margin: 0; border-top: 2px solid var(--acento); }
    dl div { padding-block: 16px; border-bottom: 1px solid var(--linea); }
    dt { font-size: 15px; color: var(--texto); }
    dd { margin: 2px 0 0; font-weight: 600; }
    .franja { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 32px; }
    @media (max-width: 800px) { .rejilla, .franja { grid-template-columns: minmax(0, 1fr); } p { font-size: 18px; } }
  `,
})
export class Portada {
  protected readonly horario = inject(HorarioService);
  protected readonly negocio = NEGOCIO;
  protected readonly foto = FOTOS.portada;
}
