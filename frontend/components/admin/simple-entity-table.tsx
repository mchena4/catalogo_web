"use client";

import { Pencil, Trash2 } from "lucide-react";

export interface SimpleEntity {
  id: number;
  nombre: string;
  orden: number;
  activo: boolean;
}

// Datos para la tabla de la entidad
interface SimpleEntityTableProps {
  items: SimpleEntity[];
  isLoading: boolean;
  onEdit: (item: SimpleEntity) => void;
  onDelete: (item: SimpleEntity) => void;
}

export function SimpleEntityTable({
  items,
  isLoading,
  onEdit,
  onDelete,
}: SimpleEntityTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      {/* Mostrar estado de carga */}
      {isLoading ? (
        <p className="px-5 py-8 text-sm text-neutral-500">Cargando…</p>
      ) : items.length === 0 ? (
        // Mostrar que no hay registros
        <p className="px-5 py-8 text-sm text-neutral-500">
          Todavía no hay registros.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-120 text-left text-sm">
            {/* Columnas */}
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Orden</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {/* Mapear items de la entidad */}
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50">
                  {/* Nombre */}
                  <td className="px-5 py-3 font-medium text-neutral-900">
                    {item.nombre}
                  </td>
                  {/* Orden de aparicion */}
                  <td className="px-5 py-3 text-neutral-500">{item.orden}</td>
                  {/* Activo/Inactivo */}
                  <td className="px-5 py-3">
                    <span
                      className={
                        item.activo
                          ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
                          : "rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500"
                      }
                    >
                      {item.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  {/* Acciones */}
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      {/* Editar */}
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                        aria-label={`Editar ${item.nombre}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {/* Eliminar */}
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Eliminar ${item.nombre}`}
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
