import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductPurchaseProps {
  disponible: boolean;
  cantidad: number;
  errorSeleccion: string;
  agregado: boolean;
  onCantidadChange: (cantidad: number) => void;
  onAgregar: () => void;
}

// Función que muestra las opciones de compra del producto
export function ProductPurchase({
  disponible,
  cantidad,
  errorSeleccion,
  agregado,
  onCantidadChange,
  onAgregar,
}: ProductPurchaseProps) {
  return (
    <>
      <div className="mt-6">
        {/* Sección de cantidad */}
        <p className="mb-2 text-sm font-medium text-neutral-900">Cantidad</p>
        <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-white">
          {/* Boton de restar cantidad */}
          <button
            type="button"
            onClick={() => onCantidadChange(Math.max(1, cantidad - 1))}
            className="flex h-10 w-10 items-center justify-center text-neutral-600 hover:text-neutral-900"
            aria-label="Restar cantidad"
          >
            <Minus className="h-4 w-4" />
          </button>
          {/* Mostrar cantidad seleccionada */}
          <span className="w-10 text-center text-sm font-medium text-neutral-900">
            {cantidad}
          </span>
          {/* Boton de sumar cantidad */}
          <button
            type="button"
            onClick={() => onCantidadChange(Math.min(99, cantidad + 1))}
            className="flex h-10 w-10 items-center justify-center text-neutral-600 hover:text-neutral-900"
            aria-label="Sumar cantidad"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mensaje de error de selección de variantes */}
      {errorSeleccion && (
        <p className="mt-3 text-sm text-red-600">{errorSeleccion}</p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {/* Botón para agregar al carrito */}
        <Button
          size="lg"
          className="flex-1"
          disabled={!disponible}
          onClick={onAgregar}
        >
          <ShoppingBag className="h-5 w-5" />
          {disponible ? "Agregar al carrito" : "Agotado"}
        </Button>
        {/* Ir al carrito */}
        <Link
          href="/carrito"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Ver carrito
        </Link>
      </div>

      {/* Mensaje de producto agregado */}
      {agregado && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <Check className="h-4 w-4" />
          Producto agregado al carrito.
          <Link href="/carrito" className="font-semibold underline">
            Ir al carrito
          </Link>
        </div>
      )}

      <p className="mt-6 text-sm text-neutral-500">
        El pedido se confirma por WhatsApp, sin necesidad de registrarte.
      </p>
    </>
  );
}
