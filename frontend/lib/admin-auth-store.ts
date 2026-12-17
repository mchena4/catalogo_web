"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// Datos del usuario
export interface AdminUser {
  id: number;
  email: string;
  nombre_completo: string;
  is_staff: boolean;
}

export interface AdminTienda {
  id: number;
  slug: string;
  nombre: string;
  rol: string;
}

// Propiedades y metodos de la autenticacion del administrador
interface AdminAuthState {
  access: string | null;
  refresh: string | null;
  user: AdminUser | null;
  tienda: AdminTienda | null;
  setSession: (session: {
    access: string;
    refresh: string;
    user: AdminUser;
    tienda: AdminTienda;
  }) => void;
  setTokens: (access: string, refresh?: string) => void;
  setUser: (user: AdminUser) => void;
  logout: () => void;
}

// Creacion del store
export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    // Sincronizar estado del localStorage para almacenar la sesion
    (set) => ({
      access: null,
      refresh: null,
      user: null,
      tienda: null,
      // Guardar sesion luego del login
      setSession: ({ access, refresh, user, tienda }) =>
        set({ access, refresh, user, tienda }),
      // Renovar tokens
      setTokens: (access, refresh) =>
        set((state) => ({ access, refresh: refresh ?? state.refresh })),
      // Guardar usuario logueado
      setUser: (user) => set({ user }),
      // Cerrar la sesion
      logout: () =>
        set({ access: null, refresh: null, user: null, tienda: null }),
    }),
    {
      name: "catalogo-admin-auth",
      // Serializar y guardar en localStorage
      partialize: (state) => ({
        access: state.access,
        refresh: state.refresh,
        user: state.user,
        tienda: state.tienda,
      }),
    },
  ),
);
