from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Usuario

# Informacion de usuario
class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ("id", "email", "nombre_completo", "is_staff")
        read_only_fields = fields

# Obtener información del token
class AdminTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["nombre_completo"] = user.nombre_completo
        token["is_staff"] = user.is_staff
        return token

    # Validar si el usuario es staff
    def validate(self, attrs):
        data = super().validate(attrs)
        if not self.user.is_staff:
            raise AuthenticationFailed(
                "No tenés permisos para acceder al panel de administración."
            )
        data["user"] = UsuarioSerializer(self.user).data
        return data
