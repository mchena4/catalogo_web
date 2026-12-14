import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { ProductoAdminValues } from "@/lib/admin-schemas";
import { Field, inputClass, textareaClass } from "@/components/admin/field";

// Errores y validacion de campos
interface ProductInfoSectionProps {
  register: UseFormRegister<ProductoAdminValues>;
  errors: FieldErrors<ProductoAdminValues>;
}

// Funcion que maneja las validaciones de los campos al agregar/editar un producto
export function ProductInfoSection({
  register,
  errors,
}: ProductInfoSectionProps) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-neutral-900">Información</h2>
      <div className="mt-4 space-y-4">
        {/* Nombre del producto */}
        <Field label="Nombre" htmlFor="nombre" error={errors.nombre?.message}>
          <input
            id="nombre"
            className={inputClass}
            placeholder="Ej.: Remera oversize de algodón"
            {...register("nombre")}
          />
        </Field>
        {/* Descripcion del producto */}
        <Field
          label="Descripción"
          htmlFor="descripcion"
          error={errors.descripcion?.message}
        >
          <textarea
            id="descripcion"
            className={textareaClass}
            placeholder="Detalles del producto, composición, cuidados…"
            {...register("descripcion")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Precio del producto */}
          <Field
            label="Precio"
            htmlFor="precio"
            error={errors.precio?.message}
            hint="Precio de lista en pesos."
          >
            <input
              id="precio"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              className={inputClass}
              placeholder="0"
              {...register("precio")}
            />
          </Field>
          {/* Precio de oferta */}
          <Field
            label="Precio promocional"
            htmlFor="precio_promocional"
            error={errors.precio_promocional?.message}
            hint="Opcional. Debe ser menor al precio normal."
          >
            <input
              id="precio_promocional"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              className={inputClass}
              placeholder="Sin promoción"
              {...register("precio_promocional")}
            />
          </Field>
        </div>
      </div>
    </section>
  );
}
