import { Component, inject, signal } from '@angular/core';
import { PedidoService } from '../servicios/pedido.service';

@Component({
  selector: 'app-encabezado',
  template: `
    <div class="ancho barra">
      <a href="#inicio" class="logo"><img src="img/logo.png" alt="El Achiote, inicio" width="550" height="252"></a>
      <nav id="navegacion" [class.abierta]="abierta()" aria-label="Principal">
        @for (e of enlaces; track e.destino) {
          <a [href]="'#' + e.destino" (click)="abierta.set(false)">{{ e.texto }}</a>
        }
      </nav>
      <button class="boton linea pedido" type="button" (click)="pedido.panelAbierto.set(true)">
        Mi pedido @if (pedido.piezas()) { <b>({{ pedido.piezas() }}<span class="oculto"> productos</span>)</b> }
      </button>
      <button class="hamburguesa" type="button" aria-controls="navegacion" [attr.aria-expanded]="abierta()"
              [attr.aria-label]="abierta() ? 'Cerrar navegación' : 'Abrir navegación'" (click)="abierta.set(!abierta())">
        <svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path [attr.d]="abierta() ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'"/>
        </svg>
      </button>
    </div>
  `,
  styles: `
    :host { position: sticky; top: 0; z-index: 20; display: block; background: #fff; border-bottom: 1px solid var(--linea); }
    .barra { display: flex; align-items: center; gap: 28px; min-height: 72px; }
    .logo { display: grid; place-items: center; align-self: stretch; padding: 0 12px; background: #9c0049; line-height: 0; }
    .logo img { height: 54px; width: auto; }
    nav { display: flex; gap: 24px; margin-left: auto; }
    nav a { text-decoration: none; padding: 10px 0; }
    nav a:hover { color: var(--acento); text-decoration: underline; text-underline-offset: 6px; }
    .pedido { gap: 8px; white-space: nowrap; }
    .hamburguesa { display: none; width: 46px; height: 46px; border: 0; background: none; place-items: center; padding: 0; }
    @media (max-width: 1060px) {
      .barra { gap: 8px; }
      .logo { margin-right: auto; }
      .hamburguesa { display: grid; }
      nav { display: none; position: absolute; inset: 100% 0 auto; margin: 0; padding: 4px 20px 16px; flex-direction: column; gap: 0; background: #fff; border-bottom: 1px solid #8a8a87; }
      nav.abierta { display: flex; }
      nav a { padding: 13px 0; border-bottom: 1px solid var(--linea); }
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
