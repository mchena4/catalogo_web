"use client";

import { SimpleEntityManager } from "@/components/admin/simple-entity-manager";
import {
  useActualizarColor,
  useAdminColores,
  useCrearColor,
  useEliminarColor,
} from "@/lib/admin-queries/colores";
import type { EntidadSimplePayload } from "@/lib/admin-types";

export default function AdminColoresPage() {
  // Datos y funciones para colores
  const { data, isLoading } = useAdminColores();
  const crear = useCrearColor();
  const actualizar = useActualizarColor();
  const eliminar = useEliminarColor();

  return (
    // Panel de administracion de colores
    <SimpleEntityManager
      titulo="Colores"
      descripcion="Administrá los colores disponibles para las variantes."
      singular="Color"
      items={data}
      isLoading={isLoading}
      onSave={(payload: EntidadSimplePayload, id?: number) =>
        id
          ? actualizar.mutateAsync({ id, payload })
          : crear.mutateAsync(payload)
      }
      onDelete={(id) => eliminar.mutateAsync(id)}
    />
  );
}
