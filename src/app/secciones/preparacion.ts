import { Component } from '@angular/core';

@Component({
  selector: 'app-preparacion',
  template: `
    <section id="preparacion" class="seccion">
      <div class="ancho">
        <h2>Cómo se prepara la cochinita pibil</h2>
        <p class="guia">Es un platillo de origen maya, de la península de Yucatán. “Pib” es el nombre del horno bajo tierra donde se cocinaba.</p>
        <ol>
          @for (p of pasos; track p.titulo) {
            <li><img [src]="'img/' + p.imagen + '.svg'" alt="" width="400" height="400" loading="lazy"><h3>{{ p.titulo }}</h3><p>{{ p.texto }}</p></li>
          }
        </ol>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--magenta); color: #fff; }
    ol { list-style: none; margin: 48px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px; }
    img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }
    h3 { margin-top: 20px; font-size: 24px; color: #ffb35e; }
    li p { margin-top: 8px; }
    @media (max-width: 760px) {
      ol { grid-template-columns: minmax(0, 1fr); gap: 28px; margin-top: 32px; }
      li { display: grid; grid-template-columns: 104px minmax(0, 1fr); column-gap: 18px; }
      img { grid-row: span 2; aspect-ratio: 1; }
      h3 { margin: 0; font-size: 21px; }
      li p { margin-top: 4px; }
    }
  `,
})
export class Preparacion {
  protected readonly pasos = [
    { titulo: 'Se marina', imagen: 'salsa', texto: 'La carne de cerdo reposa en achiote, jugo de naranja agria, ajo y especias. El achiote le da el color rojizo.' },
    { titulo: 'Se hornea', imagen: 'kilo', texto: 'Se envuelve en hoja de plátano y se cocina despacio en el horno, para que conserve su jugo.' },
    { titulo: 'Se deshebra y se sirve', imagen: 'orden', texto: 'Va en tortilla de maíz con cebolla morada encurtida y, para quien aguante, salsa de habanero.' },
  ];
}
