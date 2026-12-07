"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cartCount, useCartStore } from "@/lib/cart-store";
import { useMounted } from "@/hooks/use-mounted";

export default function PedidoPage() {
  const mounted = useMounted();
  const items = useCartStore((state) => state.items);
  const cantidad = mounted ? cartCount(items) : 0;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      {/* Icono de mensaje */}
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-900 text-white">
        <MessageCircle className="h-7 w-7" />
      </div>
      {/* Mensaje de Whatsapp */}
      <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
        Confirmación por WhatsApp
      </h1>
      <p className="max-w-md text-neutral-500">
        Estamos preparando el envío del pedido por WhatsApp. En la próxima etapa
        vas a poder revisar el resumen y abrir el chat con la tienda.
      </p>
      <p className="text-sm text-neutral-600">
        Tenés {cantidad} {cantidad === 1 ? "producto" : "productos"} en el
        carrito.
      </p>
      <Link href="/carrito" className={buttonVariants()}>
        Volver al carrito
      </Link>
    </div>
  );
}
