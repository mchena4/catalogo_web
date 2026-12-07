import { CatalogoClient } from "./catalogo-client";
import type { CatalogoInitial } from "@/lib/catalog";

// Función para obtener los parámetros de búsqueda de la URL
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Función para obtener el valor de un parámetro específico de la URL
function valor(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const raw = params[key];
  return Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? "");
}

// Componente principal de la página del catálogo
export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Obtener los parámetros de búsqueda de la URL y construir el estado inicial del catálogo
  const params = await searchParams;
  const page = Number(valor(params, "page"));

  // Estado inicial del catalogo basado en los parámetros de búsqueda
  const initial: CatalogoInitial = {
    search: valor(params, "search"),
    categoria: valor(params, "categoria_slug"),
    talle: valor(params, "talle"),
    color: valor(params, "color"),
    disponible: valor(params, "disponible") === "true",
    ordering: valor(params, "ordering"),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
  // Renderizar el componente CatalogoClient con el estado inicial
  return <CatalogoClient key={JSON.stringify(initial)} initial={initial} />;
}
