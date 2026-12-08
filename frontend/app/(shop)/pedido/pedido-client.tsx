"use client";

// Iconos
import {
  AlertCircle,
  ArrowLeft,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

// Componentes
import { buttonVariants } from "@/components/ui/button";
// Librerias y hooks
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/lib/cart-store";
import { formatPrecio } from "@/lib/format";
import {
  construirMensaje,
  construirWhatsappUrl,
  decodificarPedido,
  itemsDesdeCarrito,
  totalPedido,
} from "@/lib/pedido";
import { useConfiguracion } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function PedidoClient({ encoded }: { encoded: string | null }) {
  // Datos del cart, configuracion y estado de montaje
  const mounted = useMounted();
  const cartItems = useCartStore((state) => state.items);
  const { data: configuracion, isLoading: cargandoConfiguracion } =
    useConfiguracion();

  // Decodificar pedido
  const decodificado = useMemo(
    () => (encoded ? decodificarPedido(encoded) : null),
    [encoded],
  );

  //
  const pedidoItems = useMemo(() => {
    if (encoded) return decodificado?.items ?? [];
    if (!mounted) return [];
    return itemsDesdeCarrito(cartItems);
  }, [encoded, decodificado, mounted, cartItems]);

  // Mensaje de error si no se decodifica el pedido
  if (encoded && !decodificado) {
    return (
      <EstadoVacio
        titulo="No pudimos leer el pedido"
        texto="El enlace del pedido está incompleto o es inválido. Volvé al carrito para generarlo de nuevo."
      />
    );
  }

  // Estado de carga
  if (!encoded && !mounted) {
    return <PedidoSkeleton />;
  }

  // Mostrar estado vacio
  if (pedidoItems.length === 0) {
    return (
      <EstadoVacio
        titulo="No hay productos en el pedido"
        texto="Agregá prendas al carrito y volvé a intentarlo."
      />
    );
  }

  // Datos del pedido
  const moneda = configuracion?.moneda ?? "ARS";
  const total = totalPedido(pedidoItems);
  const cantidad = pedidoItems.reduce((suma, item) => suma + item.cantidad, 0);
  // Crear mensaje si la tienda tiene configuracion (numero agregado)
  const mensaje = configuracion
    ? construirMensaje({
        items: pedidoItems,
        plantilla: configuracion.whatsapp_mensaje_plantilla,
        tienda: configuracion.nombre_tienda,
        moneda,
      })
    : "";
  // Construir enlace a whatsapp con el numero cargado en configuracion
  const whatsappUrl = configuracion
    ? construirWhatsappUrl(configuracion.whatsapp_numero, mensaje)
    : null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {/* Ir al carrito */}
      <Link
        href="/carrito"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al carrito
      </Link>

      {/* Explicacion */}
      <div className="mt-4">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
          Confirmá tu pedido
        </h1>
        <p className="mt-2 max-w-2xl text-neutral-500">
          Revisá los productos y el mensaje. Al continuar se abre WhatsApp con
          el pedido armado para enviarlo a la tienda.
        </p>
      </div>

      {/* Seccion de productos */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <div className="border-b border-neutral-200 px-5 py-4">
              <h2 className="font-semibold text-neutral-900">
                Productos ({cantidad})
              </h2>
            </div>
            <ul className="divide-y divide-neutral-200">
              {/* Mapear todos los productos dentro del pedido */}
              {pedidoItems.map((item, index) => {
                const variantes = [
                  item.talle ? `Talle ${item.talle}` : null,
                  item.color ? `Color ${item.color}` : null,
                ].filter(Boolean);

                // Mostrar informacion de variantes, cantidad y precio
                return (
                  <li
                    key={`${item.id}-${item.talle}-${item.color}-${index}`}
                    className="flex items-start justify-between gap-4 px-5 py-4"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">
                        {item.nombre}
                      </p>
                      <p className="mt-1 text-sm text-neutral-500">
                        {variantes.length > 0 && `${variantes.join(" · ")} · `}
                        {item.cantidad} x {formatPrecio(item.precio, moneda)}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-neutral-900">
                      {formatPrecio(item.precio * item.cantidad, moneda)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Mostrar el mensaje */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="font-semibold text-neutral-900">
              Mensaje que se enviará
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Podés editarlo directamente en WhatsApp antes de enviarlo.
            </p>
            {/* Mensaje de carga */}
            <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 text-sm text-neutral-700">
              {cargandoConfiguracion ? "Cargando mensaje..." : mensaje}
            </pre>
          </section>
        </div>

        {/* Resumen del pedido en barra lateral */}
        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-neutral-900">Resumen</h2>

          {/* Informacion general del pedido */}
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between text-neutral-600">
              <dt>Productos</dt>
              <dd>{cantidad}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
              <dt>Total estimado</dt>
              <dd>{formatPrecio(total, moneda)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-neutral-500">
            La disponibilidad y el precio final se confirman con la tienda por
            WhatsApp.
          </p>

          {/* Verificar si existe un numero cargado en la configuracion y mostrar boton */}
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" />
              Enviar pedido por WhatsApp
            </a>
          ) : (
            // Mensaje de alerta si no se cargo ningun numero
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {cargandoConfiguracion
                  ? "Cargando datos de la tienda..."
                  : "La tienda todavía no configuró un número de WhatsApp."}
              </p>
            </div>
          )}

          {/* Ir al carrito */}
          <Link
            href="/carrito"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-3 w-full",
            )}
          >
            Volver al carrito
          </Link>

          {/* Ir al catalogo */}
          <Link
            href="/catalogo"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "mt-1 w-full",
            )}
          >
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}

// Funcion que se muestra cuando no se carga el pedido
function EstadoVacio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
        <ShoppingBag className="h-7 w-7 text-neutral-500" />
      </div>
      <h1 className="text-2xl font-semibold text-neutral-900">{titulo}</h1>
      <p className="max-w-md text-neutral-500">{texto}</p>
      <Link href="/carrito" className={buttonVariants()}>
        Ir al carrito
      </Link>
    </div>
  );
}

// Funcion que muestra un skeleton mientras se cargan los datos del pedido
function PedidoSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="h-8 w-56 animate-pulse rounded bg-neutral-200" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-200" />
      </div>
    </div>
  );
}
