"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

import { SelectFiltro } from "@/components/shop/catalog/select-filtro";
import { ORDENAMIENTOS, type Filtros } from "@/lib/catalog";
import type { Categoria, Color, Talle } from "@/lib/types";

interface CatalogFiltersProps {
  filtros: Filtros;
  searchInput: string;
  categorias?: Categoria[];
  talles?: Talle[];
  colores?: Color[];
  hayFiltros: boolean;
  onSearchChange: (value: string) => void;
  onAplicar: (patch: Partial<Filtros>) => void;
  onLimpiar: () => void;
}

export function CatalogFilters({
  filtros,
  searchInput,
  categorias,
  talles,
  colores,
  hayFiltros,
  onSearchChange,
  onAplicar,
  onLimpiar,
}: CatalogFiltersProps) {
  return (
    <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between">
        {/* Filtros */}
        <h2 className="inline-flex items-center gap-2 font-semibold text-neutral-900">
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
        </h2>
        {/* Botón para limpiar filtros */}
        {hayFiltros && (
          <button
            type="button"
            onClick={onLimpiar}
            className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="buscar"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-500"
          >
            Buscar
          </label>
          <div className="relative">
            {/* Barra de búsqueda */}
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="buscar"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Remera, buzo..."
              className="h-10 w-full rounded-lg border border-neutral-300 bg-white pl-9 pr-8 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-900"
            />
            {/* Botón para limpiar búsqueda */}
            {searchInput && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filtro de categoría */}
        <SelectFiltro
          id="categoria"
          label="Categoría"
          value={filtros.categoria}
          onChange={(value) => onAplicar({ categoria: value })}
          options={(categorias ?? []).map((categoria) => ({
            value: categoria.slug,
            label: categoria.nombre,
          }))}
          placeholder="Todas"
        />

        {/* Filtro de talle */}
        <SelectFiltro
          id="talle"
          label="Talle"
          value={filtros.talle}
          onChange={(value) => onAplicar({ talle: value })}
          options={(talles ?? []).map((talle) => ({
            value: String(talle.id),
            label: talle.nombre,
          }))}
          placeholder="Todos"
        />

        {/* Filtro de color */}
        <SelectFiltro
          id="color"
          label="Color"
          value={filtros.color}
          onChange={(value) => onAplicar({ color: value })}
          options={(colores ?? []).map((color) => ({
            value: String(color.id),
            label: color.nombre,
          }))}
          placeholder="Todos"
        />

        {/* Filtro de ordenamiento */}
        <SelectFiltro
          id="ordering"
          label="Ordenar por"
          value={filtros.ordering}
          onChange={(value) => onAplicar({ ordering: value })}
          options={ORDENAMIENTOS}
          placeholder="Relevancia"
          incluirPlaceholder={false}
        />

        {/* Filtro de disponibilidad */}
        <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={filtros.disponible}
            onChange={(event) =>
              onAplicar({ disponible: event.target.checked })
            }
            className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
          />
          Solo disponibles
        </label>
      </div>
    </aside>
  );
}
