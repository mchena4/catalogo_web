from rest_framework.permissions import BasePermission

from .models import TiendaUsuario

# Guardar token
def token_de_la_tienda(request, tienda):
    token = getattr(request, "auth", None)
    if token is None or not hasattr(token, "get"):
        return True
    return token.get("tienda_id") == tienda.pk

# Verificar si el usuario es un superusuario o es admin de la tienda
def es_admin_de_tienda(usuario, tienda):
    if not usuario or not usuario.is_authenticated or tienda is None:
        return False
    if usuario.is_superuser:
        return True
    return TiendaUsuario.objects.filter(
        tienda=tienda,
        usuario=usuario,
        activo=True,
        rol__in=[TiendaUsuario.ROL_PROPIETARIO, TiendaUsuario.ROL_ADMIN],
    ).exists()

# Verificar si el usuario es admin de la tienda
class IsTenantAdmin(BasePermission):
    message = "No tenés permisos para administrar esta tienda."

    def has_permission(self, request, view):
        tienda = getattr(request, "tienda", None)
        return es_admin_de_tienda(request.user, tienda) and token_de_la_tienda(
            request, tienda
        )

# Verificar si el usuario es miembro de la tienda
class IsTenantMember(BasePermission):
    message = "No pertenecés a esta tienda."

    def has_permission(self, request, view):
        tienda = getattr(request, "tienda", None)
        if not request.user or not request.user.is_authenticated or tienda is None:
            return False
        if not token_de_la_tienda(request, tienda):
            return False
        if request.user.is_superuser:
            return True
        return TiendaUsuario.objects.filter(
            tienda=tienda,
            usuario=request.user,
            activo=True,
        ).exists()
