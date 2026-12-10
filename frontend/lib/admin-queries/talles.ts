"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminTalle } from "@/lib/admin-types";
import type { Paginado } from "@/lib/types";
import {
  useActualizarRecurso,
  useCrearRecurso,
  useEliminarRecurso,
} from "@/lib/admin-queries/shared";

// Llamadas a API de talles
export function useAdminTalles() {
  return useQuery({
    queryKey: ["admin-talles"],
    queryFn: async () => {
      const { data } = await adminApi.get<Paginado<AdminTalle> | AdminTalle[]>(
        "/admin/talles/",
        { params: { page_size: 200 } },
      );
      return Array.isArray(data) ? data : data.results;
    },
  });
}

export function useCrearTalle() {
  return useCrearRecurso<AdminTalle>("/admin/talles/", [
    "admin-talles",
    "talles",
  ]);
}

export function useActualizarTalle() {
  return useActualizarRecurso<AdminTalle>("/admin/talles/", [
    "admin-talles",
    "talles",
  ]);
}

export function useEliminarTalle() {
  return useEliminarRecurso("/admin/talles/", ["admin-talles", "talles"]);
}
