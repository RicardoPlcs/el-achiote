import { Component } from '@angular/core';
import { CREDITOS } from '../datos/fotos';
import { NEGOCIO, telefonoLegible } from '../datos/negocio';

@Component({
  selector: 'app-pie',
  template: `
    <footer>
      <div class="ancho">
        <img src="img/logo.png" alt="El Achiote" width="550" height="252" loading="lazy">
        <address>{{ n.calle }}<br>{{ n.ciudad }}</address>
        <p>Martes a sábado<br>10:00 a.m. a 5:00 p.m.</p>
        <p><a [href]="'mailto:' + n.correo">{{ n.correo }}</a>
          @if (n.telefono) { <br><a [href]="'tel:+52' + n.telefono">{{ telefono }}</a> }
          @if (n.instagram) { <br><a [href]="n.instagram" target="_blank" rel="noopener">Instagram</a> }
          @if (n.facebook) { <br><a [href]="n.facebook" target="_blank" rel="noopener">Facebook</a> }
        </p>
        @if (creditos.length) {
          <details>
            <summary>Créditos de las fotografías</summary>
            <p>Imágenes provisionales de Wikimedia Commons, recortadas para este sitio.</p>
            <ul>
              @for (c of creditos; track c.url) {
                <li><a [href]="c.url" target="_blank" rel="noopener">{{ c.titulo }}</a>, de {{ c.autor }}, <a [href]="c.licenciaUrl" target="_blank" rel="noopener">{{ c.licencia }}</a></li>
              }
            </ul>
          </details>
        }
        <small>© {{ anio }} {{ n.nombre }} <a href="#panel">Panel del negocio</a></small>
      </div>
    </footer>
  `,
  styles: `
    footer { border-top: 2px solid var(--acento); background: #fff; padding-block: 40px 20px; font-size: 16px; }
    .ancho { display: grid; grid-template-columns: 1fr 1.5fr 1fr 1.2fr; gap: 24px 40px; align-items: start; }
    img { display: block; width: 150px; max-width: 100%; height: auto; }
    address { font-style: normal; }
    details { grid-column: 1 / -1; font-size: 15px; }
    summary { min-height: 44px; display: list-item; padding-block: 10px; cursor: pointer; }
    ul { margin: 8px 0 0; padding-left: 18px; columns: 2 320px; }
    li { break-inside: avoid; overflow-wrap: anywhere; }
    p { overflow-wrap: anywhere; }
    small { grid-column: 1 / -1; padding-top: 10px; border-top: 1px solid var(--linea); font-size: 15px; color: var(--texto); }
    small a { display: inline-block; padding: 12px; }
    @media (max-width: 860px) { .ancho { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Pie {
  protected readonly n = NEGOCIO;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly creditos = CREDITOS;
  protected readonly anio = new Date().getFullYear();
}
