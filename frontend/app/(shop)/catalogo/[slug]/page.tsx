"use client";

import { useParams } from "next/navigation";

import { ProductDetail } from "@/components/shop/product-detail/product-detail";
import { ProductDetailSkeleton } from "@/components/shop/product-detail/product-detail-skeleton";
import { ProductNotFound } from "@/components/shop/product-detail/product-not-found";
import { useProducto } from "@/lib/queries";

export default function ProductoPage() {
  // Obtener el slug del producto desde los parámetros de la URL
  const { slug } = useParams<{ slug: string }>();
  const { data: producto, isLoading, isError } = useProducto(slug);

  // Estado de carga de producto
  if (isLoading) return <ProductDetailSkeleton />;
  // Estado de error o producto no encontrado
  if (isError || !producto) return <ProductNotFound />;

  // Mostrar detalles del producto si se encuentra
  return <ProductDetail producto={producto} />;
}
