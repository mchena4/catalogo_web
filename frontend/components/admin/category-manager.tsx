"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { mensajeError } from "@/lib/admin-api";
import type { AdminCategoria, CategoriaPayload } from "@/lib/admin-types";
import { primaryButtonClass } from "@/components/admin/field";
import { PageHeader } from "@/components/admin/page-header";
import { CategoriesTable } from "@/components/admin/categories-table";
import { CategoryForm } from "@/components/admin/category-form";

// Datos y metodos que recibe el manager
interface CategoryManagerProps {
  categorias?: AdminCategoria[];
  isLoading: boolean;
  onSave: (payload: CategoriaPayload, id?: number) => Promise<unknown>;
  onDelete: (id: number) => Promise<unknown>;
}

// Funcion que ejecuta acciones sobre las categorias
export function CategoryManager({
  categorias,
  isLoading,
  onSave,
  onDelete,
}: CategoryManagerProps) {
  // Estados del form
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<AdminCategoria | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Categorias ordenadas por orden de aparicion
  const ordenadas = [...(categorias ?? [])].sort(
    (a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre),
  );

  // Abrir form de crear categoria
  const abrirNuevo = () => {
    setEditando(null);
    setError(null);
    setMostrarForm(true);
  };

  // Abrir form de editar categoria
  const abrirEdicion = (categoria: AdminCategoria) => {
    setEditando(categoria);
    setError(null);
    setMostrarForm(true);
  };

  // Cerrar el form
  const cerrarForm = () => {
    setMostrarForm(false);
    setEditando(null);
  };

  // Borrar categoria
  const borrar = async (categoria: AdminCategoria) => {
    if (
      !window.confirm(
        `¿Eliminar "${categoria.nombre}"? Solo es posible si no tiene productos asociados.`,
      )
    ) {
      return;
    }

    setError(null);
    // Borrar o guardar error normalizado
    try {
      await onDelete(categoria.id);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  return (
    // Panel de categorias
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Categorías"
        description="Organizá el catálogo en categorías y subcategorías."
        action={
          // Boton para agregar categoria y abrir el form
          <button
            type="button"
            onClick={abrirNuevo}
            className={primaryButtonClass}
          >
            <Plus className="h-4 w-4" />
            Nueva categoría
          </button>
        }
      />

      {/* Mostrar errores */}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Mostrar componente del form de categoria */}
      {mostrarForm && (
        <CategoryForm
          key={editando?.id ?? "nueva"}
          categoria={editando}
          categorias={categorias ?? []}
          onSave={onSave}
          onSaved={cerrarForm}
          onCancel={cerrarForm}
        />
      )}

      {/* Mostrar tabla de categorias */}
      <CategoriesTable
        categorias={ordenadas}
        isLoading={isLoading}
        onEdit={abrirEdicion}
        onDelete={borrar}
      />
    </div>
  );
}
