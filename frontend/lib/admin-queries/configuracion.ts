"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "@/lib/admin-api";
import type { AdminConfiguracion } from "@/lib/admin-types";
import { invalidar } from "@/lib/admin-queries/shared";

// Llamadas a API de configuracion de la tienda
export function useAdminConfiguracion() {
  return useQuery({
    queryKey: ["admin-configuracion"],
    queryFn: async () => {
      const { data } = await adminApi.get<AdminConfiguracion>(
        "/admin/configuracion/",
      );
      return data;
    },
  });
}

export function useActualizarConfiguracion() {
  const qc = useQueryClient();
  return useMutation<AdminConfiguracion, unknown, unknown>({
    mutationFn: async (payload) => {
      const { data } = await adminApi.patch<AdminConfiguracion>(
        "/admin/configuracion/",
        payload,
      );
      return data;
    },
    onSuccess: () => invalidar(qc, ["admin-configuracion", "configuracion"]),
  });
}
