"use client";
// Iconos
import {
  ArrowRight,
  CheckCircle2,
  FolderTree,
  Package,
  Plus,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Libs y componentes
import { useAdminCategorias } from "@/lib/admin-queries/categorias";
import { useAdminProductos } from "@/lib/admin-queries/productos";
import { mediaUrl } from "@/lib/api";
import { formatPrecio } from "@/lib/format";
import { PageHeader } from "@/components/admin/page-header";

export default function AdminDashboardPage() {
  // Datos de productos y categorias
  const { data: total } = useAdminProductos({ page_size: 1 });
  const { data: disponibles } = useAdminProductos({
    page_size: 1,
    disponible: true,
  });
  const { data: agotados } = useAdminProductos({
    page_size: 1,
    disponible: false,
  });
  const { data: categorias } = useAdminCategorias();
  const { data: recientes, isLoading: cargandoRecientes } = useAdminProductos({
    page_size: 5,
    ordering: "-creada_en",
  });

  // Enlaces de navegacion
  const tarjetas = [
    {
      titulo: "Productos",
      valor: total?.count ?? "—",
      descripcion: "En el catálogo",
      icono: Package,
      href: "/admin/productos",
      color: "bg-neutral-900 text-white",
    },
    {
      titulo: "Disponibles",
      valor: disponibles?.count ?? "—",
      descripcion: "Visibles para comprar",
      icono: CheckCircle2,
      href: "/admin/productos",
      color: "bg-green-100 text-green-700",
    },
    {
      titulo: "Agotados",
      valor: agotados?.count ?? "—",
      descripcion: "Marcados como no disponibles",
      icono: XCircle,
      href: "/admin/productos",
      color: "bg-red-100 text-red-700",
    },
    {
      titulo: "Categorías",
      valor: categorias?.length ?? "—",
      descripcion: "Activas e inactivas",
      icono: FolderTree,
      href: "/admin/categorias",
      color: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header con informacion de producto */}
      <PageHeader
        title="Dashboard"
        description="Resumen general de la tienda."
        action={
          // Enlace para crear nuevo producto
          <Link
            href="/admin/productos/nuevo"
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Mapear enlaces */}
        {tarjetas.map((tarjeta) => {
          const Icono = tarjeta.icono;
          return (
            // Crear enlace
            <Link
              key={tarjeta.titulo}
              href={tarjeta.href}
              className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-neutral-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  {/* Titulo */}
                  <p className="text-sm text-neutral-500">{tarjeta.titulo}</p>
                  {/* Valor */}
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">
                    {tarjeta.valor}
                  </p>
                </div>
                {/* Color */}
                <span className={`rounded-lg p-2 ${tarjeta.color}`}>
                  <Icono className="h-5 w-5" />
                </span>
              </div>
              {/* Descripcion */}
              <p className="mt-3 text-xs text-neutral-500">
                {tarjeta.descripcion}
              </p>
            </Link>
          );
        })}
      </div>
      {/* Enlace a catalogo completo */}
      <section className="rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Últimos productos
            </h2>
            <p className="text-sm text-neutral-500">
              Los agregados más recientemente.
            </p>
          </div>
          <Link
            href="/admin/productos"
            className="inline-flex items-center gap-1 text-sm font-medium text-neutral-700 hover:text-neutral-950"
          >
            Ver todos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Estado de carga */}
        {cargandoRecientes ? (
          <p className="px-5 py-8 text-sm text-neutral-500">Cargando…</p>
        ) : !recientes?.results.length ? (
          <p className="px-5 py-8 text-sm text-neutral-500">
            Todavía no cargaste productos.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {/* Mapear productos */}
            {recientes.results.map((producto) => {
              // URL de la imagen
              const url = mediaUrl(producto.imagen_principal?.imagen);
              return (
                <li
                  key={producto.id}
                  className="flex items-center gap-4 px-5 py-3"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                    {/* Imagen del producto */}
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
                  {/* Nombre del producto */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {producto.nombre}
                    </p>
                    {/* Precio del producto */}
                    <p className="text-xs text-neutral-500">
                      {formatPrecio(producto.precio_efectivo)}
                    </p>
                  </div>
                  {/* Disponibilidad */}
                  <span
                    className={
                      producto.disponible
                        ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
                        : "rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500"
                    }
                  >
                    {producto.disponible ? "Disponible" : "Agotado"}
                  </span>
                  {/* Enlace a detalle de producto */}
                  <Link
                    href={`/admin/productos/${producto.id}`}
                    className="text-sm font-medium text-neutral-600 hover:text-neutral-950"
                  >
                    Editar
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
