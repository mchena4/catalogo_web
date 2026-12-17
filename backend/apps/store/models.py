from django.db import models

from apps.tenants.models import Tienda

MENSAJE_WHATSAPP_PREDETERMINADO = (
    "Hola {tienda}, quiero realizar el siguiente pedido:\n\n"
    "{productos}\n\n"
    "Total estimado: {total}\n\n"
    "Gracias."
)


class ConfiguracionTienda(models.Model):
    tienda = models.OneToOneField(
        Tienda,
        verbose_name="tienda",
        related_name="configuracion",
        on_delete=models.CASCADE,
    )
    nombre_tienda = models.CharField(
        "nombre de la tienda", max_length=120, default="Mi Tienda"
    )
    whatsapp_numero = models.CharField(
        "número de WhatsApp",
        max_length=30,
        blank=True,
        help_text=(
            "Incluí el código de país y solo dígitos. "
            "Ejemplo: 5491123456789."
        ),
    )
    whatsapp_mensaje_plantilla = models.TextField(
        "plantilla del mensaje de WhatsApp",
        default=MENSAJE_WHATSAPP_PREDETERMINADO,
        help_text=(
            "Variables disponibles: {tienda}, {productos}, {total}. "
            "El mensaje se genera automáticamente al finalizar el pedido."
        ),
    )
    email = models.EmailField("email de contacto", blank=True)
    instagram = models.CharField("Instagram", max_length=100, blank=True)
    moneda = models.CharField("moneda", max_length=3, default="ARS")
    actualizada_en = models.DateTimeField("actualizada en", auto_now=True)

    class Meta:
        verbose_name = "configuración de la tienda"
        verbose_name_plural = "configuración de la tienda"

    def __str__(self):
        return self.nombre_tienda

    @classmethod
    def cargar(cls, tienda):
        configuracion, _ = cls.objects.get_or_create(tienda=tienda)
        return configuracion
