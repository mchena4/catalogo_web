"use client";

import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/shop/product-grid";
import { Button } from "@/components/ui/button";
import type { Paginado, Producto } from "@/lib/types";

interface CatalogResultsProps {
  data?: Paginado<Producto>;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  page: number;
  totalPaginas: number;
  onCambiarPagina: (page: number) => void;
}

export function CatalogResults({
  data,
  isLoading,
  isError,
  isFetching,
  page,
  totalPaginas,
  onCambiarPagina,
}: CatalogResultsProps) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        {/* Contador de productos */}
        <p className="text-sm text-neutral-500">
          {data
            ? `${data.count} producto${data.count === 1 ? "" : "s"}`
            : "Cargando..."}
        </p>
        {/* Indicador de actualización */}
        {isFetching && !isLoading && (
          <span className="text-xs text-neutral-400">Actualizando...</span>
        )}
      </div>

      {/* Mensaje de error */}
      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          No pudimos cargar el catálogo. Revisá tu conexión e intentá de nuevo.
        </div>
      )}

      {/* Estado de carga */}
      {isLoading && <ProductGridSkeleton cantidad={8} />}

      {/* Resultados de productos */}
      {!isLoading && !isError && data && (
        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
          <ProductGrid productos={data.results} />
        </div>
      )}

      {/* Paginación */}
      {data && totalPaginas > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {/* Retroceder una pagina */}
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onCambiarPagina(page - 1)}
          >
            Anterior
          </Button>

          {/* Número de página */}
          <span className="px-2 text-sm text-neutral-600">
            Página {page} de {totalPaginas}
          </span>
          {/* Avanzar una pagina */}
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPaginas}
            onClick={() => onCambiarPagina(page + 1)}
          >
            Siguiente
          </Button>
        </div>
      )}
    </section>
  );
}
