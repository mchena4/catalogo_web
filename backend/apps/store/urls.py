from django.urls import path

from .views import ConfiguracionPublicaView

urlpatterns = [
    path("configuracion/", ConfiguracionPublicaView.as_view(), name="configuracion"),
]
