import type { AdminImagen } from "@/lib/admin-types";
import { ImageCard } from "@/components/admin/image-manager/image-card";

// Datos que recibe la galeria de imagenes
interface ImageGridProps {
  imagenes: AdminImagen[];
  isLoading: boolean;
  reordenando: boolean;
  marcandoPrincipal: boolean;
  eliminando: boolean;
  onMover: (index: number, direccion: -1 | 1) => void;
  onPrincipal: (id: number) => void;
  onEliminar: (id: number) => void;
}

// Galeria de imagenes
export function ImageGrid({
  imagenes,
  isLoading,
  reordenando,
  marcandoPrincipal,
  eliminando,
  onMover,
  onPrincipal,
  onEliminar,
}: ImageGridProps) {
  // Mensaje de carga
  if (isLoading) {
    return <p className="mt-6 text-sm text-neutral-500">Cargando imágenes…</p>;
  }

  // Mensaje si no hay imagenes cargadas
  if (imagenes.length === 0) {
    return (
      <p className="mt-6 rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-500">
        Este producto todavía no tiene imágenes.
      </p>
    );
  }

  // Mapear imagenes y mostrarlas con una ImageCard
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {imagenes.map((imagen, index) => (
        <ImageCard
          key={imagen.id}
          imagen={imagen}
          index={index}
          total={imagenes.length}
          reordenando={reordenando}
          marcandoPrincipal={marcandoPrincipal}
          eliminando={eliminando}
          onMover={onMover}
          onPrincipal={onPrincipal}
          onEliminar={onEliminar}
        />
      ))}
    </div>
  );
}
