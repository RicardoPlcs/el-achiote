import { Injectable, Injector, afterNextRender, inject, signal } from '@angular/core';

export type Vista = 'sitio' | 'mis-puntos' | 'panel';

/** Decide qué pantalla mostrar según la dirección: #mis-puntos, #panel o una sección del sitio. */
@Injectable({ providedIn: 'root' })
export class VistaService {
  private readonly inyector = inject(Injector);
  readonly actual = signal<Vista>('sitio');

  constructor() {
    addEventListener('hashchange', () => this.leer());
    if (location.hash) this.leer();
  }

  private leer(): void {
    const destino = location.hash.slice(1);
    const vista: Vista = destino === 'mis-puntos' || destino === 'panel' ? destino : 'sitio';
    if (vista === this.actual()) return;
    this.actual.set(vista);
    afterNextRender(() => {
      const seccion = vista === 'sitio' ? document.getElementById(destino) : null;
      if (seccion) seccion.scrollIntoView({ behavior: 'instant' });
      else scrollTo({ top: 0, behavior: 'instant' });
    }, { injector: this.inyector });
  }
}
