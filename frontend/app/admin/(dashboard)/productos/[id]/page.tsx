"use client";

import { useParams } from "next/navigation";

import { ProductoForm } from "@/components/admin/product-form";

export default function EditarProductoPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  // Verificar id
  if (!Number.isFinite(id)) {
    return <p className="text-sm text-neutral-500">Producto inválido.</p>;
  }

  // Mostrar form de producto
  return <ProductoForm productoId={id} />;
}
