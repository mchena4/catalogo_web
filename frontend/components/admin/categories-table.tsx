"use client";

import { Pencil, Trash2 } from "lucide-react";

import type { AdminCategoria } from "@/lib/admin-types";

// Categorias y estados
interface CategoriesTableProps {
  categorias: AdminCategoria[];
  isLoading: boolean;
  onEdit: (categoria: AdminCategoria) => void;
  onDelete: (categoria: AdminCategoria) => void;
}

// Funcion que muestra la tabla de categorias
export function CategoriesTable({
  categorias,
  isLoading,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  // Nombres de las categorias
  const nombres = new Map(
    categorias.map((categoria) => [categoria.id, categoria.nombre]),
  );

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      {/* Mensaje de carga */}
      {isLoading ? (
        <p className="px-5 py-8 text-sm text-neutral-500">Cargando…</p>
      ) : categorias.length === 0 ? (
        // Mensaje si no hay categorias
        <p className="px-5 py-8 text-sm text-neutral-500">
          Todavía no hay categorías.
        </p>
      ) : (
        <div className="overflow-x-auto">
          {/* Tabla de categorias */}
          <table className="w-full min-w-170 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              {/* Nombres de las filas */}
              <tr>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Slug</th>
                <th className="px-5 py-3 font-medium">Padre</th>
                <th className="px-5 py-3 font-medium">Orden</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            {/* Columnas */}
            <tbody className="divide-y divide-neutral-100">
              {/* Mapear categorias */}
              {categorias.map((categoria) => (
                <tr key={categoria.id} className="hover:bg-neutral-50">
                  {/* Nombre */}
                  <td className="px-5 py-3 font-medium text-neutral-900">
                    {categoria.nombre}
                  </td>
                  {/* Slug */}
                  <td className="px-5 py-3 font-mono text-xs text-neutral-500">
                    {categoria.slug}
                  </td>
                  {/* Categoria a la que pertenece */}
                  <td className="px-5 py-3 text-neutral-600">
                    {categoria.padre
                      ? (nombres.get(categoria.padre) ?? "—")
                      : "—"}
                  </td>
                  {/* Orden de aparicion */}
                  <td className="px-5 py-3 text-neutral-500">
                    {categoria.orden}
                  </td>
                  {/* Activa/Inactiva */}
                  <td className="px-5 py-3">
                    <span
                      className={
                        categoria.activa
                          ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
                          : "rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500"
                      }
                    >
                      {categoria.activa ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  {/* Acciones */}
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      {/* Editar categoria */}
                      <button
                        type="button"
                        onClick={() => onEdit(categoria)}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                        aria-label={`Editar ${categoria.nombre}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {/* Eliminar categoria */}
                      <button
                        type="button"
                        onClick={() => onDelete(categoria)}
                        className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Eliminar ${categoria.nombre}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
