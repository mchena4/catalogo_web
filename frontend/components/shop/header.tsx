"use client";

// React imports
import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// Importaciones de librerías y hooks personalizados
import { cartCount, useCartStore } from "@/lib/cart-store";
import { useConfiguracion } from "@/lib/queries";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

// Enlaces
const links = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
];

export function Header() {
  // Datos de configuración de la tienda y estado del carrito
  const { data: configuracion } = useConfiguracion();
  const items = useCartStore((state) => state.items);
  const mounted = useMounted();
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const cantidad = mounted ? cartCount(items) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Nombre de la tienda y enlace a Home */}
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-neutral-900"
        >
          {configuracion?.nombre_tienda || "Catálogo de Ropa"}
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-600 sm:flex">
          {/* Enlaces de navegación */}
          {links.map((link) => {
            const activo =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "transition-colors hover:text-neutral-900",
                  activo && "text-neutral-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          {/* Ir al carrito */}
          <Link
            href="/carrito"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100"
            aria-label="Ver carrito"
          >
            <ShoppingBag className="h-5 w-5" />
            {/* Cantidad de productos en el carrito */}
            {cantidad > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[11px] font-semibold text-white">
                {cantidad > 99 ? "99+" : cantidad}
              </span>
            )}
          </Link>

          {/* Botón para abrir/cerrar el menú */}
          <button
            type="button"
            onClick={() => setAbierto((valor) => !valor)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 sm:hidden"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          >
            {abierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {abierto && (
        <nav className="border-t border-neutral-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                // Cerrar el menú al hacer clic en un enlace
                onClick={() => setAbierto(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
