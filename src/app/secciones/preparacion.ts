import { Component } from '@angular/core';

@Component({
  selector: 'app-preparacion',
  template: `
    <section id="preparacion" class="seccion">
      <div class="ancho">
        <h2>Cómo se prepara la cochinita pibil</h2>
        <p class="guia">Es un platillo de origen maya, de la península de Yucatán. “Pib” es el nombre del horno bajo tierra donde se cocinaba.</p>
        <ol>
          @for (p of pasos; track p.titulo) { <li><img [src]="'img/' + p.foto" alt="" width="720" height="480" loading="lazy"><h3>{{ $index + 1 }}. {{ p.titulo }}</h3><p>{{ p.texto }}</p></li> }
        </ol>
      </div>
    </section>
  `,
  styles: `
    ol { list-style: none; margin: 36px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px 48px; }
    img { display: block; width: 100%; height: auto; margin-bottom: 18px; }
    li p { margin-top: 8px; color: var(--texto); }
    @media (max-width: 760px) { ol { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Preparacion {
  protected readonly pasos = [
    { titulo: 'Se marina', foto: 'paso-marinar.jpg', texto: 'La carne de cerdo reposa en achiote, jugo de naranja agria, ajo y especias. El achiote le da el color rojizo.' },
    { titulo: 'Se hornea', foto: 'paso-hornear.jpg', texto: 'Se envuelve en hoja de plátano y se cocina despacio en el horno, para que conserve su jugo.' },
    { titulo: 'Se deshebra y se sirve', foto: 'paso-servir.jpg', texto: 'Va en tortilla de maíz con cebolla morada encurtida y, para quien aguante, salsa de habanero.' },
  ];
}
