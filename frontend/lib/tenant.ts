const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_TENANT_ROOT_DOMAIN ?? "lvh.me")
  .trim()
  .replace(/^\.+|\.+$/g, "")
  .toLowerCase();

const DEFAULT_TENANT_SLUG = (
  process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG ?? "default"
)
  .trim()
  .toLowerCase();

const EXPLICIT_TENANT_SLUG = (process.env.NEXT_PUBLIC_TENANT_SLUG ?? "")
  .trim()
  .toLowerCase();

const SUBDOMINIOS_RESERVADOS = new Set(["www", "api", "media", "admin", "app"]);

// Extraer el slug del tenant desde un subdominio del dominio principal
export function tenantSlugDesdeHost(hostname: string) {
  const host = hostname.split(":")[0].trim().replace(/\.+$/, "").toLowerCase();
  if (!host.endsWith(`.${ROOT_DOMAIN}`)) return null;

  const slug = host.slice(0, -(ROOT_DOMAIN.length + 1));
  if (!slug || slug.includes(".") || SUBDOMINIOS_RESERVADOS.has(slug)) {
    return null;
  }
  return slug;
}

// Resolver el tenant actual: variable explicita, subdominio o fallback local
export function getTenantSlug() {
  if (EXPLICIT_TENANT_SLUG) return EXPLICIT_TENANT_SLUG;

  if (typeof window !== "undefined") {
    const slug = tenantSlugDesdeHost(window.location.hostname);
    if (slug) return slug;
  }

  return DEFAULT_TENANT_SLUG;
}
