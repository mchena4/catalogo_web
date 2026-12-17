from rest_framework import filters, viewsets

from apps.tenants.mixins import TenantScopedMixin

from .filters import RopaFilter
from .models import Categoria, Color, Ropa, Talle
from .pagination import ProductoPagination
from .serializers import (
    CategoriaSerializer,
    ColorSerializer,
    RopaDetailSerializer,
    RopaListSerializer,
    TalleSerializer,
)

class CategoriaViewSet(TenantScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Categoria.objects.filter(activa=True).select_related("padre")
    serializer_class = CategoriaSerializer
    lookup_field = "slug"
    pagination_class = None
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre", "descripcion"]

class TalleViewSet(TenantScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Talle.objects.filter(activo=True)
    serializer_class = TalleSerializer
    pagination_class = None


class ColorViewSet(TenantScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Color.objects.filter(activo=True)
    serializer_class = ColorSerializer
    pagination_class = None


class RopaViewSet(TenantScopedMixin, viewsets.ReadOnlyModelViewSet):
    # Queryset con categoria, talle, color e imagenes
    queryset = (
        Ropa.objects.filter(categoria__activa=True)
        .select_related("categoria")
        .prefetch_related(
            "variantes__color",
            "variantes__talle",
            "imagenes",
        )
        .distinct()
    )
    # Configuración de filtros, paginación y búsqueda
    lookup_field = "slug"
    filterset_class = RopaFilter
    pagination_class = ProductoPagination
    search_fields = ["nombre", "descripcion", "categoria__nombre"]
    ordering_fields = [
        "nombre",
        "precio",
        "precio_promocional",
        "creada_en",
        "destacado",
        "orden",
    ]
    ordering = ["-destacado", "orden", "nombre"]

    def get_serializer_class(self):
        # Serializer de detalle si es retrieve
        if self.action == "retrieve":
            return RopaDetailSerializer
        # Serializer de lista si es list
        return RopaListSerializer
