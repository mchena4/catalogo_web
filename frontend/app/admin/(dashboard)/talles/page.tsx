"use client";

import { SimpleEntityManager } from "@/components/admin/simple-entity-manager";
import {
  useActualizarTalle,
  useAdminTalles,
  useCrearTalle,
  useEliminarTalle,
} from "@/lib/admin-queries/talles";
import type { EntidadSimplePayload } from "@/lib/admin-types";

export default function AdminTallesPage() {
  // Datos y funciones para administrar talles
  const { data, isLoading } = useAdminTalles();
  const crear = useCrearTalle();
  const actualizar = useActualizarTalle();
  const eliminar = useEliminarTalle();

  // Panel de administracion de talles
  return (
    <SimpleEntityManager
      titulo="Talles"
      descripcion="Definí los talles que podés asignar a los productos."
      singular="Talle"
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
