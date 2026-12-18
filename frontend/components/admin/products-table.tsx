"use client";

import { Package, Pencil, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { AdminProducto } from "@/lib/admin-types";
import { mediaUrl } from "@/lib/api";
import { formatPrecio } from "@/lib/format";

interface ProductosTableProps {
  productos: AdminProducto[];
  isLoading: boolean;
  nombresCategoria: Map<number, string>;
  isToggling: boolean;
  isDeleting: boolean;
  onToggle: (id: number, campo: "disponible" | "destacado") => void;
  onDelete: (id: number, nombre: string) => void;
}

export function ProductosTable({
  productos,
  isLoading,
  nombresCategoria,
  isToggling,
  isDeleting,
  onToggle,
  onDelete,
}: ProductosTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      {isLoading ? (
        <p className="px-5 py-8 text-sm text-neutral-500">Cargando…</p>
      ) : productos.length === 0 ? (
        <p className="px-5 py-8 text-sm text-neutral-500">
          No encontramos productos con esos filtros.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-215 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-5 py-3 font-medium">Producto</th>
                <th className="px-5 py-3 font-medium">Categoría</th>
                <th className="px-5 py-3 font-medium">Precio</th>
                <th className="px-5 py-3 font-medium">Disponible</th>
                <th className="px-5 py-3 font-medium">Destacado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {productos.map((producto) => {
                const url = mediaUrl(producto.imagen_principal?.imagen);
                return (
                  <tr key={producto.id} className="hover:bg-neutral-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          {url ? (
                            <Image
                              src={url}
                              alt={producto.nombre}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="absolute inset-0 m-auto h-5 w-5 text-neutral-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-56 truncate font-medium text-neutral-900">
                            {producto.nombre}
                          </p>
                          <p className="max-w-56 truncate text-xs text-neutral-500">
                            {producto.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-neutral-600">
                      {nombresCategoria.get(producto.categoria) ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-neutral-900">
                        {formatPrecio(producto.precio_efectivo)}
                      </p>
                      {producto.en_promocion && (
                        <p className="text-xs text-neutral-400 line-through">
                          {formatPrecio(producto.precio)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onToggle(producto.id, "disponible")}
                        disabled={isToggling}
                        className={
                          producto.disponible
                            ? "rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 hover:bg-green-200"
                            : "rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500 hover:bg-neutral-200"
                        }
                      >
                        {producto.disponible ? "Disponible" : "Agotado"}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onToggle(producto.id, "destacado")}
                        disabled={isToggling}
                        className={
                          producto.destacado
                            ? "rounded-full bg-amber-100 p-1.5 text-amber-600 hover:bg-amber-200"
                            : "rounded-full p-1.5 text-neutral-300 hover:bg-neutral-100 hover:text-neutral-500"
                        }
                        aria-label="Alternar destacado"
                      >
                        <Star
                          className="h-4 w-4"
                          fill={producto.destacado ? "currentColor" : "none"}
                        />
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/admin/productos/${producto.id}`}
                          className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                          aria-label={`Editar ${producto.nombre}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDelete(producto.id, producto.nombre)}
                          disabled={isDeleting}
                          className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Eliminar ${producto.nombre}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
