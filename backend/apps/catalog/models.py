from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q

from apps.tenants.models import Tienda

from .utils import generate_unique_slug


class Categoria(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="categorias",
        on_delete=models.CASCADE,
    )
    nombre = models.CharField("nombre", max_length=120)
    slug = models.SlugField("slug", max_length=140, blank=True)
    descripcion = models.TextField("descripción", blank=True)
    padre = models.ForeignKey(
        "self",
        verbose_name="categoría padre",
        related_name="subcategorias",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    activa = models.BooleanField("activa", default=True)
    orden = models.PositiveIntegerField("orden", default=0)
    creada_en = models.DateTimeField("creada en", auto_now_add=True)
    actualizada_en = models.DateTimeField("actualizada en", auto_now=True)

    class Meta:
        verbose_name = "categoría"
        verbose_name_plural = "categorías"
        ordering = ["orden", "nombre"]
        constraints = [
            models.UniqueConstraint(
                fields=["tienda", "slug"],
                name="categoria_slug_unico_por_tienda",
            )
        ]

    def __str__(self):
        return self.nombre

    # Generar un slug usando el nombre
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nombre)
        super().save(*args, **kwargs)


class Talle(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="talles",
        on_delete=models.CASCADE,
    )
    nombre = models.CharField("nombre", max_length=20)
    orden = models.PositiveIntegerField("orden", default=0)
    activo = models.BooleanField("activo", default=True)

    class Meta:
        verbose_name = "talle"
        verbose_name_plural = "talles"
        ordering = ["orden", "nombre"]
        constraints = [
            models.UniqueConstraint(
                fields=["tienda", "nombre"],
                name="talle_nombre_unico_por_tienda",
            )
        ]

    def __str__(self):
        return self.nombre


class Color(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="colores",
        on_delete=models.CASCADE,
    )
    nombre = models.CharField("nombre", max_length=50)
    orden = models.PositiveIntegerField("orden", default=0)
    activo = models.BooleanField("activo", default=True)

    class Meta:
        verbose_name = "color"
        verbose_name_plural = "colores"
        ordering = ["orden", "nombre"]
        constraints = [
            models.UniqueConstraint(
                fields=["tienda", "nombre"],
                name="color_nombre_unico_por_tienda",
            )
        ]

    def __str__(self):
        return self.nombre


class Ropa(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="prendas",
        on_delete=models.CASCADE,
    )
    nombre = models.CharField("nombre", max_length=200)
    slug = models.SlugField("slug", max_length=200, blank=True)
    descripcion = models.TextField("descripción", blank=True)
    precio = models.DecimalField(
        "precio",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    precio_promocional = models.DecimalField(
        "precio promocional",
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    categoria = models.ForeignKey(
        Categoria,
        verbose_name="categoría",
        related_name="prendas",
        on_delete=models.PROTECT,
    )
    disponible = models.BooleanField(
        "disponible",
        default=True,
        help_text="Indica si la prenda está disponible para la venta.",
    )
    destacado = models.BooleanField("destacado", default=False)
    orden = models.PositiveIntegerField("orden", default=0)
    creada_en = models.DateTimeField("creada en", auto_now_add=True)
    actualizada_en = models.DateTimeField("actualizada en", auto_now=True)

    class Meta:
        verbose_name = "prenda"
        verbose_name_plural = "prendas"
        ordering = ["-destacado", "orden", "nombre"]
        constraints = [
            models.UniqueConstraint(
                fields=["tienda", "slug"],
                name="ropa_slug_unico_por_tienda",
            )
        ]
        indexes = [
            models.Index(fields=["tienda", "disponible", "categoria"]),
            models.Index(fields=["tienda", "-destacado"]),
        ]

    def __str__(self):
        return self.nombre

    # Generar slug usando el nombre
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nombre)
        super().save(*args, **kwargs)

    @property
    def en_promocion(self):
        return (
            self.precio_promocional is not None
            and self.precio_promocional < self.precio
        )

    @property
    def precio_efectivo(self):
        return self.precio_promocional if self.en_promocion else self.precio

    @property
    def imagen_principal(self):
        imagenes = list(self.imagenes.all())
        if not imagenes:
            return None
        for imagen in imagenes:
            if imagen.es_principal:
                return imagen
        return imagenes[0]


# Combinacion de colores y talles
class VarianteProducto(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="variantes",
        on_delete=models.CASCADE,
    )
    ropa = models.ForeignKey(
        Ropa,
        verbose_name="prenda",
        related_name="variantes",
        on_delete=models.CASCADE,
    )
    color = models.ForeignKey(
        Color,
        verbose_name="color",
        related_name="variantes",
        on_delete=models.PROTECT,
    )
    talle = models.ForeignKey(
        Talle,
        verbose_name="talle",
        related_name="variantes",
        on_delete=models.PROTECT,
    )
    disponible = models.BooleanField("disponible", default=True)

    class Meta:
        verbose_name = "variante de prenda"
        verbose_name_plural = "variantes de prendas"
        ordering = ["color__orden", "talle__orden", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["ropa", "color", "talle"],
                name="variante_unica_por_ropa_color_talle",
            )
        ]
        indexes = [
            models.Index(fields=["tienda", "ropa", "disponible"]),
            models.Index(fields=["tienda", "color", "talle"]),
        ]

    def __str__(self):
        return f"{self.ropa} — {self.color} / {self.talle}"

    def save(self, *args, **kwargs):
        if self.ropa_id:
            self.tienda_id = self.ropa.tienda_id
        super().save(*args, **kwargs)


def ruta_imagen_producto(instance, filename):
    return f"tiendas/{instance.tienda_id}/productos/{instance.ropa_id}/{filename}"


class RopaImagen(models.Model):
    tienda = models.ForeignKey(
        Tienda,
        verbose_name="tienda",
        related_name="imagenes",
        on_delete=models.CASCADE,
    )
    ropa = models.ForeignKey(
        Ropa,
        verbose_name="prenda",
        related_name="imagenes",
        on_delete=models.CASCADE,
    )
    imagen = models.ImageField("imagen", upload_to=ruta_imagen_producto)
    alt = models.CharField("texto alternativo", max_length=200, blank=True)
    orden = models.PositiveIntegerField("orden", default=0)
    es_principal = models.BooleanField("es principal", default=False)
    creada_en = models.DateTimeField("creada en", auto_now_add=True)

    class Meta:
        verbose_name = "imagen de prenda"
        verbose_name_plural = "imágenes de prendas"
        ordering = ["-es_principal", "orden", "id"]
        indexes = [models.Index(fields=["tienda", "ropa"])]
        constraints = [
            models.UniqueConstraint(
                fields=["ropa"],
                condition=Q(es_principal=True),
                name="una_imagen_principal_por_ropa",
            )
        ]

    def __str__(self):
        return f"{self.ropa} — imagen {self.pk or 'nueva'}"

    # Guardar imagen como principal
    def save(self, *args, **kwargs):
        if self.ropa_id:
            self.tienda_id = self.ropa.tienda_id
        if self.es_principal and self.ropa_id:
            RopaImagen.objects.filter(
                ropa_id=self.ropa_id, es_principal=True
            ).exclude(pk=self.pk).update(es_principal=False)
        super().save(*args, **kwargs)
