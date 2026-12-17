from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ConfiguracionTienda
from .serializers import ConfiguracionPublicaSerializer

class ConfiguracionPublicaView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        configuracion = ConfiguracionTienda.cargar(request.tienda)
        serializer = ConfiguracionPublicaSerializer(configuracion)
        return Response(serializer.data)
