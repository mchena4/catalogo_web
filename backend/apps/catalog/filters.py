from django_filters import rest_framework as filters

from .models import Ropa

# Filtros para la lista de ropa
class RopaFilter(filters.FilterSet):
    categoria = filters.NumberFilter(field_name="categoria_id")
    categoria_slug = filters.CharFilter(field_name="categoria__slug")
    color = filters.NumberFilter(field_name="colores__id")
    talle = filters.NumberFilter(field_name="talles__id")
    disponible = filters.BooleanFilter(field_name="disponible")
    destacado = filters.BooleanFilter(field_name="destacado")
    precio_min = filters.NumberFilter(field_name="precio", lookup_expr="gte")
    precio_max = filters.NumberFilter(field_name="precio", lookup_expr="lte")

    class Meta:
        model = Ropa
        fields = []
