from rest_framework.test import APITestCase

from apps.tenants.models import Tienda, TiendaUsuario

from .models import Usuario


class AutenticacionAPITests(APITestCase):
    # Test de creación de usuario
    def setUp(self):
        self.tienda, _ = Tienda.objects.get_or_create(
            slug="default", defaults={"nombre": "Tienda Test"}
        )
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.tienda.slug
        self.admin = Usuario.objects.create_user(
            username="admin",
            email="admin@tienda.com",
            password="clave-segura-123",
            nombre_completo="Admin Tienda",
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

    # Test de login y token
    def test_login_admin_devuelve_tokens_y_usuario(self):
        response = self.client.post(
            "/api/auth/token/",
            {"email": "admin@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["email"], "admin@tienda.com")
        self.assertTrue(response.data["user"]["is_staff"])

    # Login con usuario sin permisos de admin
    def test_login_rechaza_usuario_sin_permisos_de_admin(self):
        response = self.client.post(
            "/api/auth/token/",
            {"email": "cliente@correo.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    # Login fallido
    def test_login_con_credenciales_invalidas(self):
        response = self.client.post(
            "/api/auth/token/",
            {"email": "admin@tienda.com", "password": "incorrecta"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    # Test de endpoint /api/auth/me/
    def test_me_con_token(self):
        login = self.client.post(
            "/api/auth/token/",
            {"email": "admin@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "admin@tienda.com")

    # Test de endpoint /api/auth/me/ sin token
    def test_me_sin_token(self):
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 401)
