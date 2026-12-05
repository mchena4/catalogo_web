import re

from rest_framework import serializers

from .models import ConfiguracionTienda


class ConfiguracionAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConfiguracionTienda
        fields = (
            "nombre_tienda",
            "whatsapp_numero",
            "whatsapp_mensaje_plantilla",
            "email",
            "instagram",
            "moneda",
            "actualizada_en",
        )
        read_only_fields = ("actualizada_en",)

    # Validar que tenga al menos 8 digitas y que sean numeros
    def validate_whatsapp_numero(self, numero):
        if not numero:
            return ""
        normalizado = re.sub(r"\D", "", numero)
        if len(normalizado) < 8:
            raise serializers.ValidationError(
                "Ingresá el número con código de país (mínimo 8 dígitos)."
            )
        return normalizado
