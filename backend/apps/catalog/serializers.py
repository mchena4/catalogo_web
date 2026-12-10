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

# Lista de productos
class RopaListSerializer(serializers.ModelSerializer):
    categoria = CategoriaResumenSerializer(read_only=True)
    talles = serializers.SerializerMethodField()
    colores = serializers.SerializerMethodField()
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

    def get_talles(self, obj):
        talles = []
        vistos = set()
        for variante in obj.variantes.all():
            if (
                not variante.disponible
                or variante.talle_id in vistos
            ):
                continue
            vistos.add(variante.talle_id)
            talles.append(variante.talle)
        return TalleSerializer(talles, many=True, context=self.context).data

    def get_colores(self, obj):
        colores = []
        vistos = set()
        for variante in obj.variantes.all():
            if (
                not variante.disponible
                or variante.color_id in vistos
            ):
                continue
            vistos.add(variante.color_id)
            colores.append(variante.color)
        return ColorSerializer(colores, many=True, context=self.context).data

# Detalle de producto
class RopaDetailSerializer(RopaListSerializer):
    categoria = CategoriaSerializer(read_only=True)
    imagenes = RopaImagenSerializer(many=True, read_only=True)
    variantes = serializers.SerializerMethodField()

    class Meta(RopaListSerializer.Meta):
        fields = RopaListSerializer.Meta.fields + (
            "imagenes",
            "variantes",
        )
        read_only_fields = fields

    # Variantes de color y talle
    def get_variantes(self, obj):
        grupos = {}
        for variante in obj.variantes.all():
            if not variante.disponible:
                continue
            grupo = grupos.setdefault(
                variante.color_id,
                {
                    "color": ColorSerializer(
                        variante.color, context=self.context
                    ).data,
                    "talles": [],
                },
            )
            grupo["talles"].append(
                TalleSerializer(variante.talle, context=self.context).data
            )
        return list(grupos.values())
