import Link from "next/link";

import type { AdminColor, AdminTalle } from "@/lib/admin-types";
import { cn } from "@/lib/utils";
import { labelClass } from "@/components/admin/field";
import type { MatrizVariantes } from "@/components/admin/product-form/variants";

// Datos para crear variantes de colores y talles de un producto
interface ProductVariantsSectionProps {
  colores?: AdminColor[];
  talles?: AdminTalle[];
  variantes: MatrizVariantes;
  incompleto?: boolean;
  errorVariantes: string | null;
  onAlternarColor: (colorId: number) => void;
  onAlternarTalle: (colorId: number, talleId: number) => void;
}

export function ProductVariantsSection({
  colores,
  talles,
  variantes,
  incompleto,
  errorVariantes,
  onAlternarColor,
  onAlternarTalle,
}: ProductVariantsSectionProps) {
  // Obtener colores seleccionados
  const coloresSeleccionados = Object.keys(variantes).map(Number);

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-neutral-900">Variantes</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Seleccioná al menos un color y, por cada color, al menos un talle
        disponible.
      </p>

      {/* Aviso de producto incompleto (sin colores o colores sin talles) */}
      {incompleto && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Este producto no cumple las reglas actuales. Agregá al menos un color
          con un talle disponible para poder guardarlo.
        </p>
      )}

      {/* Comprobar si hay colores creados */}
      {!colores?.length ? (
        <p className="mt-5 text-sm text-neutral-500">
          No hay colores cargados.{" "}
          <Link href="/admin/colores" className="underline">
            Crear colores
          </Link>
        </p>
      ) : (
        // Mostrar colores para seleccionar
        <div className="mt-5">
          <p className={labelClass}>Colores</p>
          <div className="flex flex-wrap gap-2">
            {/* Mapear colores activos */}
            {colores.map((color) => {
              const activo = Boolean(variantes[color.id]);
              return (
                // Boton para seleccionar color
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onAlternarColor(color.id)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition",
                    activo
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {color.nombre}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mostrar colores y talles disponibles por color */}
      {coloresSeleccionados.length > 0 && (
        <div className="mt-5 space-y-4">
          {/* Mapear colores seleccionados */}
          {coloresSeleccionados.map((colorId) => {
            const color = colores?.find((item) => item.id === colorId);
            if (!color) return null;
            // Mostrar talles disponibles por color
            const tieneTalleDisponible = (talles ?? []).some(
              (talle) => variantes[colorId]?.[talle.id],
            );

            return (
              // Nombre del color
              <div
                key={colorId}
                className="rounded-lg border border-neutral-200 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-neutral-900">
                    {color.nombre}
                  </p>
                  {/* Deseleccionar boton */}
                  <button
                    type="button"
                    onClick={() => onAlternarColor(colorId)}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
                  >
                    Quitar
                  </button>
                </div>

                {/* Comprobar si hay talles creados */}
                {!talles?.length ? (
                  <p className="mt-3 text-sm text-neutral-500">
                    No hay talles cargados.{" "}
                    <Link href="/admin/talles" className="underline">
                      Crear talles
                    </Link>
                  </p>
                ) : (
                  <>
                    {/* Mostrar talles por color */}
                    <p className="mt-3 text-xs uppercase tracking-wide text-neutral-500">
                      Talles disponibles
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {/* Mapear talles */}
                      {talles.map((talle) => {
                        const activo = Boolean(variantes[colorId]?.[talle.id]);
                        return (
                          // Mostrar talle
                          <button
                            key={talle.id}
                            type="button"
                            // Seleccionar talle
                            onClick={() => onAlternarTalle(colorId, talle.id)}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 text-sm font-medium transition",
                              activo
                                ? "border-neutral-900 bg-neutral-900 text-white"
                                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                            )}
                          >
                            {talle.nombre}
                          </button>
                        );
                      })}
                    </div>
                    {/* Verificar si algun color no tiene talles seleccionados */}
                    {!tieneTalleDisponible && (
                      <p className="mt-2 text-sm text-red-600">
                        Marcá al menos un talle disponible.
                      </p>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Validar al menos un color seleccionado */}
      {!coloresSeleccionados.length && colores?.length ? (
        <p className="mt-4 text-sm text-neutral-500">
          Seleccioná al menos un color para continuar.
        </p>
      ) : null}

      {/* Validar talles no seleccionados */}
      {!talles?.length && colores?.length ? (
        <p className="mt-4 text-sm text-neutral-500">
          Para guardar el producto también necesitás al menos un talle cargado.
        </p>
      ) : null}

      {/* Mostrar errores de variantes de color y talle */}
      {errorVariantes && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorVariantes}
        </p>
      )}
    </section>
  );
}
