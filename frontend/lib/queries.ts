"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type {
  Categoria,
  Color,
  ConfiguracionTienda,
  Paginado,
  Producto,
  Talle,
} from "@/lib/types";

// Interface para los parámetros de la consulta de productos
export interface ProductosParams {
  page?: number;
  page_size?: number;
  search?: string;
  categoria?: number | string;
  categoria_slug?: string;
  color?: number | string;
  talle?: number | string;
  disponible?: boolean | string;
  destacado?: boolean | string;
  precio_min?: number | string;
  precio_max?: number | string;
  ordering?: string;
}

// Limpar parametros de la consulta eliminando aquellos que son undefined o vacíos
function limpiarParams(params: ProductosParams) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

// Obtener productos con los parámetros especificados
async function fetchProductos(params: ProductosParams) {
  const { data } = await api.get<Paginado<Producto>>("/productos/", {
    params: limpiarParams(params),
  });
  return data;
}
// Obtener producto por slug
async function fetchProducto(slug: string) {
  const { data } = await api.get<Producto>(`/productos/${slug}/`);
  return data;
}

// Obtener categorias
async function fetchCategorias() {
  const { data } = await api.get<Categoria[]>("/categorias/");
  return data;
}

// Obtener talles
async function fetchTalles() {
  const { data } = await api.get<Talle[]>("/talles/");
  return data;
}

// Obtener colores
async function fetchColores() {
  const { data } = await api.get<Color[]>("/colores/");
  return data;
}

// Obtener configuracion de la tienda
async function fetchConfiguracion() {
  const { data } = await api.get<ConfiguracionTienda>("/configuracion/");
  return data;
}

// Hooks para consultas de productos, categorias, talles, colores y configuracion
export function useProductos(params: ProductosParams = {}) {
  return useQuery({
    queryKey: ["productos", params],
    queryFn: () => fetchProductos(params),
    placeholderData: keepPreviousData,
  });
}

export function useProducto(slug: string) {
  return useQuery({
    queryKey: ["producto", slug],
    queryFn: () => fetchProducto(slug),
    enabled: Boolean(slug),
  });
}

export function useCategorias() {
  return useQuery({
    queryKey: ["categorias"],
    queryFn: fetchCategorias,
  });
}

export function useTalles() {
  return useQuery({
    queryKey: ["talles"],
    queryFn: fetchTalles,
  });
}

export function useColores() {
  return useQuery({
    queryKey: ["colores"],
    queryFn: fetchColores,
  });
}

export function useConfiguracion() {
  return useQuery({
    queryKey: ["configuracion"],
    queryFn: fetchConfiguracion,
    staleTime: 5 * 60 * 1000,
  });
}
