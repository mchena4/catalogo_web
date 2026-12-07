export interface CatalogoInitial {
  search: string;
  categoria: string;
  talle: string;
  color: string;
  disponible: boolean;
  ordering: string;
  page: number;
}

export interface Filtros {
  search: string;
  categoria: string;
  talle: string;
  color: string;
  disponible: boolean;
  ordering: string;
}

export const CATALOGO_PAGE_SIZE = 12;

export const ORDENAMIENTOS = [
  { value: "", label: "Relevancia" },
  { value: "-creada_en", label: "Más nuevos" },
  { value: "precio", label: "Menor precio" },
  { value: "-precio", label: "Mayor precio" },
  { value: "nombre", label: "Nombre A-Z" },
];

export const FILTROS_VACIOS: Filtros = {
  search: "",
  categoria: "",
  talle: "",
  color: "",
  disponible: false,
  ordering: "",
};

export function hayFiltrosActivos(filtros: Filtros) {
  return (
    Boolean(filtros.search) ||
    Boolean(filtros.categoria) ||
    Boolean(filtros.talle) ||
    Boolean(filtros.color) ||
    filtros.disponible ||
    Boolean(filtros.ordering)
  );
}
