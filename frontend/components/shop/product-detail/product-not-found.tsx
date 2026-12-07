import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function ProductNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-neutral-900">
        Producto no encontrado
      </h1>
      <p className="text-neutral-500">
        Puede que ya no esté disponible o que el enlace sea incorrecto.
      </p>
      <Link href="/catalogo" className={buttonVariants()}>
        Volver al catálogo
      </Link>
    </div>
  );
}
