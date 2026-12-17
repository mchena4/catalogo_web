import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { API_URL } from "@/lib/api";
import {
  useAdminAuthStore,
  type AdminTienda,
  type AdminUser,
} from "@/lib/admin-auth-store";
import { getTenantSlug } from "@/lib/tenant";

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const adminApi = axios.create({ baseURL: API_URL });

// El token pertenece a una tienda; usar su slug luego del login
function slugDeSesion() {
  return useAdminAuthStore.getState().tienda?.slug ?? getTenantSlug();
}

// Inyectar access token y tienda en los headers
adminApi.interceptors.request.use((config) => {
  const { access } = useAdminAuthStore.getState();
  config.headers["X-Tenant-Slug"] = slugDeSesion();
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

// Promesa compartida para peticiones concurrentes
let refrescoEnCurso: Promise<string | null> | null = null;

// Actualizar el access token con un POST de un refresh token
async function refrescarAccessToken() {
  const { refresh, tienda } = useAdminAuthStore.getState();
  if (!refresh) return null;
  try {
    const { data } = await axios.post<{ access: string; refresh?: string }>(
      `${API_URL}/auth/token/refresh/`,
      { refresh },
      {
        headers: { "X-Tenant-Slug": tienda?.slug ?? getTenantSlug() },
      },
    );
    useAdminAuthStore.getState().setTokens(data.access, data.refresh);
    return data.access;
  } catch {
    return null;
  }
}

// Interceptores de respuesta
adminApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const esLogin = original?.url?.includes("/auth/token");
    // Acceso no autorizado / Token vencido
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !esLogin
    ) {
      original._retry = true;
      // Refrescar token
      if (!refrescoEnCurso) {
        refrescoEnCurso = refrescarAccessToken().finally(() => {
          refrescoEnCurso = null;
        });
      }
      // Reemplazar access token en los headers
      const token = await refrescoEnCurso;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return adminApi(original);
      }
      // Si no se renueva la sesion del token, hacer logout y redirigir al login
      useAdminAuthStore.getState().logout();
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/admin/login")
      ) {
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(error);
  },
);

// Devolver datos del usuario y obtener los tokens (access, refresh)
export async function loginAdmin(email: string, password: string) {
  const { data } = await axios.post<{
    access: string;
    refresh: string;
    user: AdminUser;
    tienda: AdminTienda;
  }>(
    `${API_URL}/auth/token/`,
    { email, password },
    { headers: { "X-Tenant-Slug": getTenantSlug() } },
  );
  return data;
}

// Normalizar distintos mensajes de error
export function mensajeError(error: unknown) {
  if (axios.isAxiosError(error)) {
    // Acceso no autorizado
    if (error.response?.status === 401) {
      return "Email o contraseña incorrectos.";
    }
    const data = error.response?.data;
    // Retornar texto que proviene del backend
    if (typeof data === "string" && data) return data;

    // Errores tipo objeto del backend
    if (data && typeof data === "object") {
      const registro = data as Record<string, unknown>;
      // Objeto detail
      if (typeof registro.detail === "string") return registro.detail;
      // Errores de validacion con campo y mensaje
      const primero = Object.entries(registro)[0];
      if (primero) {
        const [campo, valor] = primero;
        const mensaje = Array.isArray(valor) ? valor[0] : valor;
        if (typeof mensaje === "string") return `${campo}: ${mensaje}`;
      }
    }
  }
  // Error generico
  return "Ocurrió un error inesperado. Intentá de nuevo.";
}
