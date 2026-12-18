import { Component, inject, signal } from '@angular/core';
import { PedidoService } from '../servicios/pedido.service';

@Component({
  selector: 'app-encabezado',
  template: `
    <div class="ancho barra">
      <a href="#inicio" class="logo"><img src="img/logo.webp" alt="El Achiote, inicio" width="550" height="252"></a>
      <nav id="navegacion" [class.abierta]="abierta()" aria-label="Principal">
        @for (e of enlaces; track e.destino) {
          <a [href]="'#' + e.destino" (click)="abierta.set(false)">{{ e.texto }}</a>
        }
      </nav>
      <button class="boton pedido" type="button" (click)="pedido.panelAbierto.set(true)">
        Mi pedido @if (pedido.piezas()) { <b>{{ pedido.piezas() }}<span class="oculto"> productos</span></b> }
      </button>
      <button class="hamburguesa" type="button" aria-controls="navegacion" [attr.aria-expanded]="abierta()"
              [attr.aria-label]="abierta() ? 'Cerrar navegación' : 'Abrir navegación'" (click)="abierta.set(!abierta())">
        <svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
          <path [attr.d]="abierta() ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'"/>
        </svg>
      </button>
    </div>
  `,
  styles: `
    :host { position: sticky; top: 0; z-index: 20; display: block; background: var(--vino); color: #fff; border-bottom: 1px solid var(--linea-clara); }
    .barra { display: flex; align-items: center; gap: 24px; min-height: 72px; }
    .logo { display: block; line-height: 0; }
    .logo img { height: 60px; width: auto; }
    nav { display: flex; gap: 28px; margin-left: auto; }
    nav a { text-decoration: none; font-weight: 600; padding: 12px 0; border-bottom: 3px solid transparent; }
    nav a:hover { border-color: var(--naranja); }
    .pedido { min-height: 46px; padding: 8px 18px; gap: 10px; white-space: nowrap; }
    .pedido b { display: grid; place-items: center; min-width: 26px; height: 26px; padding: 0 6px; border-radius: 13px; background: var(--vino); color: #fff; font-size: 14px; }
    .hamburguesa { display: none; width: 46px; height: 46px; border: 0; background: none; color: #fff; place-items: center; padding: 0; }
    @media (max-width: 1060px) {
      .barra { gap: 8px; }
      .logo { margin-right: auto; }
      .logo img { height: 52px; }
      .hamburguesa { display: grid; }
      nav { display: none; position: absolute; inset: 100% 0 auto; margin: 0; padding: 8px 20px 20px; flex-direction: column; gap: 0; background: var(--vino); box-shadow: 0 16px 24px rgb(61 0 32 / .35); }
      nav.abierta { display: flex; }
      nav a { padding: 14px 0; font-size: 19px; border-bottom: 1px solid rgb(255 255 255 / .2); }
    }
  `,
})
export class Encabezado {
  protected readonly pedido = inject(PedidoService);
  protected readonly abierta = signal(false);
  protected readonly enlaces = [
    { destino: 'menu', texto: 'Menú' },
    { destino: 'calculadora', texto: 'Para tu reunión' },
    { destino: 'preparacion', texto: 'Cómo se prepara' },
    { destino: 'visitanos', texto: 'Visítanos' },
    { destino: 'contacto', texto: 'Contacto' },
    { destino: 'mis-puntos', texto: 'Mis puntos' },
  ];
}
