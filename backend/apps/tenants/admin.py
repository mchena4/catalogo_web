from django.contrib import admin

from .models import Tienda, TiendaUsuario


class TiendaUsuarioInline(admin.TabularInline):
    model = TiendaUsuario
    extra = 1
    autocomplete_fields = ("usuario",)
    fields = ("usuario", "rol", "activo")


@admin.register(Tienda)
class TiendaAdmin(admin.ModelAdmin):
    list_display = ("nombre", "slug", "dominio_personalizado", "activo")
    list_filter = ("activo",)
    search_fields = ("nombre", "slug", "dominio_personalizado")
    prepopulated_fields = {"slug": ("nombre",)}
    inlines = [TiendaUsuarioInline]


@admin.register(TiendaUsuario)
class TiendaUsuarioAdmin(admin.ModelAdmin):
    list_display = ("tienda", "usuario", "rol", "activo")
    list_filter = ("tienda", "rol", "activo")
    search_fields = ("tienda__nombre", "usuario__email")
    autocomplete_fields = ("tienda", "usuario")
