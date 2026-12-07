"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  nombre: string;
  precio: number;
  imagen: string | null;
  talle: string | null;
  color: string | null;
  cantidad: number;
}

export type NuevoCartItem = Omit<CartItem, "key" | "cantidad">;

// Función para generar la clave única de un item en el carrito
export function cartItemKey(
  productId: number,
  talle: string | null,
  color: string | null,
) {
  return `${productId}::${talle ?? ""}::${color ?? ""}`;
}
// Función para calcular la cantidad total de items en el carrito
export function cartCount(items: CartItem[]) {
  return items.reduce((total, item) => total + item.cantidad, 0);
}

// Función para calcular el total del carrito
export function cartTotal(items: CartItem[]) {
  return items.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

// Estado del carrito y funciones para manipularlo
interface CartState {
  items: CartItem[];
  addItem: (item: NuevoCartItem, cantidad?: number) => void;
  removeItem: (key: string) => void;
  setCantidad: (key: string, cantidad: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  // Persistir el estado del carrito en localStorage
  persist(
    (set) => ({
      items: [],
      addItem: (item, cantidad = 1) =>
        set((state) => {
          // Generar la clave única del item a agregar
          const key = cartItemKey(item.productId, item.talle, item.color);
          const existente = state.items.find((i) => i.key === key);
          // Si el item ya existe en el carrito, actualizar la cantidad, sino agregarlo al carrito
          if (existente) {
            return {
              items: state.items.map((i) =>
                i.key === key
                  ? { ...i, cantidad: Math.min(i.cantidad + cantidad, 99) }
                  : i,
              ),
            };
          }
          // Si el item no existe, agregarlo al carrito con la cantidad especificada (limitada a 99)
          return {
            items: [
              ...state.items,
              { ...item, key, cantidad: Math.min(cantidad, 99) },
            ],
          };
        }),
      // Función para eliminar un item del carrito por su clave
      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      // Función para establecer la cantidad de un item en el carrito
      setCantidad: (key, cantidad) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key
              ? { ...i, cantidad: Math.max(1, Math.min(cantidad, 99)) }
              : i,
          ),
        })),
      // Función para limpiar el carrito
      clear: () => set({ items: [] }),
    }),
    {
      name: "catalogo-carrito",
      version: 1,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
