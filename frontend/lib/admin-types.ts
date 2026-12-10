export interface AdminCategoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  padre: number | null;
  activa: boolean;
  orden: number;
  creada_en: string;
  actualizada_en: string;
}

export interface AdminTalle {
  id: number;
  nombre: string;
  orden: number;
  activo: boolean;
}

export interface AdminColor {
  id: number;
  nombre: string;
  orden: number;
  activo: boolean;
}

export interface AdminImagen {
  id: number;
  ropa?: number;
  imagen: string;
  alt: string;
  orden: number;
  es_principal: boolean;
}

export interface AdminVarianteTalle {
  talle: number;
  disponible: boolean;
}

export interface AdminVarianteColor {
  color: number;
  talles: AdminVarianteTalle[];
}

export interface AdminProducto {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  precio: string;
  precio_promocional: string | null;
  precio_efectivo: string;
  en_promocion: boolean;
  categoria: number;
  variantes: AdminVarianteColor[];
  incompleto: boolean;
  disponible: boolean;
  destacado: boolean;
  orden: number;
  imagenes: AdminImagen[];
  imagen_principal: AdminImagen | null;
  creada_en: string;
  actualizada_en: string;
}

export interface AdminConfiguracion {
  nombre_tienda: string;
  whatsapp_numero: string;
  whatsapp_mensaje_plantilla: string;
  email: string;
  instagram: string;
  moneda: string;
  actualizada_en: string;
}

export interface ProductoPayload {
  nombre: string;
  descripcion: string;
  precio: string;
  precio_promocional: string | null;
  categoria: number;
  variantes: AdminVarianteColor[];
  disponible: boolean;
  destacado: boolean;
  orden: number;
}

export interface CategoriaPayload {
  nombre: string;
  descripcion: string;
  padre: number | null;
  activa: boolean;
  orden: number;
}

export interface EntidadSimplePayload {
  nombre: string;
  orden: number;
  activo: boolean;
}
