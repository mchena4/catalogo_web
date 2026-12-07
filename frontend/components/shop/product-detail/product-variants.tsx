import type { Color, Talle } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductVariantsProps {
  talles: Talle[];
  colores: Color[];
  talle: string | null;
  color: string | null;
  onTalleChange: (talle: string) => void;
  onColorChange: (color: string) => void;
}

// Función que muestra las opciones de variantes del producto
export function ProductVariants({
  talles,
  colores,
  talle,
  color,
  onTalleChange,
  onColorChange,
}: ProductVariantsProps) {
  return (
    <>
      {/* Sección de variantes */}
      {talles.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-neutral-900">Talle</p>
          <div className="flex flex-wrap gap-2">
            {/* Opciones de talle */}
            {talles.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                // Selecciona el talle al hacer clic
                onClick={() => onTalleChange(opcion.nombre)}
                className={cn(
                  "min-w-12 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  talle === opcion.nombre
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900",
                )}
              >
                {opcion.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sección de colores */}
      {colores.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-neutral-900">Color</p>
          {/* Opciones de color */}
          <div className="flex flex-wrap gap-2">
            {colores.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                // Selecciona el color al hacer clic
                onClick={() => onColorChange(opcion.nombre)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  color === opcion.nombre
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900",
                )}
              >
                {opcion.nombre}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
