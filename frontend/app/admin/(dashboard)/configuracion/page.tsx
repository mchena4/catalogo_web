"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { mensajeError } from "@/lib/admin-api";
import {
  useActualizarConfiguracion,
  useAdminConfiguracion,
} from "@/lib/admin-queries/configuracion";
import {
  configuracionSchema,
  type ConfiguracionValues,
} from "@/lib/admin-schemas";
import {
  Field,
  inputClass,
  primaryButtonClass,
  textareaClass,
} from "@/components/admin/field";
import { PageHeader } from "@/components/admin/page-header";

const valoresIniciales: ConfiguracionValues = {
  nombre_tienda: "",
  whatsapp_numero: "",
  whatsapp_mensaje_plantilla: "",
  email: "",
  instagram: "",
  moneda: "ARS",
};

export default function AdminConfiguracionPage() {
  // Datos y funciones de configuracion de tienda
  const { data, isLoading } = useAdminConfiguracion();
  const actualizar = useActualizarConfiguracion();
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);

  // Validacion de errores del form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConfiguracionValues>({
    resolver: zodResolver(configuracionSchema),
    defaultValues: valoresIniciales,
  });

  // Volver a cargar datos al resetear el form
  useEffect(() => {
    if (!data) return;
    reset({
      nombre_tienda: data.nombre_tienda,
      whatsapp_numero: data.whatsapp_numero,
      whatsapp_mensaje_plantilla: data.whatsapp_mensaje_plantilla,
      email: data.email,
      instagram: data.instagram,
      moneda: data.moneda,
    });
  }, [data, reset]);

  // Guardado de datos medianto el form
  const onSubmit = async (values: ConfiguracionValues) => {
    setError(null);
    setGuardado(false);
    try {
      await actualizar.mutateAsync(values);
      setGuardado(true);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Estado de carga
  if (isLoading) {
    return <p className="text-sm text-neutral-500">Cargando configuración…</p>;
  }

  // Panel de configuracion
  return (
    <div className="space-y-6">
      {/* Header con informacion */}
      <PageHeader
        title="Configuración"
        description="Datos de contacto y mensaje de WhatsApp de la tienda."
      />

      {/* Form de configuracion */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-6">
          <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-neutral-900">Tienda</h2>
            {/* Nombre de la tienda */}
            <div className="mt-4 space-y-4">
              <Field
                label="Nombre de la tienda"
                htmlFor="nombre_tienda"
                error={errors.nombre_tienda?.message}
              >
                <input
                  id="nombre_tienda"
                  className={inputClass}
                  {...register("nombre_tienda")}
                />
              </Field>
              {/* Email */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Email de contacto"
                  htmlFor="email"
                  error={errors.email?.message}
                >
                  <input
                    id="email"
                    type="email"
                    className={inputClass}
                    placeholder="hola@tienda.com"
                    {...register("email")}
                  />
                </Field>
                {/* Instagram */}
                <Field
                  label="Instagram"
                  htmlFor="instagram"
                  error={errors.instagram?.message}
                  hint="Usuario o URL completa."
                >
                  <input
                    id="instagram"
                    className={inputClass}
                    placeholder="@mitienda"
                    {...register("instagram")}
                  />
                </Field>
              </div>
              {/* Moneda */}
              <Field
                label="Moneda"
                htmlFor="moneda"
                error={errors.moneda?.message}
                hint="Código ISO, por ejemplo ARS."
              >
                <input
                  id="moneda"
                  className={`${inputClass} sm:max-w-40`}
                  placeholder="ARS"
                  {...register("moneda")}
                />
              </Field>
            </div>
          </section>

          {/* Mensaje de Whatsapp */}
          <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-neutral-900">
              WhatsApp
            </h2>
            {/* Numero de whatsapp */}
            <div className="mt-4 space-y-4">
              <Field
                label="Número de WhatsApp"
                htmlFor="whatsapp_numero"
                error={errors.whatsapp_numero?.message}
                hint="Incluí el código de país sin + ni espacios. Ej.: 5491123456789."
              >
                <input
                  id="whatsapp_numero"
                  className={inputClass}
                  placeholder="5491123456789"
                  {...register("whatsapp_numero")}
                />
              </Field>
              {/* Plantilla de mensaje */}
              <Field
                label="Plantilla del mensaje"
                htmlFor="whatsapp_mensaje_plantilla"
                error={errors.whatsapp_mensaje_plantilla?.message}
                hint="Placeholders disponibles: {tienda}, {productos}, {total}."
              >
                <textarea
                  id="whatsapp_mensaje_plantilla"
                  className={`${textareaClass} min-h-40 font-mono text-xs`}
                  {...register("whatsapp_mensaje_plantilla")}
                />
              </Field>
            </div>
          </section>
        </div>
        {/* Guardado de informacion */}
        <aside>
          <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-neutral-900">
              Guardar cambios
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Los cambios se aplican tanto en la tienda como en el mensaje de
              WhatsApp.
            </p>

            {/* Mensaje de error */}
            {error && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            {/* Mensaje de exito */}
            {guardado && (
              <p className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
                Configuración guardada.
              </p>
            )}

            {/* Guardar datos */}
            <button
              type="submit"
              disabled={isSubmitting || actualizar.isPending}
              className={`${primaryButtonClass} mt-5 w-full`}
            >
              <Save className="h-4 w-4" />
              {isSubmitting || actualizar.isPending
                ? "Guardando…"
                : "Guardar configuración"}
            </button>
          </section>
        </aside>
      </form>
    </div>
  );
}
