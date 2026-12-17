/** Información general del negocio. Cambia aquí los datos y se actualiza todo el sitio. */
export interface Negocio {
  nombre: string;
  correo: string;
  /** 10 dígitos. Si se deja vacío, el sitio no muestra el botón de llamada. */
  telefono: string;
  /** Con lada de país, por ejemplo 521234567890. Vacío = no se muestra. */
  whatsapp: string;
  instagram: string;
  facebook: string;
  calle: string;
  ciudad: string;
  /** Identificador de la ficha en Google Maps: abre el negocio, no solo la calle. */
  fichaGoogle: string;
}

export const NEGOCIO: Negocio = {
  nombre: 'El Achiote',
  correo: 'elachiotetlx@gmail.com',
  telefono: '5536045912',
  whatsapp: '',
  instagram: '',
  facebook: '',
  calle: 'Calle Alonso de Escalona 14',
  ciudad: 'Tlaxcala de Xicohténcatl, Tlaxcala, 90000',
  fichaGoogle: 'ChIJLUN9ETbZz4URyJUGW4gfWFM',
};

/** 5536045912 -> 55 3604 5912 */
export const telefonoLegible = (t: string): string => t.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');

export interface Dia {
  nombre: string;
  /** Minutos desde la medianoche; null = cerrado. */
  abre: number | null;
  cierra: number | null;
}

const abierto = (nombre: string): Dia => ({ nombre, abre: 10 * 60, cierra: 17 * 60 });
const cerrado = (nombre: string): Dia => ({ nombre, abre: null, cierra: null });

/** El índice coincide con Date.getDay(): 0 = domingo. */
export const SEMANA: readonly Dia[] = [
  cerrado('Domingo'), cerrado('Lunes'), abierto('Martes'), abierto('Miércoles'),
  abierto('Jueves'), abierto('Viernes'), abierto('Sábado'),
];
