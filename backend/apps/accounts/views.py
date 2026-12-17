from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from apps.tenants.models import TiendaUsuario
from apps.tenants.permissions import IsTenantMember

from .serializers import (
    AdminTokenObtainPairSerializer,
    TenantTokenRefreshSerializer,
    UsuarioSerializer,
)


# Obtener token JWT para un usuario administrador
class AdminTokenObtainPairView(TokenObtainPairView):
    serializer_class = AdminTokenObtainPairSerializer


class TenantTokenRefreshView(TokenRefreshView):
    serializer_class = TenantTokenRefreshSerializer


# Obtener información del usuario autenticado
class MeView(APIView):
    permission_classes = [IsAuthenticated, IsTenantMember]

    def get(self, request):
        data = dict(UsuarioSerializer(request.user).data)
        tienda = getattr(request, "tienda", None)
        if tienda is not None:
            # Obtener rol de miembro
            membresia = TiendaUsuario.objects.filter(
                tienda=tienda,
                usuario=request.user,
                activo=True,
            ).first()
            # Mostrar datos de la tienda junto con rol del usuario
            data["tienda"] = {
                "id": tienda.pk,
                "slug": tienda.slug,
                "nombre": tienda.nombre,
                "rol": (
                    membresia.rol
                    if membresia is not None
                    else TiendaUsuario.ROL_PROPIETARIO
                ),
            }
        return Response(data)
