"use client";

import {
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Ruler,
  Settings,
  Shirt,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useAdminAuthStore } from "@/lib/admin-auth-store";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

// Rutas de navegacion dentro del panel de administracion
const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/productos", label: "Productos", icon: Shirt },
  { href: "/admin/categorias", label: "Categorías", icon: FolderTree },
  { href: "/admin/talles", label: "Talles", icon: Ruler },
  { href: "/admin/colores", label: "Colores", icon: Palette },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

function tituloDeRuta(pathname: string) {
  const item = [...navItems]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (nav) =>
        pathname === nav.href ||
        (nav.href !== "/admin" && pathname.startsWith(`${nav.href}/`)),
    );
  return item?.label ?? "Dashboard";
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useMounted();
  const access = useAdminAuthStore((state) => state.access);
  const user = useAdminAuthStore((state) => state.user);
  const tienda = useAdminAuthStore((state) => state.tienda);
  const logout = useAdminAuthStore((state) => state.logout);
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Verificar si se tiene acceso cada vez que se monta el componente o se accede
  useEffect(() => {
    if (mounted && !access) {
      router.replace("/admin/login");
    }
  }, [access, mounted, router]);

  // Cerrar menu al cambiar de ruta en dispositivos moviles
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  // Si el componente no esta montado o no se tiene acceso todavia, mostrar mensaje de carga
  if (!mounted || !access) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <p className="text-sm text-neutral-500">Cargando panel…</p>
      </div>
    );
  }

  // Logout
  const cerrarSesion = () => {
    logout();
    router.replace("/admin/login");
  };

  // Menu de navegacion lateral
  const sidebar = (
    <div className="flex h-full flex-col bg-neutral-950 text-neutral-300">
      <div className="flex h-16 items-center justify-between px-5">
        <div className="min-w-0">
          <Link
            href="/admin"
            className="block truncate text-base font-semibold text-white"
          >
            {tienda?.nombre || "Panel de administración"}
          </Link>
          {tienda && (
            <p className="truncate text-xs text-neutral-500">{tienda.slug}</p>
          )}
        </div>
        {/* Cerrar menu en dispositivos moviles */}
        <button
          type="button"
          onClick={() => setMenuAbierto(false)}
          className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Enlaces */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {/* Mapear rutas */}
        {navItems.map((item) => {
          const activo =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            // Link
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                activo
                  ? "bg-white text-neutral-950"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-white",
              )}
            >
              {/* Mostrar nombre */}
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neutral-800 p-4">
        {/* Nombre del usuario */}
        <p className="truncate text-sm font-medium text-white">
          {user?.nombre_completo || "Administrador"}
        </p>
        {/* Email */}
        <p className="truncate text-xs text-neutral-500">{user?.email}</p>
        <div className="mt-3 flex gap-2">
          {/* Link a la home */}
          <Link
            href="/"
            className="flex-1 rounded-lg border border-neutral-700 px-3 py-2 text-center text-xs font-medium text-neutral-300 transition hover:bg-neutral-800 hover:text-white"
          >
            Ver tienda
          </Link>
          {/* Logout */}
          <button
            type="button"
            onClick={cerrarSesion}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-700 px-3 py-2 text-neutral-300 transition hover:bg-neutral-800 hover:text-white"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Menu lateral */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {/* Boton de cerrar menu si esta abierto */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          />
          <aside className="relative h-full w-64 shadow-xl">{sidebar}</aside>
        </div>
      )}

      {/* Header de la pagina */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            {/* Boton para abrir menu */}
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="rounded-lg p-2 text-neutral-700 hover:bg-neutral-100 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* Titulo de la ruta en la que esta actualmente el usuario */}
            <h2 className="text-sm font-semibold text-neutral-900">
              {tituloDeRuta(pathname)}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {/* Email del usuario */}
            <span className="hidden text-sm text-neutral-500 sm:inline">
              {user?.email}
            </span>
            {/* Logout */}
            <button
              type="button"
              onClick={cerrarSesion}
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
