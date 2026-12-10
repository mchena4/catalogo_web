"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";

// Invalidar cache segun las keys para volver a pedir los datos
export function invalidar(qc: QueryClient, keys: string[]) {
  for (const key of keys) {
    void qc.invalidateQueries({ queryKey: [key] });
  }
}

// Actualizar cache segun POST, PATCH O DELETE de un objeto

export function useCrearRecurso<T>(path: string, keys: string[]) {
  const qc = useQueryClient();
  return useMutation<T, unknown, unknown>({
    mutationFn: async (payload) => {
      const { data } = await adminApi.post<T>(path, payload);
      return data;
    },
    onSuccess: () => invalidar(qc, keys),
  });
}

export function useActualizarRecurso<T>(basePath: string, keys: string[]) {
  const qc = useQueryClient();
  return useMutation<T, unknown, { id: number; payload: unknown }>({
    mutationFn: async ({ id, payload }) => {
      const { data } = await adminApi.patch<T>(`${basePath}${id}/`, payload);
      return data;
    },
    onSuccess: () => invalidar(qc, keys),
  });
}

export function useEliminarRecurso(basePath: string, keys: string[]) {
  const qc = useQueryClient();
  return useMutation<void, unknown, number>({
    mutationFn: async (id) => {
      await adminApi.delete(`${basePath}${id}/`);
    },
    onSuccess: () => invalidar(qc, keys),
  });
}
