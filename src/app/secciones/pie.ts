import { Component } from '@angular/core';
import { NEGOCIO, telefonoLegible } from '../datos/negocio';

@Component({
  selector: 'app-pie',
  template: `
    <footer>
      <div class="ancho">
        <img src="img/logo.webp" alt="El Achiote" width="550" height="252" loading="lazy">
        <address>{{ n.calle }}<br>{{ n.ciudad }}</address>
        <p>Martes a sábado<br>10:00 a.m. a 5:00 p.m.</p>
        <p><a [href]="'mailto:' + n.correo">{{ n.correo }}</a>
          @if (n.telefono) { <br><a [href]="'tel:+52' + n.telefono">{{ telefono }}</a> }
          @if (n.instagram) { <br><a [href]="n.instagram" target="_blank" rel="noopener">Instagram</a> }
          @if (n.facebook) { <br><a [href]="n.facebook" target="_blank" rel="noopener">Facebook</a> }
        </p>
        <small>© {{ anio }} {{ n.nombre }} <a href="#panel">Panel del negocio</a> <a href="https://github.com/RicardoPlcs/el-achiote/blob/main/CREDITOS.md" target="_blank" rel="noopener" aria-label="Créditos de las fotos">Fotos</a></small>
      </div>
    </footer>
  `,
  styles: `
    footer { background: var(--vino); color: #fff; border-top: 1px solid var(--linea-clara); padding-block: 48px 28px; }
    .ancho { display: grid; grid-template-columns: 1.1fr 1.5fr 1fr 1.2fr; gap: 28px 40px; align-items: start; }
    img { width: 190px; max-width: 100%; height: auto; }
    address { font-style: normal; }
    p { overflow-wrap: anywhere; }
    small a { display: inline-block; padding: 12px; }
    small { grid-column: 1 / -1; padding-top: 20px; border-top: 1px solid rgb(255 255 255 / .3); font-size: 14px; }
    @media (max-width: 860px) { .ancho { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Pie {
  protected readonly n = NEGOCIO;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly anio = new Date().getFullYear();
}
