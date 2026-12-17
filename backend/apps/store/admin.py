from django.contrib import admin

from .models import ConfiguracionTienda


@admin.register(ConfiguracionTienda)
class ConfiguracionTiendaAdmin(admin.ModelAdmin):
    list_display = (
        "tienda",
        "nombre_tienda",
        "whatsapp_numero",
        "moneda",
        "actualizada_en",
    )
    list_filter = ("tienda",)
    readonly_fields = ("actualizada_en",)
