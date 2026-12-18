import { Component, computed, input, signal } from '@angular/core';
import qrcode from 'qrcode-generator';

type Sistema = 'android' | 'iphone' | 'otro';

function sistema(): Sistema {
  const n = navigator.userAgent;
  return /android/i.test(n) ? 'android' : /iphone|ipad|ipod/i.test(n) ? 'iphone' : 'otro';
}

const TIENDA = 'https://play.google.com/store/apps/details?id=com.google.android.apps.walletnfcrel';
const ABRIR_GOOGLE =
  `intent://wallet.google.com/#Intent;scheme=https;package=com.google.android.apps.walletnfcrel;S.browser_fallback_url=${encodeURIComponent(TIENDA)};end`;

/**
 * Acceso a la Wallet del celular. El botón oficial, que guarda la tarjeta con un toque, necesita un
 * servidor: Google pide una cuenta de emisor y un JWT firmado; Apple, un certificado de desarrollador.
 */
@Component({
  selector: 'app-wallet',
  template: `
    <p class="titulo">Llévala en tu celular</p>
    <div class="opciones">
      @if (equipo !== 'iphone') {
        <button type="button" class="boton linea" [attr.aria-expanded]="abierta() === 'google'" (click)="alternar('google')">Google Wallet<small>Android</small></button>
      }
      @if (equipo !== 'android') {
        <button type="button" class="boton linea" [attr.aria-expanded]="abierta() === 'apple'" (click)="alternar('apple')">Apple Wallet<small>iPhone</small></button>
      }
    </div>
    @if (abierta() === 'google') {
      <div class="pasos">
        <ol>
          <li>Guarda la imagen de tu tarjeta.<br><a class="boton vino" [href]="imagen()" [download]="codigo() + '.png'">Guardar imagen</a></li>
          <li>Abre Google Wallet.
            @if (equipo === 'android') { <br><a class="boton vino" [href]="abrirGoogle">Abrir Google Wallet</a> } @else { Hazlo desde tu celular Android. }
          </li>
          <li>Toca “Agregar a la billetera”, elige “Foto” o “Todo lo demás” y selecciona la imagen.</li>
        </ol>
        <p>Con esa copia sumas puntos. Para canjear, muestra el QR de esta página.</p>
      </div>
    } @else if (abierta() === 'apple') {
      <div class="pasos">
        <p>Todavía no se puede guardar esta tarjeta en Apple Wallet. Mientras tanto, guarda esta página en los favoritos de Safari para abrir tu QR al pagar.</p>
        @if (equipo === 'iphone') { <a class="boton vino" href="shoebox://">Abrir Apple Wallet</a> }
      </div>
    }
  `,
  styles: `
    :host { display: block; margin-top: 20px; padding-top: 18px; border-top: 1px solid var(--linea); }
    .titulo { font-weight: 700; }
    .opciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .opciones .boton { flex: 1 1 130px; flex-direction: column; padding: 8px 10px; color: var(--vino); line-height: 1.25; }
    .opciones .boton[aria-expanded=true] { background: var(--masa); }
    small { font-size: 14px; font-weight: 500; }
    .pasos { margin-top: 16px; text-align: left; font-size: 16px; }
    .pasos ol { margin: 0 0 12px; padding-left: 20px; }
    .pasos li { margin-bottom: 12px; }
    .pasos .boton { margin-top: 8px; min-height: 46px; padding: 6px 18px; }
  `,
})
export class Wallet {
  readonly codigo = input.required<string>();
  protected readonly equipo = sistema();
  protected readonly abrirGoogle = ABRIR_GOOGLE;
  protected readonly abierta = signal<'google' | 'apple' | ''>('');

  /** Imagen con el código fijo de la tarjeta. Solo sirve para sumar puntos. */
  protected readonly imagen = computed(() => {
    const q = qrcode(0, 'M');
    q.addData(this.codigo());
    q.make();
    const n = q.getModuleCount();
    const lienzo = document.createElement('canvas');
    lienzo.width = 720;
    lienzo.height = 900;
    const c = lienzo.getContext('2d')!;
    const m = Math.floor(560 / n);
    const x0 = Math.round((720 - m * n) / 2);
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 720, 900);
    c.fillStyle = '#9c0049';
    c.fillRect(0, 0, 720, 130);
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.font = '800 58px "Red Hat Display Variable", sans-serif';
    c.fillText('El Achiote', 360, 86);
    c.fillStyle = '#000';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect(x0 + x * m, 190 + y * m, m, m);
    c.font = '700 46px "Red Hat Display Variable", sans-serif';
    c.fillText(this.codigo(), 360, 190 + m * n + 80);
    return lienzo.toDataURL('image/png');
  });

  protected alternar(cual: 'google' | 'apple'): void {
    this.abierta.update((a) => (a === cual ? '' : cual));
  }
}
