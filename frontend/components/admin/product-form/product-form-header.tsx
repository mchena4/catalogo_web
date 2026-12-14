import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";

// Id del producto que recibe la funcion
interface ProductFormHeaderProps {
  productoId: number | null;
}

// Funcion que muestra mensaje segun se esta editando o agregando un producto
export function ProductFormHeader({ productoId }: ProductFormHeaderProps) {
  return (
    <div>
      <Link
        href="/admin/productos"
        className="mb-3 inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Productos
      </Link>
      <PageHeader
        title={productoId ? "Editar producto" : "Nuevo producto"}
        description={
          productoId
            ? "Actualizá la información, variantes e imágenes."
            : "Completá los datos y guardá para poder subir imágenes."
        }
      />
    </div>
  );
}
