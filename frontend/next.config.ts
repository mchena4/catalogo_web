import type { NextConfig } from "next";

// Obtener origen de la URL
const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
).origin;
const { hostname, port, protocol } = new URL(apiOrigin);
// URL para obtener archivos /media desde servidor
const mediaInternalUrl = (process.env.MEDIA_INTERNAL_URL ?? apiOrigin).replace(
  /\/$/,
  "",
);

// Autorizar rutas /media/
const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: protocol.replace(":", "") as "http" | "https",
    hostname,
    port: port || undefined,
    pathname: "/media/**",
  },
];

// Autorizar rutas de bucket R2 para permitir renderizado de las imagenes
const mediaPublicUrl = process.env.NEXT_PUBLIC_MEDIA_URL?.trim();
if (mediaPublicUrl) {
  const mediaOrigin = new URL(mediaPublicUrl);
  const esMismoOrigen =
    mediaOrigin.hostname === hostname &&
    mediaOrigin.port === port &&
    mediaOrigin.protocol === protocol;

  if (!esMismoOrigen) {
    remotePatterns.push({
      protocol: mediaOrigin.protocol.replace(":", "") as "http" | "https",
      hostname: mediaOrigin.hostname,
      port: mediaOrigin.port || undefined,
      pathname: "/**",
    });
  }
}

// Proxy inverso para /media/
const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
  async rewrites() {
    return [
      {
        source: "/media/:path*",
        destination: `${mediaInternalUrl}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
