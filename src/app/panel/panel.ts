import { Component, computed, inject, signal } from '@angular/core';
import { PedidosRecibidosService } from '../servicios/pedidos-recibidos.service';
import { PanelClientes } from './panel-clientes';
import { PanelMenu } from './panel-menu';
import { PanelPedidos } from './panel-pedidos';
import { PanelPuntos } from './panel-puntos';

type Pestana = 'Puntos' | 'Pedidos' | 'Menú' | 'Clientes';

@Component({
  selector: 'app-panel',
  imports: [PanelPuntos, PanelPedidos, PanelMenu, PanelClientes],
  template: `
    <div class="cabeza">
      <div class="ancho">
        <h1>Panel del negocio</h1>
        <div class="pestanas" role="group" aria-label="Secciones del panel">
          @for (p of pestanas; track p) {
            <button type="button" [attr.aria-pressed]="actual() === p" (click)="actual.set(p)">{{ p }}@if (p === 'Pedidos' && nuevos()) { <b>{{ nuevos() }}</b> }</button>
          }
        </div>
      </div>
    </div>
    <div class="ancho cuerpo">
      <p class="demo">Versión de prueba: los datos viven solo en este navegador y el panel todavía no pide contraseña. El acceso seguro llega con la base de datos.</p>
      @switch (actual()) {
        @case ('Puntos') { <app-panel-puntos/> }
        @case ('Pedidos') { <app-panel-pedidos/> }
        @case ('Menú') { <app-panel-menu/> }
        @case ('Clientes') { <app-panel-clientes/> }
      }
    </div>
  `,
  styles: `
    .cabeza { background: var(--vino); color: #fff; padding-top: 40px; }
    h1 { font-size: clamp(32px, 4.4vw, 46px); }
    .pestanas { display: flex; gap: 4px; margin-top: 28px; overflow-x: auto; }
    button { flex: none; min-height: 50px; padding: 8px 20px; border: 0; border-radius: 8px 8px 0 0; background: none; color: #fff; font-weight: 650; }
    button:focus-visible { outline-offset: -4px; }
    button[aria-pressed=true] { background: #fff; color: var(--vino); }
    b { margin-left: 8px; padding: 2px 9px; border-radius: 12px; background: var(--naranja); color: var(--tinta); font-size: 14px; }
    .cuerpo { padding-block: 28px 80px; min-height: 60vh; }
    .demo { margin-bottom: 36px; }
    @media (max-width: 480px) { button { padding-inline: 11px; } }
  `,
})
export class Panel {
  private readonly recibidos = inject(PedidosRecibidosService);
  protected readonly pestanas: Pestana[] = ['Puntos', 'Pedidos', 'Menú', 'Clientes'];
  protected readonly actual = signal<Pestana>('Puntos');
  protected readonly nuevos = computed(() => this.recibidos.pedidos().filter((p) => p.estado === 'Nuevo').length);
}
