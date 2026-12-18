import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Almacen, Tarea } from '../servicios/almacen';
import { ClubService } from '../servicios/club.service';

@Component({
  selector: 'app-panel-clientes',
  imports: [CurrencyPipe],
  template: `
    <h2>Clientes con tarjeta</h2>
    <div class="campo buscar"><label for="k-buscar">Buscar por nombre, teléfono o código</label><input id="k-buscar" type="search" [value]="texto()" (input)="texto.set($any($event.target).value)"></div>
    <ul>
      @for (c of lista(); track c.codigo) {
        <li>
          <span class="quien"><b>{{ c.nombre }}</b><small>{{ c.codigo }}{{ c.telefono ? ', tel. ' + c.telefono : '' }}</small></span>
          <span>{{ c.compras }} {{ c.compras === 1 ? 'compra' : 'compras' }}<small>{{ c.gastado | currency: 'MXN' : '$' : '1.0-2' }}</small></span>
          <strong>{{ c.saldo }} pts</strong>
        </li>
      } @empty { <li>{{ texto() ? 'Nadie coincide con la búsqueda.' : 'Aún no hay tarjetas. Se crean en “Mis puntos”.' }}</li> }
    </ul>
    <h3>Datos de prueba</h3>
    @if (confirmar()) {
      <p>Se borran las tarjetas, los puntos y los pedidos de este navegador. No se puede deshacer.</p>
      @if (tarea.error()) { <p class="error" role="alert">{{ tarea.error() }}</p> }
      <div class="acciones">
        <button class="boton vino" type="button" (click)="borrar()">Borrar todo</button>
        <button class="boton linea" type="button" (click)="confirmar.set(false)">Conservar</button>
      </div>
    } @else { <button class="enlace" type="button" (click)="confirmar.set(true)">Borrar tarjetas, puntos y pedidos</button> }
  `,
  styles: `
    h2 { font-size: 30px; }
    h3 { margin-top: 40px; }
    .buscar { max-width: 420px; margin-top: 16px; }
    ul { list-style: none; margin: 20px 0 0; padding: 0; border-top: 3px solid var(--vino); }
    li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 24px; padding-block: 14px; border-bottom: 1px solid var(--linea); }
    .quien { flex: 1 1 240px; }
    strong { margin-left: auto; font: 800 20px var(--titulos); color: var(--vino); }
    small { display: block; font-size: 15px; color: var(--texto); }
    .acciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
  `,
})
export class PanelClientes {
  private readonly club = inject(ClubService);
  private readonly almacen = inject(Almacen);
  protected readonly tarea = new Tarea();
  protected readonly texto = signal('');
  protected readonly confirmar = signal(false);
  protected readonly lista = computed(() => {
    const t = this.texto().trim().toLowerCase();
    return this.almacen.clientes()
      .filter((c) => `${c.nombre} ${c.telefono} ${c.codigo}`.toLowerCase().includes(t))
      .map((c) => {
        const compras = this.club.historial(c.codigo).filter((m) => m.monto > 0);
        return { ...c, saldo: this.club.saldo(c.codigo), compras: compras.length, gastado: compras.reduce((s, m) => s + m.monto, 0) };
      });
  });

  protected async borrar(): Promise<void> {
    if (await this.tarea.hacer(() => this.almacen.borrarTodo())) this.confirmar.set(false);
  }
}
