from django.db import transaction
from rest_framework import serializers

from .models import (
    Categoria,
    Color,
    Ropa,
    RopaImagen,
    Talle,
    VarianteProducto,
)
from .serializers import RopaImagenSerializer

# Categorias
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

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        tienda = self.context.get("tienda")
        if tienda is not None:
            self.fields["padre"].queryset = Categoria.objects.filter(
                tienda=tienda
            )

    # Validar jerarquia de sub categorias y categoria padre
    def validate_padre(self, padre):
        tienda = self.context.get("tienda")
        if padre is not None and tienda is not None and padre.tienda_id != tienda.pk:
            raise serializers.ValidationError(
                "La categoría padre debe pertenecer a la misma tienda."
            )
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

# Talle en panel de administracion
class TalleAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Talle
        fields = ("id", "nombre", "orden", "activo")
        read_only_fields = ("id",)

# Color en panel de administracion
class ColorAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = ("id", "nombre", "orden", "activo")
        read_only_fields = ("id",)

# Combinacion de talles en panel de administracion
class VarianteTalleAdminSerializer(serializers.Serializer):
    talle = serializers.PrimaryKeyRelatedField(queryset=Talle.objects.all())
    disponible = serializers.BooleanField(default=True)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        tienda = self.context.get("tienda")
        if tienda is not None:
            self.fields["talle"].queryset = Talle.objects.filter(tienda=tienda)

# Combinacion de color en el panel de administracion
class VarianteColorAdminSerializer(serializers.Serializer):
    color = serializers.PrimaryKeyRelatedField(queryset=Color.objects.all())
    talles = VarianteTalleAdminSerializer(many=True, allow_empty=False)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        tienda = self.context.get("tienda")
        if tienda is not None:
            self.fields["color"].queryset = Color.objects.filter(tienda=tienda)

    # Validar que no se repita un talle y que cada color tenga un talle seleccionado
    def validate_talles(self, talles):
        ids = [item["talle"].pk for item in talles]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError(
                "No se puede repetir un talle dentro del mismo color."
            )
        if not any(item.get("disponible", True) for item in talles):
            raise serializers.ValidationError(
                "Cada color debe tener al menos un talle disponible."
            )
        return talles

# Ropa en panel de administracion
class RopaAdminSerializer(serializers.ModelSerializer):
    categoria = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all()
    )
    variantes = VarianteColorAdminSerializer(
        many=True, write_only=True, required=False, allow_empty=False
    )
    incompleto = serializers.SerializerMethodField()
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
            "variantes",
            "incompleto",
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

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        tienda = self.context.get("tienda")
        if tienda is not None:
            self.fields["categoria"].queryset = Categoria.objects.filter(
                tienda=tienda
            )

    # Imagen principal
    def get_imagen_principal(self, obj):
        imagen = obj.imagen_principal
        if imagen is None:
            return None
        return RopaImagenSerializer(imagen, context=self.context).data

    # 
    def get_incompleto(self, obj):
        variantes = list(obj.variantes.all())
        if not variantes:
            return True
        disponibles_por_color = {}
        for variante in variantes:
            disponibles_por_color.setdefault(variante.color_id, []).append(
                variante.disponible
            )
        return any(
            not any(disponibles)
            for disponibles in disponibles_por_color.values()
        )

    # Validar que no se repite un color 
    def validate_variantes(self, variantes):
        colores = [grupo["color"].pk for grupo in variantes]
        if len(colores) != len(set(colores)):
            raise serializers.ValidationError(
                "No se puede repetir un color en las variantes."
            )
        return variantes

    # Validar que se agrego minimo un color y un talle  
    def _validar_variantes_existentes(self, ropa):
        variantes = list(ropa.variantes.all())
        if not variantes:
            return [
                "Agregá al menos un color con un talle disponible."
            ]

        disponibles_por_color = {}
        for variante in variantes:
            disponibles_por_color.setdefault(variante.color_id, []).append(
                variante.disponible
            )
        if any(
            not any(disponibles)
            for disponibles in disponibles_por_color.values()
        ):
            return ["Cada color debe tener al menos un talle disponible."]
        return []

    # Guardar combinacion de colores y talles
    def _guardar_variantes(self, ropa, variantes):
        nuevas = []
        for grupo in variantes:
            for item in grupo["talles"]:
                nuevas.append(
                    VarianteProducto(
                        tienda=ropa.tienda,
                        ropa=ropa,
                        color=grupo["color"],
                        talle=item["talle"],
                        disponible=item.get("disponible", True),
                    )
                )
        VarianteProducto.objects.bulk_create(nuevas)

    # Mostrar variantes por producto
    def _serializar_variantes(self, obj):
        grupos = {}
        for variante in obj.variantes.all():
            grupo = grupos.setdefault(
                variante.color_id,
                {"color": variante.color_id, "talles": []},
            )
            grupo["talles"].append(
                {
                    "talle": variante.talle_id,
                    "disponible": variante.disponible,
                }
            )
        return list(grupos.values())

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["variantes"] = self._serializar_variantes(instance)
        return data

    # Crear producto
    def create(self, validated_data):
        variantes = validated_data.pop("variantes", None)
        with transaction.atomic():
            ropa = super().create(validated_data)
            self._guardar_variantes(ropa, variantes)
        return ropa

    # Actualizar producto
    def update(self, instance, validated_data):
        variantes = validated_data.pop("variantes", None)
        with transaction.atomic():
            ropa = super().update(instance, validated_data)
            if variantes is not None:
                ropa.variantes.all().delete()
                self._guardar_variantes(ropa, variantes)
        return ropa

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

        if "variantes" not in attrs:
            if self.instance is None:
                raise serializers.ValidationError(
                    {
                        "variantes": (
                            "Agregá al menos un color con un talle disponible."
                        )
                    }
                )
            errores = self._validar_variantes_existentes(self.instance)
            if errores:
                raise serializers.ValidationError({"variantes": errores})

        return attrs

# Imagenes de un producto desde el panel de administracion
class RopaImagenAdminSerializer(serializers.ModelSerializer):
    MAX_TAMANIO = 5 * 1024 * 1024
    TIPOS_PERMITIDOS = {"image/jpeg", "image/png", "image/webp"}

    class Meta:
        model = RopaImagen
        fields = ("id", "ropa", "imagen", "alt", "orden", "es_principal")
        read_only_fields = ("id",)
        extra_kwargs = {"imagen": {"required": True}}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        tienda = self.context.get("tienda")
        if tienda is not None:
            self.fields["ropa"].queryset = Ropa.objects.filter(tienda=tienda)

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
