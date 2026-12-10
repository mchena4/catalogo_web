"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminImagen } from "@/lib/admin-types";
import type { Paginado } from "@/lib/types";
import { invalidar } from "@/lib/admin-queries/shared";

// Llamadas a API de imagenes
export function useAdminImagenes(productoId: number) {
  return useQuery({
    queryKey: ["admin-imagenes", productoId],
    queryFn: async () => {
      const { data } = await adminApi.get<
        AdminImagen[] | Paginado<AdminImagen>
      >(`/admin/productos/${productoId}/imagenes/`);
      return Array.isArray(data) ? data : data.results;
    },
    enabled: Boolean(productoId),
  });
}

function invalidarImagenes(qc: QueryClient, productoId: number) {
  invalidar(qc, [
    "admin-imagenes",
    "admin-producto",
    "admin-productos",
    "productos",
    "producto",
  ]);
  void qc.invalidateQueries({ queryKey: ["admin-imagenes", productoId] });
}

export function useSubirImagenes(productoId: number) {
  const qc = useQueryClient();
  return useMutation<
    { creadas: AdminImagen[]; errores?: unknown },
    unknown,
    File[]
  >({
    mutationFn: async (files) => {
      const form = new FormData();
      for (const file of files) form.append("imagenes", file);
      const { data } = await adminApi.post<{
        creadas: AdminImagen[];
        errores?: unknown;
      }>(`/admin/productos/${productoId}/imagenes/`, form);
      return data;
    },
    onSuccess: () => invalidarImagenes(qc, productoId),
  });
}

export function useEliminarImagen(productoId: number) {
  const qc = useQueryClient();
  return useMutation<void, unknown, number>({
    mutationFn: async (imagenId) => {
      await adminApi.delete(`/admin/imagenes/${imagenId}/`);
    },
    onSuccess: () => invalidarImagenes(qc, productoId),
  });
}

export function useMarcarImagenPrincipal(productoId: number) {
  const qc = useQueryClient();
  return useMutation<AdminImagen, unknown, number>({
    mutationFn: async (imagenId) => {
      const { data } = await adminApi.patch<AdminImagen>(
        `/admin/imagenes/${imagenId}/`,
        { es_principal: true },
      );
      return data;
    },
    onSuccess: () => invalidarImagenes(qc, productoId),
  });
}

export function useReordenarImagenes(productoId: number) {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, AdminImagen[]>({
    mutationFn: async (imagenes) => {
      const { data } = await adminApi.post("/admin/imagenes/reordenar/", {
        imagenes: imagenes.map((imagen, orden) => ({
          id: imagen.id,
          orden,
        })),
      });
      return data;
    },
    onSuccess: () => invalidarImagenes(qc, productoId),
  });
}
