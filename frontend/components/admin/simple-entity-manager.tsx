"use client";

import { Plus, X } from "lucide-react";
import { useState, type SubmitEvent } from "react";

import { mensajeError } from "@/lib/admin-api";
import type { EntidadSimplePayload } from "@/lib/admin-types";
import {
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/admin/field";
import { PageHeader } from "@/components/admin/page-header";
import {
  SimpleEntityTable,
  type SimpleEntity,
} from "@/components/admin/simple-entity-table";

interface SimpleEntityManagerProps {
  titulo: string;
  descripcion: string;
  singular: string;
  items?: SimpleEntity[];
  isLoading: boolean;
  onSave: (payload: EntidadSimplePayload, id?: number) => Promise<unknown>;
  onDelete: (id: number) => Promise<unknown>;
}

// Funcion que maneja el estado de los forms de agregado o edicion de una entidad
export function SimpleEntityManager({
  titulo,
  descripcion,
  singular,
  items,
  isLoading,
  onSave,
  onDelete,
}: SimpleEntityManagerProps) {
  // Estados del form
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<SimpleEntity | null>(null);
  const [nombre, setNombre] = useState("");
  const [orden, setOrden] = useState("0");
  const [activo, setActivo] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Orden de aparicion de los items
  const ordenados = [...(items ?? [])].sort(
    (a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre),
  );

  // Abrir form con valores vacios
  const abrirNuevo = () => {
    setEditando(null);
    setNombre("");
    setOrden("0");
    setActivo(true);
    setError(null);
    setMostrarForm(true);
  };

  // Abrir form para edicion
  const abrirEdicion = (item: SimpleEntity) => {
    setEditando(item);
    setNombre(item.nombre);
    setOrden(String(item.orden));
    setActivo(item.activo);
    setError(null);
    setMostrarForm(true);
  };

  // Cerrar form
  const cerrarForm = () => {
    setMostrarForm(false);
    setEditando(null);
    setError(null);
  };

  // Guardar datos del form
  const guardar = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!nombre.trim()) {
      setError("Ingresá un nombre.");
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      // Guardar datos y cerrar form
      await onSave(
        {
          nombre: nombre.trim(),
          orden: Number(orden) || 0,
          activo,
        },
        editando?.id,
      );
      cerrarForm();
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  // Eliminar item de la entidad
  const eliminar = async (item: SimpleEntity) => {
    if (!window.confirm(`¿Eliminar "${item.nombre}"?`)) return;
    setError(null);
    try {
      await onDelete(item.id);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header de cada panel */}
      <PageHeader
        title={titulo}
        description={descripcion}
        action={
          <button
            type="button"
            onClick={abrirNuevo}
            className={primaryButtonClass}
          >
            <Plus className="h-4 w-4" />
            Nuevo {singular.toLowerCase()}
          </button>
        }
      />

      {/* Mostrar error */}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Mostrar form de la entidad */}
      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-900">
              {editando
                ? `Editar ${singular.toLowerCase()}`
                : `Nuevo ${singular.toLowerCase()}`}
            </h2>
            {/* Boton de cerrar form */}
            <button
              type="button"
              onClick={cerrarForm}
              className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              aria-label="Cerrar formulario"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {/* Seccion de campos */}
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            {/* Nombre */}
            <Field label="Nombre" htmlFor="nombre">
              <input
                id="nombre"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className={inputClass}
                placeholder={singular}
              />
            </Field>
            {/* Orden de aparicion */}
            <Field label="Orden" htmlFor="orden">
              <input
                id="orden"
                type="number"
                min={0}
                value={orden}
                onChange={(event) => setOrden(event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
          {/* Activo/Inactivo */}
          <label className="mt-4 flex items-center gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={activo}
              onChange={(event) => setActivo(event.target.checked)}
              className="h-4 w-4 rounded border-neutral-300"
            />
            Activo
          </label>

          <div className="mt-5 flex gap-2">
            {/* Boton de guardar datos */}
            <button
              type="submit"
              disabled={guardando}
              className={primaryButtonClass}
            >
              {guardando ? "Guardando…" : "Guardar"}
            </button>
            {/* Boton para cancelar y cerrar form */}
            <button
              type="button"
              onClick={cerrarForm}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Tabla de  */}
      <SimpleEntityTable
        items={ordenados}
        isLoading={isLoading}
        onEdit={abrirEdicion}
        onDelete={eliminar}
      />
    </div>
  );
}
