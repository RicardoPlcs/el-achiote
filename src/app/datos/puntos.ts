export interface Recompensa {
  id: string;
  nombre: string;
  puntos: number;
}

/** REGLAS DE EJEMPLO: el negocio decide cuánto vale cada punto y qué regala. */
export const PESOS_POR_PUNTO = 10;

export const RECOMPENSAS: readonly Recompensa[] = [
  { id: 'taco', nombre: 'Un taco de cochinita', puntos: 100 },
  { id: 'torta', nombre: 'Una torta de cochinita', puntos: 240 },
  { id: 'cuarto', nombre: 'Un cuarto de kilo', puntos: 440 },
];
