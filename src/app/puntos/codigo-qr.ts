import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

@Component({
  selector: 'app-codigo-qr',
  template: `
    <div class="marco"><div class="hoja">
    <svg [attr.viewBox]="'0 0 ' + qr().lado + ' ' + qr().lado" role="img" [attr.aria-label]="'Código QR ' + texto()" shape-rendering="crispEdges">
      <path [attr.d]="qr().trazo"/>
    </svg>
    </div></div>
  `,
  styles: `
    :host, svg { display: block; width: 100%; }
    .marco { position: relative; padding: 9px; border-radius: 20px; overflow: hidden; isolation: isolate; box-shadow: 0 6px 26px rgb(156 0 73 / .3); }
    .marco::before {
      content: ''; position: absolute; z-index: -1; inset: -50%;
      background: conic-gradient(#9c0049, #fc931e, #ffd75e, #2fae66, #1c8fd6, #7b3fe4, #e0218a, #9c0049);
      animation: girar 7s linear infinite;
    }
    .hoja { position: relative; overflow: hidden; border-radius: 13px; background: #fff; }
    /* Destello que cruza el código. Es tenue para que el lector siga distinguiendo los cuadros. */
    .hoja::after {
      content: ''; position: absolute; inset: -20% -60%;
      background: linear-gradient(115deg, transparent 42%, rgb(255 215 94 / .3) 46%, rgb(255 255 255 / .5) 50%, rgb(90 190 255 / .3) 54%, transparent 58%);
      animation: destello 3.2s ease-in-out infinite;
    }
    /* Todos los tonos son oscuros: el contraste con el blanco es lo que hace legible el QR. */
    path { fill: #7b003e; animation: tonos 14s linear infinite; }
    @keyframes girar { to { transform: rotate(1turn); } }
    @keyframes destello { from { transform: translateX(-55%); } 70%, to { transform: translateX(55%); } }
    @keyframes tonos { 0%, to { fill: #7b003e; } 20% { fill: #8a3200; } 40% { fill: #0d5a37; } 60% { fill: #0a4a86; } 80% { fill: #50209c; } }
  `,
})
export class CodigoQr {
  readonly texto = input.required<string>();

  protected readonly qr = computed(() => {
    const q = qrcode(0, 'M');
    q.addData(this.texto());
    q.make();
    const n = q.getModuleCount();
    let trazo = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) trazo += `M${x + 4} ${y + 4}h1v1h-1z`;
    return { trazo, lado: n + 8 };
  });
}
