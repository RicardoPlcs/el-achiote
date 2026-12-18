import { WritableSignal, effect, signal } from '@angular/core';

/**
 * Señal que se guarda sola en el navegador y se actualiza si otra pestaña la cambia.
 * Se usa dentro de un servicio.
 */
export function senalGuardada<T>(clave: string, inicial: T): WritableSignal<T> {
  const s = signal<T>(leer(clave, inicial));
  effect(() => guardar(clave, s()));
  addEventListener('storage', (e) => {
    if (e.key === clave || e.key === null) s.set(leer(clave, inicial));
  });
  return s;
}

/** Guardado en el navegador del visitante. Nunca falla: si no hay permiso, simplemente no guarda. */
export function leer<T>(clave: string, inicial: T): T {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? (JSON.parse(texto) as T) : inicial;
  } catch {
    return inicial;
  }
}

export function guardar(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch { /* almacenamiento no disponible */ }
}

/** Copia un texto y deja en la señal `aviso` el resultado durante un momento. */
export class Copiador {
  readonly aviso = signal('');

  async copiar(texto: string, listo: string): Promise<void> {
    this.aviso.set(await navigator.clipboard.writeText(texto).then(() => listo, () => 'No se pudo copiar'));
    setTimeout(() => this.aviso.set(''), 2500);
  }
}
