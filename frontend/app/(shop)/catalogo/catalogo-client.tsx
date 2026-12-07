"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CatalogFilters } from "@/components/shop/catalog/catalog-filters";
import { CatalogResults } from "@/components/shop/catalog/catalog-results";
import { useDebounce } from "@/hooks/use-debounce";
// Interfaces, constantes y types
import {
  CATALOGO_PAGE_SIZE,
  FILTROS_VACIOS,
  hayFiltrosActivos,
  type CatalogoInitial,
  type Filtros,
} from "@/lib/catalog";
// Hooks para obtener datos de la API
import {
  useCategorias,
  useColores,
  useProductos,
  useTalles,
} from "@/lib/queries";

export function CatalogoClient({ initial }: { initial: CatalogoInitial }) {
  const router = useRouter();
  // Filtros y estado de la página
  const [filtros, setFiltros] = useState<Filtros>({
    search: initial.search,
    categoria: initial.categoria,
    talle: initial.talle,
    color: initial.color,
    disponible: initial.disponible,
    ordering: initial.ordering,
  });
  // Estados locales para la página y el input de búsqueda
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const debouncedSearch = useDebounce(searchInput);

  // Obtener datos de categorías, talles y colores desde la API
  const { data: categorias } = useCategorias();
  const { data: talles } = useTalles();
  const { data: colores } = useColores();

  // Obtener productos según los filtros y la página actual
  const { data, isLoading, isError, isFetching } = useProductos({
    page,
    page_size: CATALOGO_PAGE_SIZE,
    search: filtros.search || undefined,
    categoria_slug: filtros.categoria || undefined,
    talle: filtros.talle || undefined,
    color: filtros.color || undefined,
    disponible: filtros.disponible ? true : undefined,
    ordering: filtros.ordering || undefined,
  });

  // Construir la query string y actualizar la URL según los filtros y la página
  function buildQuery(next: Filtros, nextPage: number) {
    const params = new URLSearchParams();
    if (next.search) params.set("search", next.search);
    if (next.categoria) params.set("categoria_slug", next.categoria);
    if (next.talle) params.set("talle", next.talle);
    if (next.color) params.set("color", next.color);
    if (next.disponible) params.set("disponible", "true");
    if (next.ordering) params.set("ordering", next.ordering);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    router.replace(`/catalogo${query ? `?${query}` : ""}`, { scroll: false });
  }

  // Actualizar los filtros y la página cuando el input de búsqueda cambia (con debounce)
  useEffect(() => {
    if (debouncedSearch === filtros.search) return;
    const next = { ...filtros, search: debouncedSearch };
    setFiltros(next);
    setPage(1);
    buildQuery(next, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Aplicar filtros y actualizar la URL
  function aplicar(patch: Partial<Filtros>) {
    const next = { ...filtros, ...patch };
    setFiltros(next);
    setPage(1);
    buildQuery(next, 1);
  }

  // Limpiar filtros y restablecer la URL
  function limpiar() {
    setFiltros(FILTROS_VACIOS);
    setSearchInput("");
    setPage(1);
    router.replace("/catalogo", { scroll: false });
  }

  // Cambiar la página y actualizar la URL
  function cambiarPagina(nueva: number) {
    setPage(nueva);
    buildQuery(filtros, nueva);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Calcular el total de páginas según la cantidad de productos obtenidos
  const totalPaginas = data
    ? Math.max(1, Math.ceil(data.count / CATALOGO_PAGE_SIZE))
    : 1;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
          Catálogo
        </h1>
        <p className="mt-2 text-neutral-500">
          Filtrá por categoría, talle o color y encontrá tu próxima prenda.
        </p>
      </div>

      {/* Filtros */}
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <CatalogFilters
          filtros={filtros}
          searchInput={searchInput}
          categorias={categorias}
          talles={talles}
          colores={colores}
          hayFiltros={hayFiltrosActivos(filtros)}
          onSearchChange={setSearchInput}
          onAplicar={aplicar}
          onLimpiar={limpiar}
        />
        {/* Resultados del catálogo */}
        <CatalogResults
          data={data}
          isLoading={isLoading}
          isError={isError}
          isFetching={isFetching}
          page={page}
          totalPaginas={totalPaginas}
          onCambiarPagina={cambiarPagina}
        />
      </div>
    </div>
  );
}
