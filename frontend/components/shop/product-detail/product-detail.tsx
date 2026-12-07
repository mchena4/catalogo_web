"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// Componentes del detalle del producto
import { ProductGallery } from "@/components/shop/product-detail/product-gallery";
import { ProductPurchase } from "@/components/shop/product-detail/product-purchase";
import { ProductSummary } from "@/components/shop/product-detail/product-summary";
import { ProductVariants } from "@/components/shop/product-detail/product-variants";
import { mediaUrl } from "@/lib/api";
// Hooks y tipos
import { useCartStore } from "@/lib/cart-store";
import { useConfiguracion } from "@/lib/queries";
import type { Producto } from "@/lib/types";

// Componente principal para mostrar los detalles de un producto
export function ProductDetail({ producto }: { producto: Producto }) {
  // Datos de configuración y funciones del carrito
  const { data: configuracion } = useConfiguracion();
  const addItem = useCartStore((state) => state.addItem);
  const moneda = configuracion?.moneda ?? "ARS";

  // Estados locales para manejar la selección de variantes y cantidad
  const [imagenActiva, setImagenActiva] = useState(0);
  const [talle, setTalle] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [errorSeleccion, setErrorSeleccion] = useState("");

  // Inicializar seleccion de talle y colores cuando el producto cambia
  useEffect(() => {
    setTalle(producto.talles[0]?.nombre ?? null);
    setColor(producto.colores[0]?.nombre ?? null);
    setImagenActiva(0);
    setCantidad(1);
  }, [producto]);

  // Determinar las imágenes del producto, usando la imagen principal si no hay otras
  const imagenes = producto.imagenes?.length
    ? producto.imagenes
    : producto.imagen_principal
      ? [producto.imagen_principal]
      : [];
  const imagenActual = imagenes[imagenActiva];

  // Funciones para manejar la selección de variantes y agregar al carrito
  function seleccionarTalle(valor: string) {
    setTalle(valor);
    setErrorSeleccion("");
  }

  function seleccionarColor(valor: string) {
    setColor(valor);
    setErrorSeleccion("");
  }

  function agregarAlCarrito() {
    // Comprobar seleccion de variantes
    if (producto.talles.length > 0 && !talle) {
      setErrorSeleccion("Elegí un talle para continuar.");
      return;
    }
    if (producto.colores.length > 0 && !color) {
      setErrorSeleccion("Elegí un color para continuar.");
      return;
    }
    setErrorSeleccion("");
    // Agregar el producto al carrito con la información seleccionada
    addItem(
      {
        productId: producto.id,
        slug: producto.slug,
        nombre: producto.nombre,
        precio: Number(producto.precio_efectivo),
        imagen: mediaUrl(
          imagenActual?.imagen ?? producto.imagen_principal?.imagen ?? null,
        ),
        talle,
        color,
      },
      cantidad,
    );
    setAgregado(true);
    setTimeout(() => setAgregado(false), 3500);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Volver al catálogo */}
      <Link
        href="/catalogo"
        className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      {/* Galeria de imagenes del producto */}
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery
          imagenes={imagenes}
          nombre={producto.nombre}
          disponible={producto.disponible}
          activa={imagenActiva}
          onSelect={setImagenActiva}
        />

        {/* Información del producto */}
        <div className="flex flex-col">
          <ProductSummary producto={producto} moneda={moneda} />

          {/* Variantes del producto */}
          <ProductVariants
            talles={producto.talles}
            colores={producto.colores}
            talle={talle}
            color={color}
            onTalleChange={seleccionarTalle}
            onColorChange={seleccionarColor}
          />

          {/* Compra del producto */}
          <ProductPurchase
            disponible={producto.disponible}
            cantidad={cantidad}
            errorSeleccion={errorSeleccion}
            agregado={agregado}
            onCantidadChange={setCantidad}
            onAgregar={agregarAlCarrito}
          />
        </div>
      </div>
    </div>
  );
}
