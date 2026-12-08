"use client";

import {
  ArrowRight,
  ImageIcon,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { mediaUrl } from "@/lib/api";
import { cartCount, cartTotal, useCartStore } from "@/lib/cart-store";
import { formatPrecio } from "@/lib/format";
import { urlPedido } from "@/lib/pedido";
import { useConfiguracion } from "@/lib/queries";
import { cn } from "@/lib/utils";

export default function CarritoPage() {
  const mounted = useMounted();
  const items = useCartStore((state) => state.items);
  const setCantidad = useCartStore((state) => state.setCantidad);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);
  const { data: configuracion } = useConfiguracion();
  const moneda = configuracion?.moneda ?? "ARS";

  // Renderizar condicionalmente para evitar error
  if (!mounted) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-neutral-200" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-neutral-200" />
      </div>
    );
  }

  // Mensaje de carrito vacío
  if (items.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
          <ShoppingBag className="h-7 w-7 text-neutral-500" />
        </div>
        <h1 className="text-2xl font-semibold text-neutral-900">
          Tu carrito está vacío
        </h1>
        <p className="max-w-sm text-neutral-500">
          Explorá el catálogo y sumá las prendas que te gusten para armar tu
          pedido.
        </p>
        <Link href="/catalogo" className={buttonVariants()}>
          Ver catálogo
        </Link>
      </div>
    );
  }

  const total = cartTotal(items);
  const cantidad = cartCount(items);

  function vaciar() {
    if (window.confirm("¿Querés vaciar el carrito?")) {
      clear();
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
            Tu carrito
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {cantidad} {cantidad === 1 ? "producto" : "productos"} seleccionados
          </p>
        </div>
        {/* Boton de vaciar el carrito */}
        <button
          type="button"
          onClick={vaciar}
          className="text-sm font-medium text-neutral-500 hover:text-red-600"
        >
          Vaciar carrito
        </button>
      </div>

      {/* Contenido del carrito */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
          {/* Informacion por producto */}
          {items.map((item) => {
            const imagen = mediaUrl(item.imagen);
            return (
              <div key={item.key} className="flex gap-4 p-4 sm:p-5">
                <Link
                  href={`/catalogo/${item.slug}`}
                  className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100"
                >
                  {imagen ? (
                    <Image
                      src={imagen}
                      alt={item.nombre}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-neutral-300">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/catalogo/${item.slug}`}
                        className="font-medium text-neutral-900 hover:underline"
                      >
                        {item.nombre}
                      </Link>
                      <p className="mt-1 text-sm text-neutral-500">
                        {[item.talle ? `Talle ${item.talle}` : null, item.color]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="rounded-full p-2 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label={`Quitar ${item.nombre}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="inline-flex items-center rounded-lg border border-neutral-300">
                      {/* Boton de restar cantidad */}
                      <button
                        type="button"
                        onClick={() => setCantidad(item.key, item.cantidad - 1)}
                        className="flex h-9 w-9 items-center justify-center text-neutral-600 hover:text-neutral-900"
                        aria-label="Restar cantidad"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-medium text-neutral-900">
                        {item.cantidad}
                      </span>
                      {/* Boton de incrementar cantidad */}
                      <button
                        type="button"
                        onClick={() => setCantidad(item.key, item.cantidad + 1)}
                        className="flex h-9 w-9 items-center justify-center text-neutral-600 hover:text-neutral-900"
                        aria-label="Sumar cantidad"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Precio */}
                    <div className="text-right">
                      <p className="font-semibold text-neutral-900">
                        {formatPrecio(item.precio * item.cantidad, moneda)}
                      </p>
                      {item.cantidad > 1 && (
                        <p className="text-xs text-neutral-400">
                          {formatPrecio(item.precio, moneda)} c/u
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Informacion sobre el carrito */}
        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-neutral-900">
            Resumen del pedido
          </h2>
          {/* Cantidad, subtotal y precio */}
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between text-neutral-600">
              <dt>Productos</dt>
              <dd>{cantidad}</dd>
            </div>
            <div className="flex items-center justify-between text-neutral-600">
              <dt>Subtotal</dt>
              <dd>{formatPrecio(total, moneda)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
              <dt>Total</dt>
              <dd>{formatPrecio(total, moneda)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-neutral-500">
            El pedido se envía por WhatsApp. La disponibilidad y el precio final
            se confirman con la tienda.
          </p>

          {/* Boton de finalizar pedido */}
          <Link
            href={urlPedido(items)}
            className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full")}
          >
            Finalizar pedido
            <ArrowRight className="h-4 w-4" />
          </Link>

          {/* Boton de seguir comprando */}
          <Link
            href="/catalogo"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "mt-2 w-full",
            )}
          >
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
