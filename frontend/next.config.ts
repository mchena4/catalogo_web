import type { NextConfig } from "next";

const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
).origin;
const { hostname, port, protocol } = new URL(apiOrigin);
const mediaInternalUrl = (
  process.env.MEDIA_INTERNAL_URL ?? apiOrigin
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: protocol.replace(":", "") as "http" | "https",
        hostname,
        port: port || undefined,
        pathname: "/media/**",
      },
    ],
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
