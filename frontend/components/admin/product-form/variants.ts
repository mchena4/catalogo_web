import type {
  AdminProducto,
  AdminTalle,
  AdminVarianteColor,
} from "@/lib/admin-types";

export type MatrizVariantes = Record<number, Record<number, boolean>>;

// Matriz para crear variantes de colores y talles
export function crearMatrizVariantes(
  producto: AdminProducto | null | undefined,
): MatrizVariantes {
  const matriz: MatrizVariantes = {};
  if (!producto) return matriz;

  // Por cada variante de un producto, agregar color y un talle
  for (const grupo of producto.variantes) {
    matriz[grupo.color] = {};
    for (const item of grupo.talles) {
      matriz[grupo.color][item.talle] = item.disponible;
    }
  }
  return matriz;
}

// Seleccionar color en el panel de administracion
export function alternarColorEnMatriz(
  actuales: MatrizVariantes,
  colorId: number,
  talles: AdminTalle[],
): MatrizVariantes {
  // Limpiar talles actuales
  const siguientes = { ...actuales };
  if (siguientes[colorId]) {
    delete siguientes[colorId];
    return siguientes;
  }

  // Obtener talles disponibles del color
  const tallesDelColor: Record<number, boolean> = {};
  for (const talle of talles) {
    tallesDelColor[talle.id] = true;
  }
  siguientes[colorId] = tallesDelColor;
  return siguientes;
}

// Seleccionar talle dentro de un color
export function alternarTalleEnMatriz(
  actuales: MatrizVariantes,
  colorId: number,
  talleId: number,
): MatrizVariantes {
  return {
    ...actuales,
    [colorId]: {
      ...actuales[colorId],
      [talleId]: !actuales[colorId]?.[talleId],
    },
  };
}

// Crear variantes de color y talle
export function crearVariantesPayload(
  coloresSeleccionados: number[],
  talles: AdminTalle[],
  variantes: MatrizVariantes,
): AdminVarianteColor[] {
  // Mapear colores junto con los talles y disponibilidad por cada color
  return coloresSeleccionados.map((colorId) => ({
    color: colorId,
    talles: talles.map((talle) => ({
      talle: talle.id,
      disponible: Boolean(variantes[colorId]?.[talle.id]),
    })),
  }));
}

// Controlar que haya colores sin talles seleccionados
export function hayColorSinTalleDisponible(
  variantes: AdminVarianteColor[],
): boolean {
  return variantes.some(
    (grupo) => !grupo.talles.some((talle) => talle.disponible),
  );
}
