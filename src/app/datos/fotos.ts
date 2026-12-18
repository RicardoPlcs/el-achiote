/**
 * FOTOS PROVISIONALES de Wikimedia Commons, no son del negocio. Para cambiarlas, guarda las reales
 * en public/img con el mismo nombre, pon FOTOS_PROVISIONALES en false y vacía CREDITOS.
 * Si un nombre queda vacío, el sitio se acomoda sin esa foto.
 */
export const FOTOS_PROVISIONALES = true;

export const FOTOS = {
  /** Horizontal, de unos 1400 px de ancho: la cochinita servida. */
  portada: 'portada.jpg',
  /** Horizontal: el local por fuera o por dentro. */
  local: '',
};

export interface Credito { titulo: string; autor: string; licencia: string; licenciaUrl: string; url: string; }

/** Las licencias Creative Commons exigen mostrar estos datos mientras se usen las fotos. */
export const CREDITOS: readonly Credito[] = [
  { titulo: 'Cochinita pibil, Mazatlán (portada y taco)', autor: 'El Nuevo Doge', licencia: 'CC0', licenciaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://commons.wikimedia.org/wiki/File:Cochinita_pibil,_Mazatl%C3%A1n,_22_de_marzo_de_2023.jpg' },
  { titulo: 'Tacos y panucho de cochinita pibil', autor: 'Photo.MarioVG', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Tacos_y_panucho_de_cochinita_pibil.jpg' },
  { titulo: 'Torta de cochinita pibil en mercado Santa Ana', autor: '16989146@N06 (Flickr)', licencia: 'CC BY 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Torta_de_cochinita_pibil_en_mercado_Santa_Ana.jpg' },
  { titulo: 'Panucho', autor: 'Canibalazzo', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Panucho3.jpg' },
  { titulo: 'Tostadas mexicanas', autor: 'David Boté Estrada', licencia: 'CC BY-SA 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Tostadas_mexicanas_1245.jpg' },
  { titulo: 'Tamales yucatecos', autor: 'Missvain', licencia: 'CC BY 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Tamales_Yucatecos_from_Mami%27s_Panuchos_-_Feburary_2023_-_Sarah_Stierch_01.jpg' },
  { titulo: 'Chimichanga de cochinita pibil (burrito)', autor: 'robertorodriguex', licencia: 'CC BY-SA 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://commons.wikimedia.org/wiki/File:La_grata_chimichanga_de_cochinita_pibil_@_Los_Cebollines,_SV.jpg' },
  { titulo: 'Cochinita pibil (cuarto de kilo y preparación)', autor: 'Popo le Chien', licencia: 'CC BY-SA 3.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', url: 'https://commons.wikimedia.org/wiki/File:Cochinita_pibil_2.jpg' },
  { titulo: 'Authentic Cochinita Pibil (medio kilo)', autor: 'Jennifer Woodard Maderazo', licencia: 'CC BY 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Authentic_Cochinita_Pibil.jpg' },
  { titulo: 'Cochinita pibil en cazuela (kilo)', autor: 'Charles.Clavadetscher', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Cochinita-Pibil.jpg' },
  { titulo: 'Cebolla morada encurtida', autor: 'Kotivalo', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Pickled_red_onion_in_jar.jpg' },
  { titulo: 'Salsa de habanero', autor: 'German matus', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Salsa_de_habanero.jpg' },
  { titulo: 'Agua de jamaica', autor: 'marycarmenm', licencia: 'CC BY 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Agua_de_jamaica.jpg' },
  { titulo: 'Horchata', autor: 'Photocapy', licencia: 'CC BY-SA 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Horchata_de_chufa_2.jpg' },
  { titulo: 'Puerco pibil, marinado y en hoja de plátano', autor: 'Ryan Snyder', licencia: 'CC BY 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://commons.wikimedia.org/wiki/File:Puerco_Pibil_wrapped_in_Banana_Leaves.jpg' },
];
