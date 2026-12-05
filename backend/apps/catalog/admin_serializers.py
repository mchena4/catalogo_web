from rest_framework import serializers

from .models import Categoria, Color, Ropa, RopaImagen, Talle
from .serializers import RopaImagenSerializer


class CategoriaAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = (
            "id",
            "nombre",
            "slug",
            "descripcion",
            "padre",
            "activa",
            "orden",
            "creada_en",
            "actualizada_en",
        )
        read_only_fields = ("id", "slug", "creada_en", "actualizada_en")

    def validate_padre(self, padre):
        if padre is None or self.instance is None:
            return padre
        if padre.pk == self.instance.pk:
            raise serializers.ValidationError(
                "Una categoría no puede ser padre de sí misma."
            )
        ancestro = padre
        while ancestro is not None:
            if ancestro.pk == self.instance.pk:
                raise serializers.ValidationError(
                    "La jerarquía de categorías generaría un ciclo."
                )
            ancestro = ancestro.padre
        return padre


class TalleAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Talle
        fields = ("id", "nombre", "orden", "activo")
        read_only_fields = ("id",)


class ColorAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = ("id", "nombre", "orden", "activo")
        read_only_fields = ("id",)


class RopaAdminSerializer(serializers.ModelSerializer):
    categoria = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all()
    )
    talles = serializers.PrimaryKeyRelatedField(
        queryset=Talle.objects.all(), many=True, required=False
    )
    colores = serializers.PrimaryKeyRelatedField(
        queryset=Color.objects.all(), many=True, required=False
    )
    imagenes = RopaImagenSerializer(many=True, read_only=True)
    imagen_principal = serializers.SerializerMethodField()
    en_promocion = serializers.BooleanField(read_only=True)
    precio_efectivo = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = Ropa
        fields = (
            "id",
            "nombre",
            "slug",
            "descripcion",
            "precio",
            "precio_promocional",
            "precio_efectivo",
            "en_promocion",
            "categoria",
            "talles",
            "colores",
            "disponible",
            "destacado",
            "orden",
            "imagenes",
            "imagen_principal",
            "creada_en",
            "actualizada_en",
        )
        read_only_fields = (
            "id",
            "slug",
            "creada_en",
            "actualizada_en",
        )

    def get_imagen_principal(self, obj):
        imagen = obj.imagen_principal
        if imagen is None:
            return None
        return RopaImagenSerializer(imagen, context=self.context).data

    # Validar que el precio promocional sea menor al precio normal
    def validate(self, attrs):
        precio = attrs.get("precio", getattr(self.instance, "precio", None))
        promocional = attrs.get(
            "precio_promocional",
            getattr(self.instance, "precio_promocional", None),
        )
        if (
            precio is not None
            and promocional is not None
            and promocional >= precio
        ):
            raise serializers.ValidationError(
                {
                    "precio_promocional": (
                        "El precio promocional debe ser menor al precio."
                    )
                }
            )
        return attrs


class RopaImagenAdminSerializer(serializers.ModelSerializer):
    MAX_TAMANIO = 5 * 1024 * 1024
    TIPOS_PERMITIDOS = {"image/jpeg", "image/png", "image/webp"}

    class Meta:
        model = RopaImagen
        fields = ("id", "ropa", "imagen", "alt", "orden", "es_principal")
        read_only_fields = ("id",)
        extra_kwargs = {"imagen": {"required": True}}

    # Validar que la imagen no supere los 5 MB y que sea JPG, PNG o WEBP
    def validate_imagen(self, imagen):
        if imagen.size > self.MAX_TAMANIO:
            raise serializers.ValidationError(
                "La imagen no puede superar los 5 MB."
            )
        content_type = getattr(imagen, "content_type", "")
        if content_type and content_type not in self.TIPOS_PERMITIDOS:
            raise serializers.ValidationError(
                "Formato no permitido. Usá JPG, PNG o WEBP."
            )
        return imagen
