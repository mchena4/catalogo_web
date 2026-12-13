import { ArrowDown, ArrowUp, Star, Trash2 } from "lucide-react";
import Image from "next/image";

import type { AdminImagen } from "@/lib/admin-types";
import { mediaUrl } from "@/lib/api";

// Datos para mostrar imagen
interface ImageCardProps {
  imagen: AdminImagen;
  index: number;
  total: number;
  reordenando: boolean;
  marcandoPrincipal: boolean;
  eliminando: boolean;
  onMover: (index: number, direccion: -1 | 1) => void;
  onPrincipal: (id: number) => void;
  onEliminar: (id: number) => void;
}

// Card para mostrar imagen
export function ImageCard({
  imagen,
  index,
  total,
  reordenando,
  marcandoPrincipal,
  eliminando,
  onMover,
  onPrincipal,
  onEliminar,
}: ImageCardProps) {
  const url = mediaUrl(imagen.imagen);

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200">
      {/* Imagen del producto */}
      <div className="relative aspect-square bg-neutral-100">
        {url && (
          <Image
            src={url}
            alt={imagen.alt || "Imagen del producto"}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover"
          />
        )}
        {/* Indicar si la imagen es la principal */}
        {imagen.es_principal && (
          <span className="absolute left-2 top-2 rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold text-white">
            Principal
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-1 border-t border-neutral-100 p-2">
        <div className="flex gap-1">
          {/* Boton para mover imagen hacia la izquierda (-1 en orden) */}
          <button
            type="button"
            onClick={() => onMover(index, -1)}
            disabled={index === 0 || reordenando}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
            aria-label="Mover imagen arriba"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          {/* Boton para mover imagen hacia la derecha (+1 en orden) */}
          <button
            type="button"
            onClick={() => onMover(index, 1)}
            disabled={index === total - 1 || reordenando}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
            aria-label="Mover imagen abajo"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
        {/* Marcar imagen como principal */}
        <div className="flex gap-1">
          {!imagen.es_principal && (
            <button
              type="button"
              onClick={() => onPrincipal(imagen.id)}
              disabled={marcandoPrincipal}
              className="rounded-md p-1.5 text-neutral-500 hover:bg-amber-50 hover:text-amber-600"
              aria-label="Marcar como principal"
            >
              <Star className="h-4 w-4" />
            </button>
          )}
          {/* Eliminar imagen */}
          <button
            type="button"
            onClick={() => onEliminar(imagen.id)}
            disabled={eliminando}
            className="rounded-md p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
            aria-label="Eliminar imagen"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
