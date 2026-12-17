from rest_framework.test import APITestCase

from apps.tenants.models import Tienda

from .models import ConfiguracionTienda


class ConfiguracionPublicaAPITests(APITestCase):
    def setUp(self):
        self.tienda, _ = Tienda.objects.get_or_create(
            slug="default", defaults={"nombre": "Tienda Test"}
        )
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.tienda.slug

    # Test de la API publica de configuracion de la tienda
    def test_configuracion_publica_crea_singleton(self):
        response = self.client.get("/api/configuracion/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre_tienda"], "Mi Tienda")
        self.assertEqual(response.data["moneda"], "ARS")
        self.assertIn("whatsapp_numero", response.data)
        self.assertIn("whatsapp_mensaje_plantilla", response.data)
        self.assertEqual(ConfiguracionTienda.objects.count(), 1)

    # Test para verificar cambios en la configuracion
    def test_configuracion_refleja_cambios(self):
        configuracion = ConfiguracionTienda.cargar(self.tienda)
        configuracion.nombre_tienda = "Tienda Test"
        configuracion.whatsapp_numero = "5491123456789"
        configuracion.save()

        response = self.client.get("/api/configuracion/")
        self.assertEqual(response.data["nombre_tienda"], "Tienda Test")
        self.assertEqual(response.data["whatsapp_numero"], "5491123456789")
