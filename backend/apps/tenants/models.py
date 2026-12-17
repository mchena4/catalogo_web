from django.conf import settings
from django.db import models


class Tienda(models.Model):
    nombre = models.CharField("nombre", max_length=120)
    slug = models.SlugField("subdominio", max_length=80, unique=True)
    dominio_personalizado = models.CharField(
        "dominio personalizado",
        max_length=255,
        unique=True,
        null=True,
        blank=True,
    )
    activo = models.BooleanField("activa", default=True)
    creada_en = models.DateTimeField("creada en", auto_now_add=True)
    actualizada_en = models.DateTimeField("actualizada en", auto_now=True)

    class Meta:
        verbose_name = "tienda"
        verbose_name_plural = "tiendas"
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class TiendaUsuario(models.Model):
    ROL_PROPIETARIO = "owner"
    ROL_ADMIN = "admin"
    ROLES = (
        (ROL_PROPIETARIO, "Propietario"),
        (ROL_ADMIN, "Administrador"),
    )

    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="miembros",
        on_delete=models.CASCADE,
    )
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="usuario",
        related_name="membresias_tienda",
        on_delete=models.CASCADE,
    )
    rol = models.CharField("rol", max_length=20, choices=ROLES, default=ROL_ADMIN)
    activo = models.BooleanField("activo", default=True)
    creada_en = models.DateTimeField("creada en", auto_now_add=True)

    class Meta:
        verbose_name = "miembro de tienda"
        verbose_name_plural = "miembros de tiendas"
        constraints = [
            models.UniqueConstraint(
                fields=["tienda", "usuario"],
                name="miembro_unico_por_tienda_usuario",
            )
        ]
        ordering = ["tienda", "usuario"]

    def __str__(self):
        return f"{self.usuario} — {self.tienda}"
