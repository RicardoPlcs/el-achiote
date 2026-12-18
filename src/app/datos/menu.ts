export type Categoria = 'Antojitos' | 'Por peso' | 'Acompañamientos' | 'Bebidas';

export interface Platillo {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: Categoria;
  imagen: string;
  agotado?: boolean;
}

export const CATEGORIAS: readonly Categoria[] = ['Antojitos', 'Por peso', 'Acompañamientos', 'Bebidas'];

/** DATOS DE EJEMPLO: los precios y descripciones son inventados; sustitúyelos por los reales del negocio. */
export const PRECIOS_DE_EJEMPLO = true;

export const MENU: readonly Platillo[] = [
  { id: 'taco', nombre: 'Taco de cochinita', descripcion: 'Tortilla de maíz, cochinita al horno y cebolla morada.', precio: 25, categoria: 'Antojitos', imagen: 'taco' },
  { id: 'orden', nombre: 'Orden de tres tacos', descripcion: 'Tres tacos servidos con cebolla encurtida y salsa aparte.', precio: 70, categoria: 'Antojitos', imagen: 'orden' },
  { id: 'torta', nombre: 'Torta de cochinita', descripcion: 'Pan tostado, frijoles refritos, cochinita y cebolla morada.', precio: 60, categoria: 'Antojitos', imagen: 'torta' },
  { id: 'panuchos', nombre: 'Panuchos, dos piezas', descripcion: 'Tortilla rellena de frijol negro con cochinita encima.', precio: 65, categoria: 'Antojitos', imagen: 'panucho' },
  { id: 'tostada', nombre: 'Tostada de cochinita', descripcion: 'Tostada de maíz con frijoles, cochinita y cebolla morada.', precio: 35, categoria: 'Antojitos', imagen: 'tostada' },
  { id: 'tamal', nombre: 'Tamal de cochinita', descripcion: 'Masa de maíz rellena de cochinita, en hoja de plátano.', precio: 35, categoria: 'Antojitos', imagen: 'tamal' },
  { id: 'burrito', nombre: 'Burrito de cochinita', descripcion: 'Tortilla de harina grande, rellena de cochinita.', precio: 70, categoria: 'Antojitos', imagen: 'burrito' },
  { id: 'cuarto', nombre: 'Cuarto de kilo', descripcion: '250 g de cochinita con su jugo. Para una o dos personas.', precio: 110, categoria: 'Por peso', imagen: 'kilo' },
  { id: 'medio', nombre: 'Medio kilo', descripcion: '500 g de cochinita con su jugo. Para tres personas.', precio: 210, categoria: 'Por peso', imagen: 'kilo' },
  { id: 'kilo', nombre: 'Kilo de cochinita', descripcion: '1 kg de cochinita con su jugo. Para seis personas.', precio: 400, categoria: 'Por peso', imagen: 'kilo' },
  { id: 'cebolla', nombre: 'Cebolla morada encurtida', descripcion: 'Recipiente de 250 ml.', precio: 30, categoria: 'Acompañamientos', imagen: 'cebolla' },
  { id: 'salsa', nombre: 'Salsa de habanero', descripcion: 'Recipiente de 120 ml. Muy picante.', precio: 25, categoria: 'Acompañamientos', imagen: 'salsa' },
  { id: 'jamaica', nombre: 'Agua de jamaica', descripcion: 'Vaso de medio litro.', precio: 25, categoria: 'Bebidas', imagen: 'jamaica' },
  { id: 'horchata', nombre: 'Agua de horchata', descripcion: 'Vaso de medio litro, con canela.', precio: 25, categoria: 'Bebidas', imagen: 'horchata' },
];
