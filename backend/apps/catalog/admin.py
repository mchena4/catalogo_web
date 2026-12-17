from django.contrib import admin

from .models import Categoria, Color, Ropa, RopaImagen, Talle, VarianteProducto


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ("tienda", "nombre", "padre", "activa", "orden")
    list_filter = ("tienda", "activa", "padre")
    list_editable = ("activa", "orden")
    search_fields = ("nombre", "descripcion")
    prepopulated_fields = {"slug": ("nombre",)}
    autocomplete_fields = ("padre",)


@admin.register(Talle)
class TalleAdmin(admin.ModelAdmin):
    list_display = ("tienda", "nombre", "orden", "activo")
    list_filter = ("tienda",)
    list_editable = ("orden", "activo")
    search_fields = ("nombre",)


@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("tienda", "nombre", "orden", "activo")
    list_filter = ("tienda",)
    list_editable = ("orden", "activo")
    search_fields = ("nombre",)


class RopaImagenInline(admin.TabularInline):
    model = RopaImagen
    extra = 1
    fields = ("imagen", "alt", "orden", "es_principal")

class VarianteProductoInline(admin.TabularInline):
    model = VarianteProducto
    extra = 1
    autocomplete_fields = ("color", "talle")
    fields = ("color", "talle", "disponible")


@admin.register(Ropa)
class RopaAdmin(admin.ModelAdmin):
    list_display = (
        "tienda",
        "nombre",
        "categoria",
        "precio",
        "precio_promocional",
        "disponible",
        "destacado",
        "orden",
    )
    list_filter = (
        "tienda",
        "disponible",
        "destacado",
        "categoria",
        "variantes__color",
        "variantes__talle",
    )
    list_editable = ("disponible", "destacado", "orden")
    search_fields = ("nombre", "descripcion", "categoria__nombre")
    prepopulated_fields = {"slug": ("nombre",)}
    autocomplete_fields = ("categoria",)
    inlines = [VarianteProductoInline, RopaImagenInline]
    fieldsets = (
        (
            "Información general",
            {
                "fields": (
                    "tienda",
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
            "Publicación",
            {"fields": ("disponible", "destacado", "orden")},
        ),
    )
