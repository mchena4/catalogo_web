"use client";

import { CategoryManager } from "@/components/admin/category-manager";
import {
  useActualizarCategoria,
  useAdminCategorias,
  useCrearCategoria,
  useEliminarCategoria,
} from "@/lib/admin-queries/categorias";
import type { CategoriaPayload } from "@/lib/admin-types";

export default function AdminCategoriasPage() {
  // Datos y funciones de categorias
  const { data, isLoading } = useAdminCategorias();
  const crear = useCrearCategoria();
  const actualizar = useActualizarCategoria();
  const eliminar = useEliminarCategoria();

  return (
    // Panel de administracion de categorias
    <CategoryManager
      categorias={data}
      isLoading={isLoading}
      onSave={(payload: CategoriaPayload, id?: number) =>
        id
          ? actualizar.mutateAsync({ id, payload })
          : crear.mutateAsync(payload)
      }
      onDelete={(id) => eliminar.mutateAsync(id)}
    />
  );
}
