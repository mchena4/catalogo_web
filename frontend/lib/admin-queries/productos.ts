"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminProducto } from "@/lib/admin-types";
import type { Paginado } from "@/lib/types";
import { invalidar } from "@/lib/admin-queries/shared";

// Llamadas a API de productos
export interface AdminProductosParams {
  page?: number;
  page_size?: number;
  search?: string;
  categoria?: number;
  disponible?: boolean;
  ordering?: string;
}

function limpiarParams(params: AdminProductosParams) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, valor]) => valor !== undefined && valor !== "" && valor !== null,
    ),
  );
}

export function useAdminProductos(params: AdminProductosParams) {
  return useQuery({
    queryKey: ["admin-productos", params],
    queryFn: async () => {
      const { data } = await adminApi.get<Paginado<AdminProducto>>(
        "/admin/productos/",
        { params: limpiarParams(params) },
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useAdminProducto(id: number | null) {
  return useQuery({
    queryKey: ["admin-producto", id],
    queryFn: async () => {
      const { data } = await adminApi.get<AdminProducto>(
        `/admin/productos/${id}/`,
      );
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useCrearProducto() {
  const qc = useQueryClient();
  return useMutation<AdminProducto, unknown, unknown>({
    mutationFn: async (payload) => {
      const { data } = await adminApi.post<AdminProducto>(
        "/admin/productos/",
        payload,
      );
      return data;
    },
    onSuccess: () =>
      invalidar(qc, ["admin-productos", "productos", "admin-producto"]),
  });
}

export function useActualizarProducto(id: number) {
  const qc = useQueryClient();
  return useMutation<AdminProducto, unknown, unknown>({
    mutationFn: async (payload) => {
      const { data } = await adminApi.patch<AdminProducto>(
        `/admin/productos/${id}/`,
        payload,
      );
      return data;
    },
    onSuccess: () =>
      invalidar(qc, [
        "admin-productos",
        "admin-producto",
        "productos",
        "producto",
      ]),
  });
}

export function useEliminarProducto() {
  const qc = useQueryClient();
  return useMutation<void, unknown, number>({
    mutationFn: async (id) => {
      await adminApi.delete(`/admin/productos/${id}/`);
    },
    onSuccess: () =>
      invalidar(qc, ["admin-productos", "productos", "admin-producto"]),
  });
}

export function useToggleProducto() {
  const qc = useQueryClient();
  return useMutation<
    AdminProducto,
    unknown,
    { id: number; campo: "disponible" | "destacado" }
  >({
    mutationFn: async ({ id, campo }) => {
      const { data } = await adminApi.post<AdminProducto>(
        `/admin/productos/${id}/toggle-${campo}/`,
      );
      return data;
    },
    onSuccess: () =>
      invalidar(qc, ["admin-productos", "admin-producto", "productos"]),
  });
}
