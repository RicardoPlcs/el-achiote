import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

/** Dibujo del QR con su margen. Cada franja seguida de cuadros oscuros es un solo rectángulo. */
export function dibujarQr(texto: string): { trazo: string; lado: number } {
  const q = qrcode(0, 'M');
  q.addData(texto);
  q.make();
  const n = q.getModuleCount();
  let trazo = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const desde = x;
      while (x < n && q.isDark(y, x)) x++;
      if (x > desde) trazo += `M${desde + 4} ${y + 4}h${x - desde}v1H${desde + 4}z`;
    }
  }
  return { trazo, lado: n + 8 };
}

@Component({
  selector: 'app-codigo-qr',
  template: `
    <div class="marco"><div class="hoja">
      <svg [attr.viewBox]="'0 0 ' + qr().lado + ' ' + qr().lado" role="img" [attr.aria-label]="'Código QR ' + texto()" shape-rendering="crispEdges">
        <linearGradient id="tonos-qr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0"/><stop offset=".33"/><stop offset=".66"/><stop offset="1"/>
        </linearGradient>
        @for (q of [qr()]; track q.trazo) { <path [attr.d]="q.trazo" fill="url(#tonos-qr)" animate.enter="entra" animate.leave="sale"/> }
      </svg>
    </div></div>
  `,
  styles: `
    :host, svg { display: block; width: 100%; }
    .marco { position: relative; padding: 14px; border-radius: 22px; overflow: hidden; isolation: isolate; box-shadow: 0 4px 30px rgb(224 0 95 / .55); animation: halo 3.5s linear infinite !important; }
    .marco::before {
      content: ''; position: absolute; z-index: -1; inset: -50%;
      background: conic-gradient(#e0005f, #ff8a00, #ffd400, #16b364, #0a8fe8, #7b3fe4, #e0005f);
      animation: girar 2.8s linear infinite;
    }
    .hoja { position: relative; overflow: hidden; border-radius: 12px; background: #fff; }
    /* Destello que cruza el código. Es tenue para que el lector siga distinguiendo los cuadros. */
    .hoja::after {
      content: ''; position: absolute; inset: -20% -60%;
      background: linear-gradient(115deg, transparent 42%, rgb(255 215 94 / .3) 46%, rgb(255 255 255 / .5) 50%, rgb(90 190 255 / .3) 54%, transparent 58%);
      animation: destello 2.6s ease-in-out infinite;
    }
    /* Los colores recorren el código en diagonal. Todos contrastan con el blanco para que se pueda leer.
       Llevan !important porque styles.css apaga las animaciones si el equipo pide menos movimiento:
       ahí se quitan el giro y el destello, y queda solo el cambio de color. */
    stop { stop-color: #e0005f; animation: tonos 3.5s linear infinite !important; }
    stop:nth-child(2) { animation-delay: -.875s !important; }
    stop:nth-child(3) { animation-delay: -1.75s !important; }
    stop:nth-child(4) { animation-delay: -2.625s !important; }
    @media (prefers-reduced-motion: reduce) {
      .marco::before { animation: matiz 3.5s linear infinite !important; }
      .hoja::after { display: none; }
    }
    /* Al renovarse, el código anterior se desvanece mientras aparece el nuevo.
       Con plus-lighter las dos opacidades se suman y los cuadros que comparten no parpadean. */
    svg { isolation: isolate; }
    path { mix-blend-mode: plus-lighter; }
    .entra { animation: aparecer 2s ease-in-out !important; }
    .sale { animation: aparecer 2s ease-in-out reverse forwards !important; }
    @keyframes aparecer { from { opacity: 0; } }
    @keyframes girar { to { transform: rotate(1turn); } }
    @keyframes matiz { to { filter: hue-rotate(1turn); } }
    @keyframes destello { from { transform: translateX(-55%); } 75%, to { transform: translateX(55%); } }
    @keyframes halo {
      0%, to { box-shadow: 0 4px 30px rgb(224 0 95 / .55); }
      25% { box-shadow: 0 4px 30px rgb(255 138 0 / .6); }
      50% { box-shadow: 0 4px 30px rgb(22 179 100 / .6); }
      75% { box-shadow: 0 4px 30px rgb(10 110 232 / .6); }
    }
    @keyframes tonos {
      0%, to { stop-color: #e0005f; }
      20% { stop-color: #c94a00; }
      40% { stop-color: #00824f; }
      60% { stop-color: #0066e0; }
      80% { stop-color: #8a1fe0; }
    }
  `,
})
export class CodigoQr {
  readonly texto = input.required<string>();
  protected readonly qr = computed(() => dibujarQr(this.texto()));
}
