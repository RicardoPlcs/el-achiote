import { Component, inject } from '@angular/core';
import { Panel } from './panel/panel';
import { MisPuntos } from './puntos/mis-puntos';
import { PedidoService } from './servicios/pedido.service';
import { VistaService } from './servicios/vista.service';
import { Calculadora } from './secciones/calculadora';
import { Contacto } from './secciones/contacto';
import { Encabezado } from './secciones/encabezado';
import { Menu } from './secciones/menu';
import { PanelPedido } from './secciones/panel-pedido';
import { Pie } from './secciones/pie';
import { Portada } from './secciones/portada';
import { Preparacion } from './secciones/preparacion';
import { Visitanos } from './secciones/visitanos';

@Component({
  selector: 'app-root',
  imports: [Encabezado, Portada, Menu, Calculadora, Preparacion, Visitanos, Contacto, Pie, PanelPedido, MisPuntos, Panel],
  template: `
    <app-encabezado/>
    <main>
      @switch (vista.actual()) {
        @case ('mis-puntos') { @defer (on immediate) { <app-mis-puntos/> } @placeholder { <p class="ancho cargando">Cargando…</p> } }
        @case ('panel') { @defer (on immediate) { <app-panel/> } @placeholder { <p class="ancho cargando">Cargando…</p> } }
        @default {
          <app-portada/>
          <app-menu/>
          <app-calculadora/>
          <app-preparacion/>
          <app-visitanos/>
          @defer (on idle) { <app-contacto/> } @placeholder { <section id="contacto" class="espacio"></section> }
        }
      }
    </main>
    <app-pie/>
    @defer (when pedido.panelAbierto(); prefetch on idle) { <app-panel-pedido/> }
  `,
  styles: `.cargando { padding-block: 80px; min-height: 60vh; } .espacio { min-height: 680px; background: var(--naranja); }`,
})
export class App {
  protected readonly pedido = inject(PedidoService);
  protected readonly vista = inject(VistaService);
}
