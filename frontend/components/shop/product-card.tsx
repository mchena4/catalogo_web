"use client";

// Iconos e importaciones next
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Componentes
import { Badge } from "@/components/ui/badge";
// Librerias
import { mediaUrl } from "@/lib/api";
import { formatPrecio } from "@/lib/format";
import { useConfiguracion } from "@/lib/queries";
import type { Producto } from "@/lib/types";

export function ProductCard({ producto }: { producto: Producto }) {
  // Datos de configuración de la tienda e imagen del producto
  const { data: configuracion } = useConfiguracion();
  const moneda = configuracion?.moneda ?? "ARS";
  const imagen = producto.imagen_principal
    ? mediaUrl(producto.imagen_principal.imagen)
    : null;

  return (
    // Enlace al detalle del producto
    <Link
      href={`/catalogo/${producto.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
        {/* Mostrar imagen */}
        {imagen ? (
          <Image
            src={imagen}
            alt={producto.imagen_principal?.alt || producto.nombre}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          // Si no hay imagen, mostrar un icono de imagen
          <div className="flex h-full w-full items-center justify-center text-neutral-300">
            <ImageIcon className="h-10 w-10" aria-hidden />
          </div>
        )}
        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {producto.en_promocion && <Badge variant="promo">Oferta</Badge>}
          {!producto.disponible && <Badge variant="danger">Agotado</Badge>}
        </div>
      </div>

      {/* Información del producto */}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-neutral-500">
          {producto.categoria.nombre}
        </p>
        <h3 className="line-clamp-2 font-medium text-neutral-900">
          {producto.nombre}
        </h3>

        {/* Precios */}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-base font-semibold text-neutral-900">
            {formatPrecio(producto.precio_efectivo, moneda)}
          </span>
          {producto.en_promocion && (
            <span className="text-sm text-neutral-400 line-through">
              {formatPrecio(producto.precio, moneda)}
            </span>
          )}
        </div>

        {/* Colores */}
        {producto.colores.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {producto.colores.slice(0, 6).map((color) => (
              <span
                key={color.id}
                title={color.nombre}
                className="h-3 w-3 rounded-full border border-neutral-200 bg-neutral-300"
              />
            ))}
            <span className="text-xs text-neutral-500">
              {producto.colores.map((c) => c.nombre).join(" · ")}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
