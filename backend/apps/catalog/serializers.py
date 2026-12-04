from rest_framework import serializers

from .models import Categoria, Color, Ropa, RopaImagen, Talle


class CategoriaResumenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ("id", "nombre", "slug")


class CategoriaSerializer(serializers.ModelSerializer):
    padre = CategoriaResumenSerializer(read_only=True)

    class Meta:
        model = Categoria
        fields = ("id", "nombre", "slug", "descripcion", "padre", "orden")


class TalleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Talle
        fields = ("id", "nombre", "orden")


class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = ("id", "nombre", "orden")


class RopaImagenSerializer(serializers.ModelSerializer):
    class Meta:
        model = RopaImagen
        fields = ("id", "imagen", "alt", "orden", "es_principal")
        read_only_fields = fields


class RopaListSerializer(serializers.ModelSerializer):
    categoria = CategoriaResumenSerializer(read_only=True)
    talles = TalleSerializer(many=True, read_only=True)
    colores = ColorSerializer(many=True, read_only=True)
    en_promocion = serializers.BooleanField(read_only=True)
    precio_efectivo = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    imagen_principal = serializers.SerializerMethodField()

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
            "imagen_principal",
        )
        read_only_fields = fields

    def get_imagen_principal(self, obj):
        imagen = obj.imagen_principal
        if imagen is None:
            return None
        return RopaImagenSerializer(imagen, context=self.context).data


class RopaDetailSerializer(RopaListSerializer):
    categoria = CategoriaSerializer(read_only=True)
    imagenes = RopaImagenSerializer(many=True, read_only=True)

    class Meta(RopaListSerializer.Meta):
        fields = RopaListSerializer.Meta.fields + ("imagenes",)
        read_only_fields = fields
