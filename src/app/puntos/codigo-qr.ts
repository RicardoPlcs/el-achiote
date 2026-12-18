import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

@Component({
  selector: 'app-codigo-qr',
  template: `
    <svg [attr.viewBox]="'0 0 ' + qr().lado + ' ' + qr().lado" role="img" [attr.aria-label]="'Código QR ' + texto()" shape-rendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff"/><path [attr.d]="qr().trazo" fill="#1f1f1f"/>
    </svg>
  `,
  styles: `:host, svg { display: block; width: 100%; }`,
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
