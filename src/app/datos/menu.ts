export type Categoria = 'Antojitos' | 'Por peso' | 'Acompañamientos' | 'Bebidas';

export interface Platillo {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: Categoria;
  /** Nombre del archivo en public/img, por ejemplo 'taco.jpg'. */
  foto?: string;
  agotado?: boolean;
}

export const CATEGORIAS: readonly Categoria[] = ['Antojitos', 'Por peso', 'Acompañamientos', 'Bebidas'];

/** DATOS DE EJEMPLO: los precios y descripciones son inventados; sustitúyelos por los reales del negocio. */
export const PRECIOS_DE_EJEMPLO = true;

export const MENU: readonly Platillo[] = [
  { id: 'taco', nombre: 'Taco de cochinita', descripcion: 'Tortilla de maíz, cochinita al horno y cebolla morada.', precio: 25, categoria: 'Antojitos', foto: 'taco.jpg' },
  { id: 'orden', nombre: 'Orden de tres tacos', descripcion: 'Tres tacos servidos con cebolla encurtida y salsa aparte.', precio: 70, categoria: 'Antojitos', foto: 'orden.jpg' },
  { id: 'torta', nombre: 'Torta de cochinita', descripcion: 'Pan tostado, frijoles refritos, cochinita y cebolla morada.', precio: 60, categoria: 'Antojitos', foto: 'torta.jpg' },
  { id: 'panuchos', nombre: 'Panuchos, dos piezas', descripcion: 'Tortilla rellena de frijol negro con cochinita encima.', precio: 65, categoria: 'Antojitos', foto: 'panuchos.jpg' },
  { id: 'tostada', nombre: 'Tostada de cochinita', descripcion: 'Tostada de maíz con frijoles, cochinita y cebolla morada.', precio: 35, categoria: 'Antojitos', foto: 'tostada.jpg' },
  { id: 'tamal', nombre: 'Tamal de cochinita', descripcion: 'Masa de maíz rellena de cochinita, en hoja de plátano.', precio: 35, categoria: 'Antojitos', foto: 'tamal.jpg' },
  { id: 'burrito', nombre: 'Burrito de cochinita', descripcion: 'Tortilla de harina grande, rellena de cochinita.', precio: 70, categoria: 'Antojitos', foto: 'burrito.jpg' },
  { id: 'cuarto', nombre: 'Cuarto de kilo', descripcion: '250 g de cochinita con su jugo. Para una o dos personas.', precio: 110, categoria: 'Por peso', foto: 'cuarto.jpg' },
  { id: 'medio', nombre: 'Medio kilo', descripcion: '500 g de cochinita con su jugo. Para tres personas.', precio: 210, categoria: 'Por peso', foto: 'medio.jpg' },
  { id: 'kilo', nombre: 'Kilo de cochinita', descripcion: '1 kg de cochinita con su jugo. Para seis personas.', precio: 400, categoria: 'Por peso', foto: 'kilo.jpg' },
  { id: 'cebolla', nombre: 'Cebolla morada encurtida', descripcion: 'Recipiente de 250 ml.', precio: 30, categoria: 'Acompañamientos', foto: 'cebolla.jpg' },
  { id: 'salsa', nombre: 'Salsa de habanero', descripcion: 'Recipiente de 120 ml. Muy picante.', precio: 25, categoria: 'Acompañamientos', foto: 'salsa.jpg' },
  { id: 'jamaica', nombre: 'Agua de jamaica', descripcion: 'Vaso de medio litro.', precio: 25, categoria: 'Bebidas', foto: 'jamaica.jpg' },
  { id: 'horchata', nombre: 'Agua de horchata', descripcion: 'Vaso de medio litro, con canela.', precio: 25, categoria: 'Bebidas', foto: 'horchata.jpg' },
];
