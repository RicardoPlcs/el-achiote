import { Component, inject } from '@angular/core';
import { HorarioService } from '../servicios/horario.service';
import { NEGOCIO } from '../datos/negocio';

@Component({
  selector: 'app-portada',
  template: `
    <section id="inicio">
      <div class="ancho rejilla">
        <div class="texto">
          <h1>Cochinita pibil al horno en el centro de Tlaxcala</h1>
          <p>Carne de cerdo marinada en achiote, horneada hasta deshebrarse y servida con cebolla morada. Arma tu pedido aquí y pasa por él.</p>
          <div class="acciones">
            <a class="boton" href="#menu">Ver el menú</a>
            <a class="boton linea" href="#visitanos">Cómo llegar</a>
          </div>
        </div>
        <img class="plato" src="img/portada.svg" width="1200" height="1100"
             alt="Ilustración: cazuela de cochinita pibil con cebolla morada sobre hojas de plátano, con tacos, limones y habaneros">
      </div>
      <div class="datos">
        <div class="ancho">
          <p><span class="luz" [class.si]="horario.abierto()"></span>{{ horario.estado() }}</p>
          <p>{{ negocio.calle }}, Centro</p>
          <p>Martes a sábado, de 10:00 a.m. a 5:00 p.m.</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--vino); color: #fff; overflow: hidden; }
    .rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); align-items: center; gap: 40px; min-height: min(660px, calc(100vh - 140px)); }
    .texto { padding-block: 56px; position: relative; z-index: 1; }
    h1 { font-size: clamp(38px, 5.2vw, 68px); font-weight: 850; color: var(--naranja); }
    .texto p { margin-top: 22px; font-size: 19px; max-width: 44ch; }
    .acciones { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 32px; }
    .plato { display: block; width: 122%; height: auto; margin-block: -24px; }
    .datos { position: relative; background: var(--naranja); color: var(--tinta); font-weight: 650; }
    .datos .ancho { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 32px; padding-block: 18px; }
    .luz { display: inline-block; width: 12px; height: 12px; margin-right: 10px; border-radius: 50%; border: 2.5px solid var(--tinta); }
    .luz.si { background: #1f6328; border-color: #1f6328; }
    @media (max-width: 860px) {
      .rejilla { grid-template-columns: minmax(0, 1fr); gap: 0; min-height: 0; }
      .texto { padding-block: 36px 20px; }
      .texto p { margin-top: 16px; font-size: 17px; }
      .acciones { margin-top: 24px; }
      .plato { width: 116%; margin: 0 -8% 20px; max-width: none; }
      .datos .ancho { flex-direction: column; }
    }
  `,
})
export class Portada {
  protected readonly horario = inject(HorarioService);
  protected readonly negocio = NEGOCIO;
}
