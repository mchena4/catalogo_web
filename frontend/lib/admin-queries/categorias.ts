"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminCategoria } from "@/lib/admin-types";
import type { Paginado } from "@/lib/types";
import {
  useActualizarRecurso,
  useCrearRecurso,
  useEliminarRecurso,
} from "@/lib/admin-queries/shared";

// Llamadas a API de categorias
export function useAdminCategorias() {
  return useQuery({
    queryKey: ["admin-categorias"],
    queryFn: async () => {
      const { data } = await adminApi.get<
        Paginado<AdminCategoria> | AdminCategoria[]
      >("/admin/categorias/", { params: { page_size: 200 } });
      return Array.isArray(data) ? data : data.results;
    },
  });
}

export function useCrearCategoria() {
  return useCrearRecurso<AdminCategoria>("/admin/categorias/", [
    "admin-categorias",
    "categorias",
  ]);
}

export function useActualizarCategoria() {
  return useActualizarRecurso<AdminCategoria>("/admin/categorias/", [
    "admin-categorias",
    "categorias",
  ]);
}

export function useEliminarCategoria() {
  return useEliminarRecurso("/admin/categorias/", [
    "admin-categorias",
    "categorias",
  ]);
}
