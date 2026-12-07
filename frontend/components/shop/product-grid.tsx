// Iconos
import { PackageSearch } from "lucide-react";
// Componentes
import { ProductCard } from "@/components/shop/product-card";
// Tipos
import type { Producto } from "@/lib/types";

// Skeleton para mostrar mientras se cargan los productos (8 por defecto)
export function ProductGridSkeleton({ cantidad = 8 }: { cantidad?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {/* Mapear la cantidad y crear el skeleton */}
      {Array.from({ length: cantidad }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
        >
          <div className="aspect-[4/5] animate-pulse bg-neutral-100" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-100" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-100" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Crear la grilla de productos
export function ProductGrid({ productos }: { productos: Producto[] }) {
  // Si la cantidad es 0, mostrar mensaje de not found
  if (productos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
        <PackageSearch className="h-10 w-10 text-neutral-400" aria-hidden />
        <p className="font-medium text-neutral-800">No encontramos productos</p>
        <p className="max-w-sm text-sm text-neutral-500">
          Probá cambiando los filtros o la búsqueda.
        </p>
      </div>
    );
  }

  // Mostrar productos en la grilla
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {productos.map((producto) => (
        <ProductCard key={producto.id} producto={producto} />
      ))}
    </div>
  );
}
