from rest_framework import serializers

from .models import ConfiguracionTienda

# Configuración pública de la tienda
class ConfiguracionPublicaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConfiguracionTienda
        fields = (
            "nombre_tienda",
            "whatsapp_numero",
            "whatsapp_mensaje_plantilla",
            "email",
            "instagram",
            "moneda",
        )
        read_only_fields = fields
