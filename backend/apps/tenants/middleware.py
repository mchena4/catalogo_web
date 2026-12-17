from django.conf import settings
from django.http import JsonResponse

from .models import Tienda


class TenantMiddleware:
    """Resuelve la tienda activa para las rutas de API."""

    def __init__(self, get_response):
        self.get_response = get_response
        # Dominio principal
        self.root_domain = getattr(
            settings, "TENANT_ROOT_DOMAIN", "lvh.me"
        ).strip(".").lower()
        # Header que identifica la tienda
        self.header_name = getattr(
            settings, "TENANT_HEADER", "X-Tenant-Slug"
        )
        # Subdominios reservados
        self.reserved = set(
            getattr(
                settings,
                "TENANT_RESERVED_SUBDOMAINS",
                ["www", "api", "media", "admin"],
            )
        )

    def __call__(self, request):
        request.tienda = None

        # Ignorar ruta API y devolver request
        if not request.path.startswith("/api/"):
            return self.get_response(request)

        # Ignorar ruta api/health o CORS    
        if request.method == "OPTIONS" or request.path == "/api/health/":
            return self.get_response(request)

        hostname = request.get_host().split(":")[0].strip(".").lower()
        # Leer header tenant-slug
        slug_header = (
            request.headers.get(self.header_name) or ""
        ).strip().lower()
        # Revisar subdominio
        slug_host = self._slug_desde_host(hostname)

        # Verificar que la peticion por header y subdominio sea de la misma tienda
        if slug_header and slug_host and slug_header != slug_host:
            return self._no_encontrada()

        # Buscar tienda por slug
        slug = slug_header or slug_host
        if slug:
            tienda = Tienda.objects.filter(slug=slug, activo=True).first()
        else:
            tienda = Tienda.objects.filter(
                dominio_personalizado=hostname, activo=True
            ).first()

        # Si no se encuentra una tienda activa, devolver 404
        if tienda is None:
            return self._no_encontrada()

        # Guarda instancia de la tienda en la request
        request.tienda = tienda
        return self.get_response(request)

    def _slug_desde_host(self, hostname):
        # Validar dominio
        if not hostname.endswith(f".{self.root_domain}"):
            return ""
        # Obtener subdominio
        slug = hostname[: -(len(self.root_domain) + 1)]
        # Verificar que no este en subdominios reservados
        if not slug or "." in slug or slug in self.reserved:
            return ""
        return slug

    # Mensaje not found
    def _no_encontrada(self):
        return JsonResponse(
            {"detail": "Tienda no encontrada."},
            status=404,
        )
