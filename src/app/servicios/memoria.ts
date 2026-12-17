import { WritableSignal, effect, signal } from '@angular/core';

/**
 * Señal que se guarda sola en el navegador y se actualiza si otra pestaña la cambia.
 * Se usa dentro de un servicio. Con base de datos, los servicios llamarían a la API en su lugar.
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

export async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
