import { ImagePlus, Loader2, Upload } from "lucide-react";
import type { RefObject } from "react";

import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/admin/field";

// Datos necesarios para subir una imagen
interface ImageUploadControlsProps {
  inputRef: RefObject<HTMLInputElement | null>;
  archivos: File[];
  subiendo: boolean;
  onSeleccionar: (archivos: File[]) => void;
  onSubir: () => void;
}

// Subida de imagenes
export function ImageUploadControls({
  inputRef,
  archivos,
  subiendo,
  onSeleccionar,
  onSubir,
}: ImageUploadControlsProps) {
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">Imágenes</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Formatos JPG, PNG o WEBP. Máximo 5 MB por archivo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Seleccion de multiples archivos que filtra por los formatos aceptados */}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(event) =>
              onSeleccionar(Array.from(event.target.files ?? []))
            }
          />
          {/* Boton para elegir archivos */}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={secondaryButtonClass}
          >
            <ImagePlus className="h-4 w-4" />
            Elegir archivos
          </button>
          {/* Subir los archivos seleccionados previamente */}
          <button
            type="button"
            onClick={onSubir}
            disabled={archivos.length === 0 || subiendo}
            className={primaryButtonClass}
          >
            {/* Renderizar icono segun estado de carga */}
            {subiendo ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Subir {archivos.length > 0 ? `(${archivos.length})` : ""}
          </button>
        </div>
      </div>

      {/* Mostrar nombre de los archivos que se van a subir*/}
      {archivos.length > 0 && (
        <p className="mt-3 text-xs text-neutral-500">
          {archivos.map((archivo) => archivo.name).join(", ")}
        </p>
      )}
    </>
  );
}
