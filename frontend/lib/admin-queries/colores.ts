"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminColor } from "@/lib/admin-types";
import type { Paginado } from "@/lib/types";
import {
  useActualizarRecurso,
  useCrearRecurso,
  useEliminarRecurso,
} from "@/lib/admin-queries/shared";

// Llamadas a API de colores
export function useAdminColores() {
  return useQuery({
    queryKey: ["admin-colores"],
    queryFn: async () => {
      const { data } = await adminApi.get<Paginado<AdminColor> | AdminColor[]>(
        "/admin/colores/",
        { params: { page_size: 200 } },
      );
      return Array.isArray(data) ? data : data.results;
    },
  });
}

export function useCrearColor() {
  return useCrearRecurso<AdminColor>("/admin/colores/", [
    "admin-colores",
    "colores",
  ]);
}

export function useActualizarColor() {
  return useActualizarRecurso<AdminColor>("/admin/colores/", [
    "admin-colores",
    "colores",
  ]);
}

export function useEliminarColor() {
  return useEliminarRecurso("/admin/colores/", ["admin-colores", "colores"]);
}
