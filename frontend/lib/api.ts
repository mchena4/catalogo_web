import axios from "axios";

import { getTenantSlug } from "@/lib/tenant";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Identificar la tienda en cada request publica
api.interceptors.request.use((config) => {
  config.headers["X-Tenant-Slug"] = getTenantSlug();
  return config;
});

const MEDIA_PATH = "/media/";

function rutaMediaAbsoluta(path: string) {
  try {
    const url = new URL(path);
    return url.pathname.startsWith(MEDIA_PATH) ? url.pathname : null;
  } catch {
    return null;
  }
}

export function mediaUrl(path?: string | null) {
  if (!path) return null;
  // Las imágenes de la API se resuelven por el proxy /media de Next.
  const rutaMedia = rutaMediaAbsoluta(path);
  if (rutaMedia) return rutaMedia;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return path;
  if (path.startsWith("media/")) return `/${path}`;
  return `${MEDIA_PATH}${path.replace(/^\/+/, "")}`;
}
