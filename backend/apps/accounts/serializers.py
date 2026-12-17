from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer,
    TokenRefreshSerializer,
)
from rest_framework_simplejwt.tokens import RefreshToken

from apps.tenants.models import TiendaUsuario

from .models import Usuario


# Informacion de usuario
class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ("id", "email", "nombre_completo", "is_staff")
        read_only_fields = fields


class AdminTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["nombre_completo"] = user.nombre_completo
        token["is_staff"] = user.is_staff
        return token

    # Validar si el usuario pertenece a la tienda resuelta
    def validate(self, attrs):
        request = self.context.get("request")
        tienda = getattr(request, "tienda", None) if request else None
        if tienda is None:
            raise AuthenticationFailed("Tienda no especificada.")

        data = super().validate(attrs)
        # Verificar si el usuario es miembro de la tienda
        membresia = TiendaUsuario.objects.filter(
            tienda=tienda,
            usuario=self.user,
            activo=True,
            rol__in=[TiendaUsuario.ROL_PROPIETARIO, TiendaUsuario.ROL_ADMIN],
        ).first()
        if membresia is None and not self.user.is_superuser:
            raise AuthenticationFailed(
                "No tenés permisos para acceder a esta tienda."
            )
        # Refresh token con datos de la tienda activa
        refresh = self.get_token(self.user)
        refresh["tienda_id"] = tienda.pk
        refresh["tienda_slug"] = tienda.slug
        refresh["rol"] = (
            membresia.rol if membresia is not None else TiendaUsuario.ROL_PROPIETARIO
        )
        # Actualizar datos de sesion con resfresh token
        data["refresh"] = str(refresh)
        data["access"] = str(refresh.access_token)
        data["user"] = UsuarioSerializer(self.user).data
        data["tienda"] = {
            "id": tienda.pk,
            "slug": tienda.slug,
            "nombre": tienda.nombre,
            "rol": refresh["rol"],
        }
        return data


class TenantTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        # Obtener tienda 
        data = super().validate(attrs)
        request = self.context.get("request")
        tienda = getattr(request, "tienda", None) if request else None
        refresh = RefreshToken(attrs["refresh"])
        tienda_id = refresh.get("tienda_id")
        # Comprobar que el refresh token y la tienda de la request son las mismas 
        if tienda is None or tienda_id != tienda.pk:
            raise AuthenticationFailed("La sesión no pertenece a esta tienda.")
        # Verificar si el usuario es miembro de la tienda
        if not refresh.get("is_staff") and not TiendaUsuario.objects.filter(
            tienda=tienda,
            usuario_id=refresh.get("user_id"),
            activo=True,
        ).exists():
            raise AuthenticationFailed("La membresía de la tienda no está activa.")
        return data
