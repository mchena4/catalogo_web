"use client";

import { X } from "lucide-react";
import { useState, type SubmitEvent } from "react";

import { mensajeError } from "@/lib/admin-api";
import type { AdminCategoria, CategoriaPayload } from "@/lib/admin-types";
import {
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/admin/field";

// Datos de una categoria
interface FormCategoria {
  nombre: string;
  descripcion: string;
  padre: string;
  activa: boolean;
  orden: string;
}

// Datos y metodos que recibe el form de categoria
interface CategoryFormProps {
  categoria: AdminCategoria | null;
  categorias: AdminCategoria[];
  onSave: (payload: CategoriaPayload, id?: number) => Promise<unknown>;
  onSaved: () => void;
  onCancel: () => void;
}

// Valores vacios en caso de no haber categoria
function valoresIniciales(categoria: AdminCategoria | null): FormCategoria {
  if (!categoria) {
    return {
      nombre: "",
      descripcion: "",
      padre: "",
      activa: true,
      orden: "0",
    };
  }

  return {
    nombre: categoria.nombre,
    descripcion: categoria.descripcion,
    padre: categoria.padre ? String(categoria.padre) : "",
    activa: categoria.activa,
    orden: String(categoria.orden),
  };
}

// Formulario de categoria
export function CategoryForm({
  categoria,
  categorias,
  onSave,
  onSaved,
  onCancel,
}: CategoryFormProps) {
  // Estados del form
  const [form, setForm] = useState<FormCategoria>(() =>
    valoresIniciales(categoria),
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guardar = async (event: SubmitEvent) => {
    event.preventDefault();
    // Verificar nombre de la categoria
    if (!form.nombre.trim()) {
      setError("Ingresá un nombre.");
      return;
    }

    setGuardando(true);
    setError(null);
    // Datos para crear/editar categoria
    const payload: CategoriaPayload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      padre: form.padre ? Number(form.padre) : null,
      activa: form.activa,
      orden: Number(form.orden) || 0,
    };

    try {
      // Guardar categoria
      await onSave(payload, categoria?.id);
      onSaved();
    } catch (err) {
      // Guardar error normalizado
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    // Formulario de cargar/edicion de categoria
    <form
      onSubmit={guardar}
      className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-neutral-900">
          {categoria ? "Editar categoría" : "Nueva categoría"}
        </h2>
        {/* Cancelar y cerrar form */}
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          aria-label="Cerrar formulario"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mostrar error al crear/editar */}
      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Nombre */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor="nombre">
          <input
            id="nombre"
            value={form.nombre}
            onChange={(event) =>
              setForm({ ...form, nombre: event.target.value })
            }
            className={inputClass}
            placeholder="Ej.: Remeras"
          />
        </Field>
        {/* Categoria padre */}
        <Field
          label="Categoría padre"
          htmlFor="padre"
          hint="Opcional, para subcategorías."
        >
          <select
            id="padre"
            value={form.padre}
            onChange={(event) =>
              setForm({ ...form, padre: event.target.value })
            }
            className={inputClass}
          >
            {/* Seleccionar categoria padre */}
            <option value="">Sin categoría padre</option>
            {categorias
              .filter((item) => item.id !== categoria?.id)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
          </select>
        </Field>
      </div>

      {/* Descripcion */}
      <Field label="Descripción" htmlFor="descripcion" className="mt-4">
        <textarea
          id="descripcion"
          value={form.descripcion}
          onChange={(event) =>
            setForm({ ...form, descripcion: event.target.value })
          }
          className={textareaClass}
          placeholder="Texto breve que acompaña a la categoría."
        />
      </Field>

      {/* Orden de aparicion */}
      <div className="mt-4 grid gap-4 sm:grid-cols-[120px_1fr]">
        <Field label="Orden" htmlFor="orden">
          <input
            id="orden"
            type="number"
            min={0}
            value={form.orden}
            onChange={(event) =>
              setForm({ ...form, orden: event.target.value })
            }
            className={inputClass}
          />
        </Field>
        {/* Activa o inactiva */}
        <label className="flex items-end gap-2 pb-2 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={form.activa}
            onChange={(event) =>
              setForm({ ...form, activa: event.target.checked })
            }
            className="h-4 w-4 rounded border-neutral-300"
          />
          Categoría activa
        </label>
      </div>

      {/* Boton de guardado */}
      <div className="mt-5 flex gap-2">
        <button
          type="submit"
          disabled={guardando}
          className={primaryButtonClass}
        >
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        {/* Boton de cancelar */}
        <button
          type="button"
          onClick={onCancel}
          className={secondaryButtonClass}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
