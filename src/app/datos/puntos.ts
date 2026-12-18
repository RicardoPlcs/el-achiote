export interface Recompensa {
  id: string;
  nombre: string;
  puntos: number;
}

/** REGLAS DE EJEMPLO: el negocio decide cuánto vale cada punto y qué regala. */
export const PESOS_POR_PUNTO = 10;

export const puntosPor = (monto: number): number => Math.floor(monto / PESOS_POR_PUNTO);

export const RECOMPENSAS: readonly Recompensa[] = [
  { id: 'taco', nombre: 'Un taco de cochinita', puntos: 100 },
  { id: 'torta', nombre: 'Una torta de cochinita', puntos: 240 },
  { id: 'cuarto', nombre: 'Un cuarto de kilo', puntos: 440 },
];

/** Cada cuántos segundos cambia el QR del cliente. */
export const SEGUNDOS_POR_QR = 30;

/** Máximo de compras con puntos por tarjeta en un mismo día. */
export const COMPRAS_POR_DIA = 3;
