from django.db.models import Q
from django_filters import rest_framework as filters

from .models import Ropa


class RopaFilter(filters.FilterSet):
    categoria = filters.NumberFilter(field_name="categoria_id")
    categoria_slug = filters.CharFilter(field_name="categoria__slug")
    color = filters.NumberFilter(method="filtrar_variante_noop")
    talle = filters.NumberFilter(method="filtrar_variante_noop")
    disponible = filters.BooleanFilter(field_name="disponible")
    destacado = filters.BooleanFilter(field_name="destacado")
    precio_min = filters.NumberFilter(field_name="precio", lookup_expr="gte")
    precio_max = filters.NumberFilter(field_name="precio", lookup_expr="lte")

    class Meta:
        model = Ropa
        fields = []

    def filtrar_variante_noop(self, queryset, name, value):
        return queryset

    # Filtrado por combinacion de color y talle
    def filter_queryset(self, queryset):
        queryset = super().filter_queryset(queryset)
        color = self.form.cleaned_data.get("color")
        talle = self.form.cleaned_data.get("talle")
        if color is None and talle is None:
            return queryset

        filtro = Q(variantes__disponible=True)
        if color is not None:
            filtro &= Q(variantes__color_id=color)
        if talle is not None:
            filtro &= Q(variantes__talle_id=talle)

        return queryset.filter(filtro).distinct()
