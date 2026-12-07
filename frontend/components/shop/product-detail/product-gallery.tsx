import { ImageIcon } from "lucide-react";
import Image from "next/image";

import { mediaUrl } from "@/lib/api";
import type { ImagenProducto } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  imagenes: ImagenProducto[];
  nombre: string;
  disponible: boolean;
  activa: number;
  onSelect: (index: number) => void;
}

// Funcion que muestra la galeria de imagenes del producto
export function ProductGallery({
  imagenes,
  nombre,
  disponible,
  activa,
  onSelect,
}: ProductGalleryProps) {
  const imagenActual = imagenes[activa];

  return (
    <div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100">
        {/* Mostrar imagen actual */}
        {imagenActual ? (
          <Image
            src={mediaUrl(imagenActual.imagen) ?? ""}
            alt={imagenActual.alt || nombre}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          // Mostrar icono de imagen si no hay imagen disponible
          <div className="flex h-full w-full items-center justify-center text-neutral-300">
            <ImageIcon className="h-16 w-16" aria-hidden />
          </div>
        )}
        {/* Mostrar estado de disponibilidad */}
        {!disponible && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-semibold text-white">
              Agotado
            </span>
          </div>
        )}
      </div>

      {imagenes.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {/* Mostrar miniaturas de las imágenes */}
          {imagenes.map((imagen, index) => (
            <button
              key={imagen.id}
              type="button"
              onClick={() => onSelect(index)}
              className={cn(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-100",
                index === activa ? "border-neutral-900" : "border-transparent",
              )}
              aria-label={`Ver imagen ${index + 1}`}
            >
              <Image
                src={mediaUrl(imagen.imagen) ?? ""}
                alt={imagen.alt || `${nombre} ${index + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
