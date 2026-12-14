import { Save } from "lucide-react";
import Link from "next/link";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { AdminCategoria } from "@/lib/admin-types";
import type { ProductoAdminValues } from "@/lib/admin-schemas";
import {
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/admin/field";

// Datos necesarios para publicar un producto
interface ProductPublicationPanelProps {
  categorias?: AdminCategoria[];
  register: UseFormRegister<ProductoAdminValues>;
  errors: FieldErrors<ProductoAdminValues>;
  error: string | null;
  guardado: boolean;
  guardando: boolean;
  productoId: number | null;
  slug?: string;
}

export function ProductPublicationPanel({
  categorias,
  register,
  errors,
  error,
  guardado,
  guardando,
  productoId,
  slug,
}: ProductPublicationPanelProps) {
  return (
    <aside className="space-y-6">
      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-neutral-900">
          Publicación
        </h2>
        <div className="mt-4 space-y-4">
          {/* Seleccionar categoria del producto */}
          <Field
            label="Categoría"
            htmlFor="categoria"
            error={errors.categoria?.message}
          >
            <select
              id="categoria"
              className={inputClass}
              {...register("categoria")}
            >
              <option value="">Elegir categoría</option>
              {(categorias ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </Field>

          {/* Orden del producto */}
          <Field
            label="Orden"
            htmlFor="orden"
            error={errors.orden?.message}
            hint="Menor número aparece primero."
          >
            <input
              id="orden"
              type="number"
              min={0}
              className={inputClass}
              {...register("orden", { valueAsNumber: true })}
            />
          </Field>

          {/* Checkbox de disponibilidad del producto */}
          <label className="flex items-start gap-3 rounded-lg border border-neutral-200 p-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-neutral-300"
              {...register("disponible")}
            />
            <span>
              <span className="block font-medium text-neutral-900">
                Disponible
              </span>
              <span className="text-neutral-500">
                Se puede agregar al carrito.
              </span>
            </span>
          </label>

          {/* Checkbox de producto destacado */}
          <label className="flex items-start gap-3 rounded-lg border border-neutral-200 p-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-neutral-300"
              {...register("destacado")}
            />
            <span>
              <span className="block font-medium text-neutral-900">
                Destacado
              </span>
              <span className="text-neutral-500">
                Se muestra en la página de inicio.
              </span>
            </span>
          </label>
        </div>

        {/* Mostrar mensaje de error al guardar*/}
        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {/* Mostrar mensaje de guardado exitoso */}
        {guardado && (
          <p className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            Cambios guardados correctamente.
          </p>
        )}

        {/* Boton para guardar cambios */}
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="submit"
            disabled={guardando}
            className={primaryButtonClass}
          >
            <Save className="h-4 w-4" />
            {guardando ? "Guardando…" : "Guardar producto"}
          </button>
          {/* Cancelar subida del producto y redirigir al panel de productos */}
          <Link href="/admin/productos" className={secondaryButtonClass}>
            Cancelar
          </Link>
        </div>
      </section>

      {/* Mostrar URL del producto si se esta editando */}
      {productoId && slug && (
        <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-sm">
          <p className="font-medium text-neutral-900">URL pública</p>
          <p className="mt-1 break-all text-neutral-500">/catalogo/{slug}</p>
        </section>
      )}
    </aside>
  );
}
