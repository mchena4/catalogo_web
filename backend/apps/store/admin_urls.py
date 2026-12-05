from django.urls import path

from .admin_views import ConfiguracionAdminView

urlpatterns = [
    path(
        "configuracion/",
        ConfiguracionAdminView.as_view(),
        name="admin_configuracion",
    ),
]
