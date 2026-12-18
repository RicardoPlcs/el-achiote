import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { PedidosRecibidosService } from '../servicios/pedidos-recibidos.service';

@Component({
  selector: 'app-panel-pedidos',
  imports: [CurrencyPipe],
  template: `
    <h2>Pedidos por entregar</h2>
    <ul>
      @for (p of pendientes(); track p.folio) {
        <li>
          <div class="datos">
            <h3>{{ p.folio }}, {{ p.nombre }}</h3>
            <p>Recoge: {{ p.recoge }}</p>
            @for (x of p.productos; track x.nombre) { <p>{{ x.cantidad }} × {{ x.nombre }}</p> }
            @if (p.nota) { <p><b>Indicaciones:</b> {{ p.nota }}</p> }
          </div>
          <div class="lado">
            <strong>{{ p.total | currency: 'MXN' : '$' : '1.0-2' }}</strong>
            @if (p.estado === 'Nuevo') {
              <button class="boton" type="button" (click)="s.cambiar(p.folio, 'Listo')">Marcar listo</button>
            } @else {
              <button class="boton vino" type="button" (click)="s.cambiar(p.folio, 'Entregado')">Marcar entregado</button>
            }
            <button class="enlace" type="button" (click)="s.cambiar(p.folio, 'Cancelado')">Cancelar pedido</button>
          </div>
        </li>
      } @empty { <li>No hay pedidos pendientes. Cuando un cliente confirme uno, aparecerá aquí.</li> }
    </ul>
    @if (cerrados().length) {
      <h2 class="otro">Terminados</h2>
      <ul>
        @for (p of cerrados(); track p.folio) {
          <li class="corto"><span>{{ p.folio }}, {{ p.nombre }}</span><span>{{ p.estado }}</span><b>{{ p.total | currency: 'MXN' : '$' : '1.0-2' }}</b></li>
        }
      </ul>
    }
  `,
  styles: `
    h2 { font-size: 30px; }
    .otro { margin-top: 48px; font-size: 24px; }
    ul { list-style: none; margin: 16px 0 0; padding: 0; border-top: 3px solid var(--vino); }
    li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px 32px; padding-block: 20px; border-bottom: 1px solid var(--linea); }
    li p { margin-top: 4px; overflow-wrap: anywhere; }
    .datos { flex: 1 1 280px; }
    .lado { display: grid; gap: 8px; align-content: start; flex: 0 1 220px; }
    .lado strong { font: 800 28px var(--titulos); color: var(--vino); }
    .corto { display: grid; grid-template-columns: minmax(0, 1fr) 96px 80px; padding-block: 12px; }
    .corto b { text-align: right; }
  `,
})
export class PanelPedidos {
  protected readonly s = inject(PedidosRecibidosService);
  protected readonly pendientes = computed(() => this.s.pedidos().filter((p) => p.estado === 'Nuevo' || p.estado === 'Listo'));
  protected readonly cerrados = computed(() => this.s.pedidos().filter((p) => p.estado === 'Entregado' || p.estado === 'Cancelado'));
}
