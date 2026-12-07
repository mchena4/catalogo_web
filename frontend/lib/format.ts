export function formatPrecio(precio: string | number, moneda = "ARS") {
  // Convertir el precio a número y formatearlo como moneda
  const valor = typeof precio === "number" ? precio : Number(precio);
  if (Number.isNaN(valor)) return "";
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: moneda,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(valor);
  } catch {
    return `$${valor.toLocaleString("es-AR")}`;
  }
}
