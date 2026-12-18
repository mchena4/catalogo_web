"use client";

import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { mensajeError } from "@/lib/admin-api";
import { useAdminCategorias } from "@/lib/admin-queries/categorias";
import {
  useAdminProductos,
  useEliminarProducto,
  useToggleProducto,
} from "@/lib/admin-queries/productos";
import { inputClass, primaryButtonClass } from "@/components/admin/field";
import { PageHeader } from "@/components/admin/page-header";
import { ProductosTable } from "@/components/admin/products-table";

// Paginado
const PAGE_SIZE = 12;

export default function AdminProductosPage() {
  // Estados de control
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [disponible, setDisponible] = useState("");
  const [categoria, setCategoria] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Recargar resultados al editar busqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setBusquedaAplicada(busqueda.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [busqueda]);

  // Datos de productos y categorias
  const { data, isLoading } = useAdminProductos({
    page,
    page_size: PAGE_SIZE,
    search: busquedaAplicada || undefined,
    disponible: disponible === "" ? undefined : disponible === "true",
    categoria: categoria ? Number(categoria) : undefined,
  });
  const { data: categorias } = useAdminCategorias();
  const eliminar = useEliminarProducto();
  const toggle = useToggleProducto();

  // Cachear categorias
  const nombresCategoria = useMemo(
    () => new Map((categorias ?? []).map((item) => [item.id, item.nombre])),
    [categorias],
  );
  // Numero de pagina actual
  const totalPaginas = data
    ? Math.max(1, Math.ceil(data.count / PAGE_SIZE))
    : 1;

  // Eliminar producto
  const borrar = async (id: number, nombre: string) => {
    if (
      !window.confirm(
        `¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`,
      )
    ) {
      return;
    }
    setError(null);
    try {
      await eliminar.mutateAsync(id);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Filtrar por estado dispnobile/destacado
  const alternar = async (id: number, campo: "disponible" | "destacado") => {
    setError(null);
    try {
      await toggle.mutateAsync({ id, campo });
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header con informacion */}
      <PageHeader
        title="Productos"
        description="Administrá el catálogo, precios y disponibilidad."
        action={
          // Crear nuevo producto
          <Link href="/admin/productos/nuevo" className={primaryButtonClass}>
            <Plus className="h-4 w-4" />
            Nuevo producto
          </Link>
        }
      />

      {/* Mensaje de error */}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_180px_200px]">
        {/* Barra de busqueda */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre o descripción"
            className={`${inputClass} pl-10`}
          />
        </div>
        {/* Seleccionar disponibilidad */}
        <select
          value={disponible}
          onChange={(event) => {
            setDisponible(event.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="">Todo el stock</option>
          <option value="true">Disponibles</option>
          <option value="false">Agotados</option>
        </select>
        {/* Seleccionar categoria */}
        <select
          value={categoria}
          onChange={(event) => {
            setCategoria(event.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="">Todas las categorías</option>
          {(categorias ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Grid de productos */}
      <ProductosTable
        productos={data?.results ?? []}
        isLoading={isLoading}
        nombresCategoria={nombresCategoria}
        isToggling={toggle.isPending}
        isDeleting={eliminar.isPending}
        onToggle={alternar}
        onDelete={borrar}
      />

      {/* Paginado */}
      {data && data.count > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-neutral-500">
          {/* Numero de pagina */}
          <p>
            Página {page} de {totalPaginas} · {data.count} productos
          </p>
          {/* Boton de pagina anterior */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((valor) => Math.max(1, valor - 1))}
              disabled={!data.previous}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </button>
            {/* Boton de pagina siguiente */}
            <button
              type="button"
              onClick={() =>
                setPage((valor) => Math.min(totalPaginas, valor + 1))
              }
              disabled={!data.next}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
