import type { Color, Talle, VarianteProducto } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductVariantsProps {
  variantes: VarianteProducto[];
  colorId: number | null;
  talleId: number | null;
  onTalleChange: (talle: Talle) => void;
  onColorChange: (color: Color) => void;
}

// Función que muestra las opciones de variantes del producto
export function ProductVariants({
  variantes,
  colorId,
  talleId,
  onTalleChange,
  onColorChange,
}: ProductVariantsProps) {
  const grupoSeleccionado =
    variantes.find((grupo) => grupo.color.id === colorId) ?? variantes[0];

  return (
    <>
      {variantes.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-neutral-900">Color</p>
          <div className="flex flex-wrap gap-2">
            {variantes.map((grupo) => (
              <button
                key={grupo.color.id}
                type="button"
                onClick={() => onColorChange(grupo.color)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  grupoSeleccionado?.color.id === grupo.color.id
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900",
                )}
              >
                {grupo.color.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {grupoSeleccionado && grupoSeleccionado.talles.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-neutral-900">Talle</p>
          <div className="flex flex-wrap gap-2">
            {grupoSeleccionado.talles.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                onClick={() => onTalleChange(opcion)}
                className={cn(
                  "min-w-12 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  talleId === opcion.id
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
