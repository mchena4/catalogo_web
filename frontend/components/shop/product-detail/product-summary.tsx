import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatPrecio } from "@/lib/format";
import type { Producto } from "@/lib/types";

interface ProductSummaryProps {
  producto: Producto;
  moneda: string;
}

export function ProductSummary({ producto, moneda }: ProductSummaryProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Enlace a la categoría del producto */}
        <Link
          href={`/catalogo?categoria_slug=${producto.categoria.slug}`}
          className="text-xs uppercase tracking-[0.2em] text-neutral-500 hover:text-neutral-900"
        >
          {producto.categoria.nombre}
        </Link>
        {/* Badge de promoción */}
        {producto.en_promocion && <Badge variant="promo">Oferta</Badge>}
        <Badge variant={producto.disponible ? "success" : "danger"}>
          {producto.disponible ? "Disponible" : "Agotado"}
        </Badge>
      </div>

      {/* Nombre del producto */}
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900">
        {producto.nombre}
      </h1>

      {/* Precios del producto */}
      <div className="mt-3 flex items-baseline gap-3">
        <span className="text-2xl font-semibold text-neutral-900">
          {formatPrecio(producto.precio_efectivo, moneda)}
        </span>
        {producto.en_promocion && (
          <span className="text-lg text-neutral-400 line-through">
            {formatPrecio(producto.precio, moneda)}
          </span>
        )}
      </div>

      {/* Descripción del producto */}
      {producto.descripcion && (
        <p className="mt-5 whitespace-pre-line text-neutral-600">
          {producto.descripcion}
        </p>
      )}
    </>
  );
}
