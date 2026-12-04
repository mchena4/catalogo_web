from django.contrib import admin

from .models import Categoria, Color, Ropa, RopaImagen, Talle


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ("nombre", "padre", "activa", "orden")
    list_filter = ("activa", "padre")
    list_editable = ("activa", "orden")
    search_fields = ("nombre", "descripcion")
    prepopulated_fields = {"slug": ("nombre",)}
    autocomplete_fields = ("padre",)


@admin.register(Talle)
class TalleAdmin(admin.ModelAdmin):
    list_display = ("nombre", "orden", "activo")
    list_editable = ("orden", "activo")
    search_fields = ("nombre",)


@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("nombre", "codigo_hex", "orden", "activo")
    list_editable = ("codigo_hex", "orden", "activo")
    search_fields = ("nombre",)


class RopaImagenInline(admin.TabularInline):
    model = RopaImagen
    extra = 1
    fields = ("imagen", "alt", "orden", "es_principal")


@admin.register(Ropa)
class RopaAdmin(admin.ModelAdmin):
    list_display = (
        "nombre",
        "categoria",
        "precio",
        "precio_promocional",
        "disponible",
        "destacado",
        "orden",
    )
    list_filter = ("disponible", "destacado", "categoria", "talles", "colores")
    list_editable = ("disponible", "destacado", "orden")
    search_fields = ("nombre", "descripcion", "categoria__nombre")
    prepopulated_fields = {"slug": ("nombre",)}
    autocomplete_fields = ("categoria",)
    filter_horizontal = ("talles", "colores")
    inlines = [RopaImagenInline]
    fieldsets = (
        (
            "Información general",
            {
                "fields": (
                    "nombre",
                    "slug",
                    "descripcion",
                    "categoria",
                )
            },
        ),
        (
            "Precio",
            {"fields": ("precio", "precio_promocional")},
        ),
        (
            "Variantes",
            {"fields": ("talles", "colores")},
        ),
        (
            "Publicación",
            {"fields": ("disponible", "destacado", "orden")},
        ),
    )
