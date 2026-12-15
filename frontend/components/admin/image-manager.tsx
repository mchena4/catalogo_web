"use client";

import { useRef, useState } from "react";

import { mensajeError } from "@/lib/admin-api";
import {
  useAdminImagenes,
  useEliminarImagen,
  useMarcarImagenPrincipal,
  useReordenarImagenes,
  useSubirImagenes,
} from "@/lib/admin-queries/imagenes";
import { ImageGrid } from "@/components/admin/image-manager/image-grid";
import { ImageUploadControls } from "@/components/admin/image-manager/image-upload-controls";
import {
  mensajeErroresSubida,
  validarArchivos,
} from "@/components/admin/image-manager/utils";

// Funcion que maneja las acciones sobre las imagenes de un producto
export function ImageManager({ productoId }: { productoId: number }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Obtener imagenes
  const { data: imagenes, isLoading } = useAdminImagenes(productoId);

  // Acciones
  const subir = useSubirImagenes(productoId);
  const eliminar = useEliminarImagen(productoId);
  const marcarPrincipal = useMarcarImagenPrincipal(productoId);
  const reordenar = useReordenarImagenes(productoId);

  // Imagenes ordenadas por orden de aparicion
  const ordenadas = [...(imagenes ?? [])].sort((a, b) => a.orden - b.orden);

  // Borrar seleccion de imagenes
  const limpiarSeleccion = () => {
    setArchivos([]);
    if (inputRef.current) inputRef.current.value = "";
  };

  // Seleccionar archivos que se van a subir
  const seleccionarArchivos = (lista: File[]) => {
    if (lista.length === 0) {
      setArchivos([]);
      return;
    }

    // Validacion de archivos
    const problema = validarArchivos(lista);
    if (problema) {
      setError(problema);
      limpiarSeleccion();
      return;
    }

    // Limpiar errores y guardar archivos
    setError(null);
    setArchivos(lista);
  };

  // Subida de imagenes
  const subirArchivos = async () => {
    if (archivos.length === 0) return;
    setError(null);

    try {
      // Subir imagenes y borrar archivos en seleccion
      const resultado = await subir.mutateAsync(archivos);
      setError(mensajeErroresSubida(resultado.errores));
      limpiarSeleccion();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Eliminar imagen
  const quitar = async (id: number) => {
    if (!window.confirm("¿Eliminar esta imagen?")) return;
    setError(null);
    try {
      await eliminar.mutateAsync(id);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Marcar imagen como principal
  const principal = async (id: number) => {
    setError(null);
    try {
      await marcarPrincipal.mutateAsync(id);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Editar orden de aparicion de una imagen
  const mover = async (index: number, direccion: -1 | 1) => {
    const destino = index + direccion;
    if (destino < 0 || destino >= ordenadas.length) return;
    // Editar posicion de la imagen seleccionada y ordenar imagenes
    const siguiente = [...ordenadas];
    [siguiente[index], siguiente[destino]] = [
      siguiente[destino],
      siguiente[index],
    ];
    setError(null);
    // Reordenar imagenes segun la edicion
    try {
      await reordenar.mutateAsync(siguiente);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
      {/* Acciones para subir una imagen */}
      <ImageUploadControls
        inputRef={inputRef}
        archivos={archivos}
        subiendo={subir.isPending}
        onSeleccionar={seleccionarArchivos}
        onSubir={subirArchivos}
      />

      {/* Mensaje de error */}
      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Galeria de imagenes */}
      <ImageGrid
        imagenes={ordenadas}
        isLoading={isLoading}
        reordenando={reordenar.isPending}
        marcandoPrincipal={marcarPrincipal.isPending}
        eliminando={eliminar.isPending}
        onMover={mover}
        onPrincipal={principal}
        onEliminar={quitar}
      />
    </section>
  );
}
