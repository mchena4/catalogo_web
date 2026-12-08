import type { CartItem } from "@/lib/cart-store";
import { formatPrecio } from "@/lib/format";

export interface PedidoItem {
  id: number;
  nombre: string;
  cantidad: number;
  precio: number;
  talle: string | null;
  color: string | null;
}

// Productos dentro del pedido
export interface PedidoPayload {
  items: PedidoItem[];
}

const MAX_ITEMS = 100;
const MAX_TEXTO = 200;

// Verificar cantidad de texto
function texto(valor: unknown) {
  return typeof valor === "string" ? valor.slice(0, MAX_TEXTO) : "";
}

// Funcion para serializar productos a Base64
function aBase64Url(valor: string) {
  const bytes = new TextEncoder().encode(valor);
  let binario = "";
  bytes.forEach((byte) => {
    binario += String.fromCharCode(byte);
  });
  return btoa(binario)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Reconstruir productos desde base64
function desdeBase64Url(valor: string) {
  const base64 = valor.replace(/-/g, "+").replace(/_/g, "/");
  const relleno = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "=",
  );
  const binario = atob(relleno);
  const bytes = Uint8Array.from(binario, (caracter) => caracter.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// Normalizar item de pedido
function normalizarItem(valor: unknown): PedidoItem | null {
  if (!valor || typeof valor !== "object") return null;
  const item = valor as Record<string, unknown>;
  const id = Number(item.id);
  const cantidad = Number(item.cantidad);
  const precio = Number(item.precio);
  const nombre = texto(item.nombre);

  // Comprobar atributos
  if (!Number.isInteger(id) || id <= 0) return null;
  if (!nombre) return null;
  if (!Number.isFinite(precio) || precio < 0) return null;
  if (!Number.isInteger(cantidad) || cantidad < 1) return null;

  // Devolver informacion del pedido
  return {
    id,
    nombre,
    cantidad: Math.min(cantidad, 99),
    precio,
    talle: texto(item.talle) || null,
    color: texto(item.color) || null,
  };
}

// Codificar pedido con productos a base64
export function codificarPedido(items: CartItem[]) {
  const payload: PedidoPayload = {
    items: items.slice(0, MAX_ITEMS).map((item) => ({
      id: item.productId,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precio: item.precio,
      talle: item.talle,
      color: item.color,
    })),
  };
  return aBase64Url(JSON.stringify(payload));
}

// Decodificar pedido con productos desde base64
export function decodificarPedido(valor: string | null): PedidoPayload | null {
  if (!valor) return null;
  try {
    const data = JSON.parse(desdeBase64Url(valor));
    if (!data || !Array.isArray(data.items)) return null;
    const items = data.items
      .slice(0, MAX_ITEMS)
      .map(normalizarItem)
      .filter((item: PedidoItem | null): item is PedidoItem => item !== null);
    if (items.length === 0) return null;
    return { items };
  } catch {
    return null;
  }
}

// Pedido desde la URL
export function urlPedido(items: CartItem[]) {
  return `/pedido?p=${codificarPedido(items)}`;
}

// Obtener productos desde el carrito
export function itemsDesdeCarrito(items: CartItem[]): PedidoItem[] {
  return items.map((item) => ({
    id: item.productId,
    nombre: item.nombre,
    cantidad: item.cantidad,
    precio: item.precio,
    talle: item.talle,
    color: item.color,
  }));
}

// Calcular precio total del pedido
export function totalPedido(items: PedidoItem[]) {
  return items.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

// Construir mensaje que se va a enviar por Whatsapp
export function construirMensaje({
  items,
  plantilla,
  tienda,
  moneda = "ARS",
}: {
  items: PedidoItem[];
  plantilla: string;
  tienda: string;
  moneda?: string;
}) {
  // Informacion de los productos
  const lineas = items.map((item) => {
    const variantes = [
      item.talle ? `Talle ${item.talle}` : null,
      item.color ? `Color ${item.color}` : null,
    ].filter(Boolean);
    const detalle = variantes.length ? ` (${variantes.join(", ")})` : "";
    const subtotal = formatPrecio(item.precio * item.cantidad, moneda);
    return `- ${item.nombre}${detalle} x${item.cantidad}: ${subtotal}`;
  });

  // Valor total
  const total = formatPrecio(totalPedido(items), moneda);

  //Plantilla base del mensaje
  const base =
    plantilla?.trim() ||
    "Hola {tienda}, quiero realizar el siguiente pedido:\n\n{productos}\n\nTotal estimado: {total}";

  // Reemplazar plantilla con valores reales de la configuracion de la tienda
  let mensaje = base
    .replaceAll("{tienda}", tienda)
    .replaceAll("{productos}", lineas.join("\n"))
    .replaceAll("{total}", total);

  // Si no se incluyen productos, solo mostrar el total
  if (!base.includes("{productos}")) {
    mensaje += `\n\n${lineas.join("\n")}\nTotal estimado: ${total}`;
  }

  return mensaje;
}

// Redirigir a Whatsapp con el mensaje codificado por URL
export function construirWhatsappUrl(numero: string, mensaje: string) {
  const digitos = numero.replace(/\D/g, "");
  if (!digitos) return null;
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
}
