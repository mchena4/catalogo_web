"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { mensajeError } from "@/lib/admin-api";
import { useAdminCategorias } from "@/lib/admin-queries/categorias";
import { useAdminColores } from "@/lib/admin-queries/colores";
import {
  useActualizarProducto,
  useAdminProducto,
  useCrearProducto,
} from "@/lib/admin-queries/productos";
import { useAdminTalles } from "@/lib/admin-queries/talles";
import {
  productoAdminSchema,
  type ProductoAdminValues,
} from "@/lib/admin-schemas";
import type { ProductoPayload } from "@/lib/admin-types";
import { secondaryButtonClass } from "@/components/admin/field";
import { ImageManager } from "@/components/admin/image-manager";
import { ProductFormHeader } from "@/components/admin/product-form/product-form-header";
import { ProductInfoSection } from "@/components/admin/product-form/product-info-section";
import { ProductPublicationPanel } from "@/components/admin/product-form/product-publication-panel";
import { ProductVariantsSection } from "@/components/admin/product-form/product-variants-section";
import {
  alternarColorEnMatriz,
  alternarTalleEnMatriz,
  crearMatrizVariantes,
  crearVariantesPayload,
  hayColorSinTalleDisponible,
  type MatrizVariantes,
} from "@/components/admin/product-form/variants";

// Valores inciales del form de agregar producto
const valoresIniciales: ProductoAdminValues = {
  nombre: "",
  descripcion: "",
  precio: "",
  precio_promocional: "",
  categoria: "",
  disponible: true,
  destacado: false,
  orden: 0,
};

// Formulario para agregar/editar un producto
export function ProductoForm({ productoId }: { productoId: number | null }) {
  // Estados del form
  const router = useRouter();
  const [variantes, setVariantes] = useState<MatrizVariantes>({});
  const [error, setError] = useState<string | null>(null);
  const [errorVariantes, setErrorVariantes] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  const inicializado = useRef<number | null>(null);

  // Datos de productos, categorias, talles y colores
  const { data: producto, isLoading } = useAdminProducto(productoId);
  const { data: categorias } = useAdminCategorias();
  const { data: talles } = useAdminTalles();
  const { data: colores } = useAdminColores();
  // Acciones
  const crear = useCrearProducto();
  const actualizar = useActualizarProducto(productoId ?? 0);

  // Control de errores del form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductoAdminValues>({
    resolver: zodResolver(productoAdminSchema),
    defaultValues: valoresIniciales,
  });

  // Volver a pedir datos cuando se resetea la informacion del form o se cambia el producto
  useEffect(() => {
    // Verificar que se este editando el mismo producto
    if (!producto || inicializado.current === producto.id) return;
    inicializado.current = producto.id;
    // Resetear los datos
    reset({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: String(Number(producto.precio)),
      precio_promocional: producto.precio_promocional
        ? String(Number(producto.precio_promocional))
        : "",
      categoria: String(producto.categoria),
      disponible: producto.disponible,
      destacado: producto.destacado,
      orden: producto.orden,
    });
    // Resetear variantes de color y talles
    setVariantes(crearMatrizVariantes(producto));
    setErrorVariantes(null);
  }, [producto, reset]);

  const coloresSeleccionados = Object.keys(variantes).map(Number);
  const guardando = isSubmitting || crear.isPending || actualizar.isPending;

  // Mostrar talles segun el color seleccionado
  const alternarColor = (colorId: number) => {
    setErrorVariantes(null);
    setVariantes((actuales) =>
      alternarColorEnMatriz(actuales, colorId, talles ?? []),
    );
  };

  // Seleccionar talle en un color
  const alternarTalle = (colorId: number, talleId: number) => {
    setErrorVariantes(null);
    setVariantes((actuales) =>
      alternarTalleEnMatriz(actuales, colorId, talleId),
    );
  };

  // Guardar form
  const onSubmit = async (values: ProductoAdminValues) => {
    setError(null);
    setErrorVariantes(null);
    setGuardado(false);

    // Verificar que haya minimo 1 color seleccionado
    if (!coloresSeleccionados.length) {
      setErrorVariantes("Seleccioná al menos un color para el producto.");
      return;
    }
    // Verificar que haya minimo 1 talle seleccionado
    if (!talles?.length) {
      setErrorVariantes(
        "Cargá al menos un talle antes de guardar el producto.",
      );
      return;
    }

    // Datos para crear nueva variante
    const variantesPayload = crearVariantesPayload(
      coloresSeleccionados,
      talles,
      variantes,
    );

    // Verificar que cada color tenga un talle disponible
    if (hayColorSinTalleDisponible(variantesPayload)) {
      setErrorVariantes("Cada color debe tener al menos un talle disponible.");
      return;
    }

    // Datos para crear/editar producto
    const payload: ProductoPayload = {
      nombre: values.nombre.trim(),
      descripcion: values.descripcion.trim(),
      precio: values.precio.trim(),
      precio_promocional: values.precio_promocional.trim() || null,
      categoria: Number(values.categoria),
      variantes: variantesPayload,
      disponible: values.disponible,
      destacado: values.destacado,
      orden: values.orden,
    };

    try {
      // Actualizar producto
      if (productoId) {
        await actualizar.mutateAsync(payload);
        setGuardado(true);
      } else {
        // Crear producto y mostrar detalle
        const creado = await crear.mutateAsync(payload);
        router.replace(`/admin/productos/${creado.id}`);
      }
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Estado de carga
  if (productoId && isLoading) {
    return <p className="text-sm text-neutral-500">Cargando producto…</p>;
  }

  // Mensaje de Not found
  if (productoId && !producto && !isLoading) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-neutral-500">No encontramos ese producto.</p>
        <Link href="/admin/productos" className={secondaryButtonClass}>
          Volver a productos
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <ProductFormHeader productoId={productoId} />

      {/* Formulario de producto */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            {/* Informacion del producto */}
            <ProductInfoSection register={register} errors={errors} />

            {/* Seccion de variantes de colores y talles */}
            <ProductVariantsSection
              colores={colores}
              talles={talles}
              variantes={variantes}
              incompleto={producto?.incompleto}
              errorVariantes={errorVariantes}
              onAlternarColor={alternarColor}
              onAlternarTalle={alternarTalle}
            />

            {/* Renderizar imagenes si hay producto */}
            {productoId ? (
              <ImageManager productoId={productoId} />
            ) : (
              <p className="rounded-xl border border-dashed border-neutral-300 bg-white px-5 py-6 text-sm text-neutral-500">
                Las imágenes se administran después de guardar el producto.
              </p>
            )}
          </div>

          {/* Seccion de acciones y publicacion del producto */}
          <ProductPublicationPanel
            categorias={categorias}
            register={register}
            errors={errors}
            error={error}
            guardado={guardado}
            guardando={guardando}
            productoId={productoId}
            slug={producto?.slug}
          />
        </div>
      </form>
    </div>
  );
}
