export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion?: string;
  padre?: Categoria | null;
  orden?: number;
}

export interface Talle {
  id: number;
  nombre: string;
  orden: number;
}

export interface Color {
  id: number;
  nombre: string;
  orden: number;
}

export interface ImagenProducto {
  id: number;
  imagen: string;
  alt: string;
  orden: number;
  es_principal: boolean;
}

export interface VarianteProducto {
  color: Color;
  talles: Talle[];
}

export interface Producto {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  precio: string;
  precio_promocional: string | null;
  precio_efectivo: string;
  en_promocion: boolean;
  categoria: Categoria;
  talles: Talle[];
  colores: Color[];
  variantes?: VarianteProducto[];
  disponible: boolean;
  destacado: boolean;
  imagen_principal: ImagenProducto | null;
  imagenes?: ImagenProducto[];
}

export interface Paginado<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ConfiguracionTienda {
  nombre_tienda: string;
  whatsapp_numero: string;
  whatsapp_mensaje_plantilla: string;
  email: string;
  instagram: string;
  moneda: string;
}
