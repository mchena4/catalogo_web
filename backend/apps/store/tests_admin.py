from rest_framework.test import APITestCase

from apps.accounts.models import Usuario
from apps.tenants.models import Tienda, TiendaUsuario

from .models import ConfiguracionTienda


class AdminConfiguracionAPITests(APITestCase):
    # Datos de prueba 
    def setUp(self):
        self.tienda, _ = Tienda.objects.get_or_create(
            slug="default", defaults={"nombre": "Tienda Test"}
        )
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.tienda.slug
        self.admin = Usuario.objects.create_user(
            username="admin",
            email="admin@tienda.com",
            password="clave-segura-123",
            is_staff=True,
        )
        self.cliente = Usuario.objects.create_user(
            username="cliente",
            email="cliente@correo.com",
            password="clave-segura-123",
        )
        TiendaUsuario.objects.create(
            tienda=self.tienda, usuario=self.admin, rol=TiendaUsuario.ROL_PROPIETARIO
        )
        self.client.force_authenticate(user=self.admin)

    # Obtener datos de configuracion sin ser admin
    def test_requiere_administrador(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/admin/configuracion/")
        self.assertEqual(response.status_code, 401)

        self.client.force_authenticate(user=self.cliente)
        response = self.client.get("/api/admin/configuracion/")
        self.assertEqual(response.status_code, 403)

    # Obtener datos de configuracion crea singleton
    def test_obtener_configuracion_crea_singleton(self):
        response = self.client.get("/api/admin/configuracion/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre_tienda"], "Mi Tienda")
        self.assertEqual(ConfiguracionTienda.objects.count(), 1)

    # Actualizar datos de configuracion y normalizar whatsapp
    def test_actualizar_configuracion_y_normalizar_whatsapp(self):
        response = self.client.patch(
            "/api/admin/configuracion/",
            {
                "nombre_tienda": "Tienda Nueva",
                "whatsapp_numero": "+54 9 11 2345-6789",
                "instagram": "@tiendanueva",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre_tienda"], "Tienda Nueva")
        self.assertEqual(response.data["whatsapp_numero"], "5491123456789")
        self.assertEqual(ConfiguracionTienda.objects.count(), 1)

    # Actualizar datos de configuracion con whatsapp invalido
    def test_whatsapp_invalido(self):
        response = self.client.patch(
            "/api/admin/configuracion/",
            {"whatsapp_numero": "123"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("whatsapp_numero", response.data)
