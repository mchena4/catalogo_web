from decimal import Decimal

from rest_framework.test import APIClient, APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.models import Usuario
from apps.catalog.models import Categoria, Ropa
from apps.store.models import ConfiguracionTienda

from .models import Tienda, TiendaUsuario


class TenantIsolationTests(APITestCase):
    # Datos iniciales de prueba
    def setUp(self):
        # Tiendas
        self.tienda, _ = Tienda.objects.get_or_create(
            slug="default", defaults={"nombre": "Tienda Principal"}
        )
        self.otra = Tienda.objects.create(nombre="Otra Tienda", slug="otra")
        # Usuario
        self.usuario = Usuario.objects.create_user(
            username="duenio",
            email="duenio@tienda.com",
            password="clave-segura-123",
        )
        TiendaUsuario.objects.create(
            tienda=self.tienda,
            usuario=self.usuario,
            rol=TiendaUsuario.ROL_PROPIETARIO,
        )

        # Categoria y productos
        self.categoria = Categoria.objects.create(
            tienda=self.tienda, nombre="Remeras"
        )
        self.producto = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Remera Propia",
            precio=Decimal("10000.00"),
            categoria=self.categoria,
        )
        self.categoria_otra = Categoria.objects.create(
            tienda=self.otra, nombre="Buzos"
        )
        self.producto_otra = Ropa.objects.create(
            tienda=self.otra,
            nombre="Buzo Ajeno",
            precio=Decimal("20000.00"),
            categoria=self.categoria_otra,
        ) 
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.tienda.slug

    # Valida catalogo de productos segun tienda
    def test_catalogo_publico_aislado_por_tenant(self):
        propio = self.client.get("/api/productos/")
        self.assertEqual(propio.status_code, 200)
        self.assertEqual(
            {item["slug"] for item in propio.data["results"]},
            {self.producto.slug},
        )

        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.otra.slug
        ajeno = self.client.get("/api/productos/")
        self.assertEqual(ajeno.status_code, 200)
        self.assertEqual(
            {item["slug"] for item in ajeno.data["results"]},
            {self.producto_otra.slug},
        )

    # No permitir a usuario admin acceder a producto de otra tienda
    def test_admin_no_accede_a_producto_de_otra_tienda(self):
        self.client.force_authenticate(user=self.usuario)
        response = self.client.get(f"/api/admin/productos/{self.producto_otra.pk}/")
        self.assertEqual(response.status_code, 404)

    # El TenantMiddleware bloquea correctamente las peticiones sin contexto de tienda
    def test_sin_header_ni_subdominio_la_api_responde_404(self):
        cliente = APIClient()
        response = cliente.get("/api/productos/")
        self.assertEqual(response.status_code, 404)

    # El ID de la tienda queda guardado en el access token y el rol
    def test_login_incluye_tienda_en_el_token_y_la_respuesta(self):
        response = self.client.post(
            "/api/auth/token/",
            {"email": "duenio@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["tienda"]["slug"], self.tienda.slug)
        self.assertEqual(response.data["tienda"]["rol"], "owner")
        claims = AccessToken(response.data["access"])
        self.assertEqual(claims["tienda_id"], self.tienda.pk)
        self.assertEqual(claims["tienda_slug"], self.tienda.slug)

    # Devolver 401 si un usuario valido intenta iniciar sesion en una tienda de la que no es miembro
    def test_login_rechaza_usuario_que_no_es_miembro_de_la_tienda(self):
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.otra.slug
        response = self.client.post(
            "/api/auth/token/",
            {"email": "duenio@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    # Verificar que el access token no funciona cuando se intenta acceder a otra tienda
    def test_token_no_sirve_para_otra_tienda_aunque_sea_miembro(self):
        TiendaUsuario.objects.create(
            tienda=self.otra,
            usuario=self.usuario,
            rol=TiendaUsuario.ROL_ADMIN,
        )
        login = self.client.post(
            "/api/auth/token/",
            {"email": "duenio@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)

        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.otra.slug
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        response = self.client.get("/api/admin/productos/")
        self.assertEqual(response.status_code, 403)

    # Verificar que el token no puede renovarse con el header de otra tienda
    def test_refresh_rechaza_otro_tenant(self):
        login = self.client.post(
            "/api/auth/token/",
            {"email": "duenio@tienda.com", "password": "clave-segura-123"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)

        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.otra.slug
        response = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": login.data["refresh"]},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    # Cada configuracion de tienda permanece aislada de la otra y se guardan los registros
    def test_configuracion_aislada_por_tenant(self):
        propia = ConfiguracionTienda.cargar(self.tienda)
        propia.nombre_tienda = "Tienda Propia"
        propia.save()

        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.otra.slug
        response = self.client.get("/api/configuracion/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre_tienda"], "Mi Tienda")
        self.assertEqual(ConfiguracionTienda.objects.count(), 2)
