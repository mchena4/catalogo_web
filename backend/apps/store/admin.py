from django.contrib import admin

from .models import ConfiguracionTienda


@admin.register(ConfiguracionTienda)
class ConfiguracionTiendaAdmin(admin.ModelAdmin):
    list_display = ("nombre_tienda", "whatsapp_numero", "moneda", "actualizada_en")
    readonly_fields = ("actualizada_en",)

    def has_add_permission(self, request):
        return not ConfiguracionTienda.objects.exists()
