// Formatos de imagen aceptados
export const TIPOS_PERMITIDOS = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
// Tamanio maximo de la imagen
export const TAMANIO_MAXIMO = 5 * 1024 * 1024;

export function validarArchivos(lista: File[]): string | null {
  // Validar que haya archivos
  if (lista.length === 0) return null;

  // Controlar formatos no permitidos y archivos que superan el tamanio permitido
  const noPermitidos = lista.filter(
    (archivo) => !TIPOS_PERMITIDOS.has(archivo.type),
  );
  const demasiadoGrandes = lista.filter(
    (archivo) => archivo.size > TAMANIO_MAXIMO,
  );
  const problemas: string[] = [];

  // Mensajes de validacion
  if (noPermitidos.length > 0) {
    problemas.push("Solo se permiten archivos JPG, PNG o WEBP.");
  }
  if (demasiadoGrandes.length > 0) {
    problemas.push("Cada imagen debe pesar como máximo 5 MB.");
  }

  // Devolver errores
  return problemas.length > 0 ? problemas.join(" ") : null;
}

// Mostrar mensajes de error al subir imagen
export function mensajeErroresSubida(errores: unknown) {
  if (!errores) return null;
  // Recorrer tipos de errores y almacenarlos como mensajes
  const mensajes: string[] = [];
  if (Array.isArray(errores)) {
    for (const item of errores) {
      if (typeof item === "string") {
        mensajes.push(item);
      } else if (item && typeof item === "object") {
        for (const valor of Object.values(item)) {
          if (Array.isArray(valor)) {
            mensajes.push(
              ...valor.filter(
                (mensaje): mensaje is string => typeof mensaje === "string",
              ),
            );
          } else if (typeof valor === "string") {
            mensajes.push(valor);
          }
        }
      }
    }
  }
  // Mostrar mensajes
  return mensajes.length
    ? `Algunas imágenes no se pudieron subir: ${mensajes.join(" ")}`
    : "Algunas imágenes no se pudieron subir.";
}
