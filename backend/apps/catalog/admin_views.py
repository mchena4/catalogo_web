from django.db.models import ProtectedError
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from apps.tenants.mixins import TenantScopedMixin
from apps.tenants.permissions import IsTenantAdmin

from .admin_serializers import (
    CategoriaAdminSerializer,
    ColorAdminSerializer,
    RopaAdminSerializer,
    RopaImagenAdminSerializer,
    TalleAdminSerializer,
)
from .filters import RopaFilter
from .models import Categoria, Color, Ropa, RopaImagen, Talle
from .pagination import ProductoPagination
from .serializers import RopaImagenSerializer

# Categoria desde el panel de administracion
class AdminCategoriaViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    queryset = Categoria.objects.select_related("padre").all()
    serializer_class = CategoriaAdminSerializer
    permission_classes = [IsTenantAdmin]
    pagination_class = None
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre", "descripcion"]

    # Sobrescribir el método destroy para manejar la excepción ProtectedError
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {
                    "detail": (
                        "No se puede eliminar la categoría porque tiene "
                        "productos asociados."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

# Talle desde el panel de administracion
class AdminTalleViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    queryset = Talle.objects.all()
    serializer_class = TalleAdminSerializer
    permission_classes = [IsTenantAdmin]
    pagination_class = None
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre"]

    # Eliminar talle 
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            # No eliminar talle si esta en combinaciones de productos existentes
            return Response(
                {
                    "detail": (
                        "No se puede eliminar el talle porque tiene "
                        "variantes de productos asociadas."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

# Color desde el panel de administracion
class AdminColorViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    queryset = Color.objects.all()
    serializer_class = ColorAdminSerializer
    permission_classes = [IsTenantAdmin]
    pagination_class = None
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre"]

    # Eliminar color 
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            # No eliminar color si esta en combinaciones de productos existentes
            return Response(
                {
                    "detail": (
                        "No se puede eliminar el color porque tiene "
                        "variantes de productos asociadas."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


# Ropa desde el panel de administracion
class AdminRopaViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    queryset = (
        Ropa.objects.select_related("categoria")
        .prefetch_related(
            "variantes__color",
            "variantes__talle",
            "imagenes",
        )
        .all()
    )
    serializer_class = RopaAdminSerializer
    permission_classes = [IsTenantAdmin]
    pagination_class = ProductoPagination
    filterset_class = RopaFilter
    search_fields = ["nombre", "descripcion", "categoria__nombre"]
    ordering_fields = [
        "nombre",
        "precio",
        "precio_promocional",
        "creada_en",
        "actualizada_en",
        "destacado",
        "disponible",
        "orden",
    ]
    ordering = ["-destacado", "orden", "nombre"]

    # Seleccionar producto como disponible o no disponible
    @action(detail=True, methods=["post"], url_path="toggle-disponible")
    def toggle_disponible(self, request, pk=None):
        ropa = self.get_object()
        ropa.disponible = not ropa.disponible
        ropa.save(update_fields=["disponible", "actualizada_en"])
        serializer = self.get_serializer(ropa)
        return Response(serializer.data)

    # Seleccionar producto como destacado o no destacado
    @action(detail=True, methods=["post"], url_path="toggle-destacado")
    def toggle_destacado(self, request, pk=None):
        ropa = self.get_object()
        ropa.destacado = not ropa.destacado
        ropa.save(update_fields=["destacado", "actualizada_en"])
        serializer = self.get_serializer(ropa)
        return Response(serializer.data)

    # Administrar imágenes del producto
    @action(
        detail=True,
        methods=["get", "post"],
        url_path="imagenes",
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def imagenes(self, request, pk=None):
        ropa = self.get_object()

        # Obtener imágenes del producto
        if request.method == "GET":
            serializer = RopaImagenSerializer(
                ropa.imagenes.all(), many=True, context=self.get_serializer_context()
            )
            return Response(serializer.data)

        # Subir imágenes
        archivos = request.FILES.getlist("imagenes")
        if not archivos and "imagen" in request.FILES:
            archivos = [request.FILES["imagen"]]

        if not archivos:
            raise ValidationError(
                {"imagenes": "Enviá al menos una imagen en el campo 'imagenes'."}
            )

        # Crear imágenes para el producto
        orden_inicial = ropa.imagenes.count()
        creadas = []
        errores = []
        # Iterar sobre los archivos y crear instancias de RopaImagen
        for indice, archivo in enumerate(archivos):
            serializer = RopaImagenAdminSerializer(
                data={
                    "ropa": ropa.pk,
                    "imagen": archivo,
                    "orden": orden_inicial + indice,
                    "es_principal": orden_inicial == 0 and indice == 0,
                },
                context=self.get_serializer_context(),
            )
            if serializer.is_valid():
                creadas.append(serializer.save(tienda=request.tienda))
            else:
                errores.append(serializer.errors)

        # Si no se crearon imágenes, devolver un error
        if not creadas:
            return Response(
                {"errores": errores}, status=status.HTTP_400_BAD_REQUEST
            )

        # Devolver la respuesta con las imágenes creadas y los errores (si los hay)
        respuesta = {
            "creadas": RopaImagenSerializer(
                creadas, many=True, context=self.get_serializer_context()
            ).data
        }
        if errores:
            respuesta["errores"] = errores

        return Response(respuesta, status=status.HTTP_201_CREATED)

# Imagenes de un producto desde el panel de administracion
class AdminRopaImagenViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    queryset = RopaImagen.objects.select_related("ropa").all()
    serializer_class = RopaImagenAdminSerializer
    permission_classes = [IsTenantAdmin]
    pagination_class = None
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ["ropa"]
    ordering_fields = ["orden", "creada_en", "id"]
    ordering = ["ropa", "orden", "id"]

    # Reordenar imágenes de un producto
    @action(detail=False, methods=["post"], url_path="reordenar")
    def reordenar(self, request):
        items = request.data
        if isinstance(items, dict):
            items = items.get("imagenes")
        if not isinstance(items, list) or not items:
            raise ValidationError(
                "Enviá una lista de imágenes con su nuevo orden."
            )

        ids = [item.get("id") for item in items if item.get("id") is not None]
        imagenes = {
            imagen.pk: imagen
            for imagen in RopaImagen.objects.filter(
                pk__in=ids, tienda=request.tienda
            )
        }
        actualizadas = []
        for indice, item in enumerate(items):
            imagen = imagenes.get(item.get("id"))
            if imagen is None:
                raise ValidationError(
                    {"imagenes": f"La imagen {item.get('id')} no existe."}
                )
            imagen.orden = item.get("orden", indice)
            actualizadas.append(imagen)
        # Actualizar todas las imágenes en la base de datos
        RopaImagen.objects.bulk_update(actualizadas, ["orden"])
        return Response({"actualizadas": len(actualizadas)})
