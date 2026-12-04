from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(BaseUserAdmin):
    ordering = ("-date_joined",)
    list_display = ("email", "nombre_completo", "is_staff", "is_active")
    search_fields = ("email", "nombre_completo")
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Perfil", {"fields": ("nombre_completo",)}),
    )
