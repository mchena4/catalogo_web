from rest_framework.response import Response
from rest_framework.views import APIView

from apps.tenants.permissions import IsTenantAdmin

from .admin_serializers import ConfiguracionAdminSerializer
from .models import ConfiguracionTienda


class ConfiguracionAdminView(APIView):
    # Solo admin
    permission_classes = [IsTenantAdmin]

    # Obtener datos de configuracion
    def get(self, request):
        configuracion = ConfiguracionTienda.cargar(request.tienda)
        return Response(ConfiguracionAdminSerializer(configuracion).data)

    # Actualizar datos de configuracion
    def put(self, request):
        configuracion = ConfiguracionTienda.cargar(request.tienda)
        serializer = ConfiguracionAdminSerializer(
            configuracion, data=request.data
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    # Actualizar datos de configuracion parcialmente
    def patch(self, request):
        configuracion = ConfiguracionTienda.cargar(request.tienda)
        serializer = ConfiguracionAdminSerializer(
            configuracion, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
