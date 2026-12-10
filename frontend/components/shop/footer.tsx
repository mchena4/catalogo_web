"use client";

import { AtSign, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";

import { useConfiguracion } from "@/lib/queries";

export function Footer() {
  // Datos de  configuracion de la tienda
  const { data: configuracion } = useConfiguracion();
  const numero = configuracion?.whatsapp_numero?.replace(/\D/g, "");
  const instagram = configuracion?.instagram?.replace(/^@/, "");

  return (
    // Footer del catálogo de ropa con información de contacto y redes sociales
    <footer className="mt-16 border-t border-neutral-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        {/* Nombre de la tienda */}
        <div>
          <p className="text-lg font-semibold text-neutral-900">
            {configuracion?.nombre_tienda || "Catálogo de Ropa"}
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            Elegí tus prendas y enviá tu pedido por WhatsApp.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-neutral-600 sm:flex-row sm:items-center sm:gap-5">
          {/* Numero de whatsapp */}
          {numero && (
            <a
              href={`https://wa.me/${numero}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 hover:text-neutral-900"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          )}
          {/* Enlace a instagram */}
          {instagram && (
            <a
              href={`https://instagram.com/${instagram}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 hover:text-neutral-900"
            >
              <AtSign className="h-4 w-4" />@{instagram}
            </a>
          )}
          {/* Email */}
          {configuracion?.email && (
            <a
              href={`mailto:${configuracion.email}`}
              className="inline-flex items-center gap-2 hover:text-neutral-900"
            >
              <Mail className="h-4 w-4" />
              {configuracion.email}
            </a>
          )}
        </div>
      </div>
      {/* Pie de página */}
      <div className="flex flex-col items-center justify-center gap-2 border-t border-neutral-100 py-4 text-center text-xs text-neutral-400 sm:flex-row sm:gap-4">
        <span>
          © {new Date().getFullYear()}{" "}
          {configuracion?.nombre_tienda || "Catálogo de Ropa"}
        </span>
        <Link href="/admin" className="hover:text-neutral-700">
          Administración
        </Link>
      </div>
    </footer>
  );
}
