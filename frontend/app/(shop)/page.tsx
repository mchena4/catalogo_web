"use client";

// Iconos
import {
  ArrowRight,
  Check,
  MessageCircle,
  Shirt,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";

// Componentes
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/shop/product-grid";
import { buttonVariants } from "@/components/ui/button";
// Hooks y utilidades
import { cn } from "@/lib/utils";
import { useCategorias, useProductos } from "@/lib/queries";

export default function HomePage() {
  // Cargar categorías y productos destacados
  const { data: categorias, isLoading: cargandoCategorias } = useCategorias();
  const { data: destacados, isLoading: cargandoDestacados } = useProductos({
    destacado: true,
    page_size: 8,
    ordering: "-creada_en",
  });
  // Cargar novedades si no hay productos destacados
  const { data: novedades, isLoading: cargandoNovedades } = useProductos({
    page_size: 8,
    ordering: "-creada_en",
  });

  // Determinar qué productos mostrar: destacados si existen, de lo contrario novedades
  const productos =
    destacados && destacados.count > 0
      ? destacados.results
      : (novedades?.results ?? []);
  const cargandoProductos = cargandoDestacados || cargandoNovedades;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="relative mt-6 overflow-hidden rounded-3xl bg-neutral-900 px-6 py-16 text-white sm:px-12 sm:py-24">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
            Nueva temporada
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Tu próxima prenda favorita está acá
          </h1>
          <p className="mt-4 max-w-md text-neutral-300">
            Explorá el catálogo, elegí tus prendas y enviá tu pedido por
            WhatsApp en pocos pasos.
          </p>
          {/* Boton para ir al catálogo */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/catalogo"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-white text-neutral-900 hover:bg-neutral-200",
              )}
            >
              Ver catálogo
              <ArrowRight className="h-4 w-4" />
            </Link>
            {/* Boton para ver novedades */}
            <Link
              href="/catalogo?ordering=-creada_en"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-white/30 bg-transparent text-white hover:bg-white/10",
              )}
            >
              Novedades
            </Link>
          </div>
        </div>
        <div
          aria-hidden
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 right-24 h-80 w-80 rounded-full bg-white/5 blur-3xl"
        />
      </section>

      {/* Categorías */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Categorías
            </h2>
            <p className="text-sm text-neutral-500">
              Encontrá lo que buscás por tipo de prenda.
            </p>
          </div>
        </div>

        {/* Lista de categorías */}
        <div className="mt-5 flex flex-wrap gap-3">
          {cargandoCategorias &&
            Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-11 w-28 animate-pulse rounded-full bg-neutral-200"
              />
            ))}
          {/* Mapear categorias y mostrarlas */}
          {categorias?.map((categoria) => (
            <Link
              key={categoria.id}
              href={`/catalogo?categoria_slug=${categoria.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-900"
            >
              <Shirt className="h-4 w-4" />
              {categoria.nombre}
            </Link>
          ))}
          {/* Mensaje cuando no hay categorías */}
          {categorias && categorias.length === 0 && (
            <p className="text-sm text-neutral-500">
              Todavía no hay categorías cargadas.
            </p>
          )}
        </div>
      </section>

      {/* Productos destacados o novedades */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              {destacados && destacados.count > 0 ? "Destacados" : "Novedades"}
            </h2>
            <p className="text-sm text-neutral-500">
              Una selección de las prendas más lindas.
            </p>
          </div>
          {/* Link al catalogo completo */}
          <Link
            href="/catalogo"
            className="hidden items-center gap-1 text-sm font-medium text-neutral-700 hover:text-neutral-900 sm:inline-flex"
          >
            Ver todo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mensaje de carga de productos */}
        <div className="mt-5">
          {cargandoProductos ? (
            <ProductGridSkeleton cantidad={4} />
          ) : (
            <ProductGrid productos={productos} />
          )}
        </div>
      </section>

      {/* Pasos para realizar un pedido */}
      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: ShoppingBag,
            titulo: "Elegí tus prendas",
            texto:
              "Sumá al carrito los productos que te gusten, con talle y color.",
          },
          {
            icon: Check,
            titulo: "Armá tu pedido",
            texto:
              "Revisá el detalle y la cantidad antes de confirmar. Sin registrarte.",
          },
          {
            icon: MessageCircle,
            titulo: "Confirmá por WhatsApp",
            texto:
              "Te enviamos el pedido armado para que coordinemos la entrega.",
          },
        ].map((paso) => (
          // Renderizar cada paso del proceso de pedido
          <div
            key={paso.titulo}
            className="rounded-2xl border border-neutral-200 bg-white p-6"
          >
            <paso.icon className="h-6 w-6 text-neutral-900" />
            <h3 className="mt-4 font-semibold text-neutral-900">
              {paso.titulo}
            </h3>
            <p className="mt-1 text-sm text-neutral-500">{paso.texto}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
