import base64
import shutil
import tempfile
from decimal import Decimal

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from apps.accounts.models import Usuario
from apps.tenants.models import Tienda, TiendaUsuario

from .models import (
    Categoria,
    Color,
    Ropa,
    RopaImagen,
    Talle,
    VarianteProducto,
)

# Imagen PNG de 1x1 píxel en base64 para pruebas
PNG_1X1 = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk"
    "+A8AAQUBAScY42YAAAAASUVORK5CYII="
)


class AdminCatalogoAPITests(APITestCase):
    @classmethod
    # Configurar un directorio temporal para MEDIA_ROOT durante las pruebas
    def setUpClass(cls):
        super().setUpClass()
        cls.media_root = tempfile.mkdtemp()
        cls.media_override = override_settings(MEDIA_ROOT=cls.media_root)
        cls.media_override.enable()

    @classmethod
    # Restaurar la configuración de MEDIA_ROOT y eliminar el directorio temporal después de las pruebas
    def tearDownClass(cls):
        cls.media_override.disable()
        shutil.rmtree(cls.media_root, ignore_errors=True)
        super().tearDownClass()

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
        self.categoria = Categoria.objects.create(
            tienda=self.tienda, nombre="Remeras"
        )
        self.talle = Talle.objects.create(tienda=self.tienda, nombre="M")
        self.color = Color.objects.create(tienda=self.tienda, nombre="Negro")
        self.producto = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Remera Básica",
            precio=Decimal("15000.00"),
            categoria=self.categoria,
        )
        VarianteProducto.objects.create(
            tienda=self.tienda,
            ropa=self.producto,
            color=self.color,
            talle=self.talle,
        )
        self.client.force_authenticate(user=self.admin)

    def imagen(self, nombre="foto.png"):
        return SimpleUploadedFile(nombre, PNG_1X1, content_type="image/png")

    # Obtener productos sin ser administrador
    def test_requiere_administrador(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/admin/productos/")
        self.assertEqual(response.status_code, 401)

        self.client.force_authenticate(user=self.cliente)
        response = self.client.get("/api/admin/productos/")
        self.assertEqual(response.status_code, 403)

    # Operaciones CRUD para categorías
    def test_crud_categoria(self):
        response = self.client.post(
            "/api/admin/categorias/",
            {"nombre": "Pantalones", "descripcion": "Jeans y chinos"},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["slug"], "pantalones")

        categoria_id = response.data["id"]
        response = self.client.patch(
            f"/api/admin/categorias/{categoria_id}/",
            {"activa": False},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["activa"])

        response = self.client.delete(f"/api/admin/categorias/{categoria_id}/")
        self.assertEqual(response.status_code, 204)

    # No se puede eliminar una categoría que tiene productos asociados
    def test_no_elimina_categoria_con_productos(self):
        response = self.client.delete(
            f"/api/admin/categorias/{self.categoria.pk}/"
        )
        self.assertEqual(response.status_code, 400)
        self.assertTrue(Categoria.objects.filter(pk=self.categoria.pk).exists())

    # No se puede asignar una categoría como su propio padre
    def test_categoria_no_puede_ser_su_propio_padre(self):
        response = self.client.patch(
            f"/api/admin/categorias/{self.categoria.pk}/",
            {"padre": self.categoria.pk},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    # Operaciones crud con talle y color
    def test_crud_talle_y_color(self):
        response = self.client.post(
            "/api/admin/talles/", {"nombre": "XL"}, format="json"
        )
        self.assertEqual(response.status_code, 201)
        response = self.client.post(
            "/api/admin/colores/",
            {"nombre": "Azul", "orden": 1},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("codigo_hex", response.data)
        self.assertEqual(response.data["nombre"], "Azul")

    # Crear un producto con categoria, talles y colores
    def test_crear_producto_con_variantes(self):
        response = self.client.post(
            "/api/admin/productos/",
            {
                "nombre": "Buzo Oversize",
                "descripcion": "Buzo de frisa",
                "precio": "25000.00",
                "precio_promocional": "20000.00",
                "categoria": self.categoria.pk,
                "variantes": [
                    {
                        "color": self.color.pk,
                        "talles": [
                            {
                                "talle": self.talle.pk,
                                "disponible": True,
                            }
                        ],
                    }
                ],
                "disponible": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["slug"], "buzo-oversize")
        self.assertTrue(response.data["en_promocion"])
        self.assertFalse(response.data["incompleto"])
        self.assertEqual(len(response.data["variantes"]), 1)
        self.assertEqual(len(response.data["variantes"][0]["talles"]), 1)

    # Crear producto sin variantes (talles y colores)
    def test_producto_sin_variantes_falla(self):
        response = self.client.post(
            "/api/admin/productos/",
            {
                "nombre": "Producto sin variantes",
                "precio": "10000.00",
                "categoria": self.categoria.pk,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("variantes", response.data)

    # Crear producto sin talles
    def test_color_sin_talles_falla(self):
        response = self.client.post(
            "/api/admin/productos/",
            {
                "nombre": "Producto sin talles",
                "precio": "10000.00",
                "categoria": self.categoria.pk,
                "variantes": [
                    {"color": self.color.pk, "talles": []},
                ],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("variantes", response.data)

    # Crear producto sin talles disponibles en un color
    def test_color_sin_talle_disponible_falla(self):
        response = self.client.post(
            "/api/admin/productos/",
            {
                "nombre": "Producto sin disponible",
                "precio": "10000.00",
                "categoria": self.categoria.pk,
                "variantes": [
                    {
                        "color": self.color.pk,
                        "talles": [
                            {
                                "talle": self.talle.pk,
                                "disponible": False,
                            }
                        ],
                    }
                ],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("variantes", response.data)

    # Eliminar unico talle disponible
    def test_actualizar_quita_ultimo_talle_disponible_falla(self):
        response = self.client.patch(
            f"/api/admin/productos/{self.producto.pk}/",
            {
                "variantes": [
                    {
                        "color": self.color.pk,
                        "talles": [
                            {
                                "talle": self.talle.pk,
                                "disponible": False,
                            }
                        ],
                    }
                ],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("variantes", response.data)

    # Actualizar producto con campos faltantes
    def test_actualizar_producto_incompleto_falla(self):
        incompleto = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Producto legado",
            precio=Decimal("10000.00"),
            categoria=self.categoria,
        )
        response = self.client.patch(
            f"/api/admin/productos/{incompleto.pk}/",
            {"nombre": "Producto legado editado"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("variantes", response.data)

    # Eliminar color y talle presente en combinaciones
    def test_no_elimina_color_ni_talle_con_variantes(self):
        response = self.client.delete(
            f"/api/admin/colores/{self.color.pk}/"
        )
        self.assertEqual(response.status_code, 400)
        response = self.client.delete(
            f"/api/admin/talles/{self.talle.pk}/"
        )
        self.assertEqual(response.status_code, 400)

    # Precio promocional menor a precio normal
    def test_precio_promocional_invalido(self):
        response = self.client.post(
            "/api/admin/productos/",
            {
                "nombre": "Producto inválido",
                "precio": "10000.00",
                "precio_promocional": "12000.00",
                "categoria": self.categoria.pk,
                "variantes": [
                    {
                        "color": self.color.pk,
                        "talles": [
                            {
                                "talle": self.talle.pk,
                                "disponible": True,
                            }
                        ],
                    }
                ],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("precio_promocional", response.data)

    # Actualizar un producto y alternar su disponibilidad y destacado
    def test_actualizar_producto_y_toggle_disponible(self):
        response = self.client.patch(
            f"/api/admin/productos/{self.producto.pk}/",
            {"nombre": "Remera Actualizada"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre"], "Remera Actualizada")

        response = self.client.post(
            f"/api/admin/productos/{self.producto.pk}/toggle-disponible/"
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["disponible"])

        response = self.client.post(
            f"/api/admin/productos/{self.producto.pk}/toggle-destacado/"
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["destacado"])

    # Filtro de busqueda en panel de administrador
    def test_busqueda_admin_productos(self):
        Ropa.objects.create(
            tienda=self.tienda,
            nombre="Pantalón Cargo",
            precio=Decimal("20000.00"),
            categoria=self.categoria,
        )
        response = self.client.get("/api/admin/productos/?search=Pantal")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    # Subir multiples imagenes 
    def test_subida_multiple_de_imagenes(self):
        response = self.client.post(
            f"/api/admin/productos/{self.producto.pk}/imagenes/",
            {"imagenes": [self.imagen(), self.imagen("foto2.png")]},
            format="multipart",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(response.data["creadas"]), 2)
        self.assertTrue(response.data["creadas"][0]["es_principal"])
        self.assertFalse(response.data["creadas"][1]["es_principal"])

        response = self.client.get(
            f"/api/admin/productos/{self.producto.pk}/imagenes/"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

        prefijo = (
            f"tiendas/{self.tienda.pk}/productos/{self.producto.pk}/"
        )
        for imagen in RopaImagen.objects.filter(ropa=self.producto):
            self.assertTrue(imagen.imagen.name.startswith(prefijo))

    # Subir imagen sin archivo
    def test_subida_de_imagen_sin_archivo(self):
        response = self.client.post(
            f"/api/admin/productos/{self.producto.pk}/imagenes/",
            {},
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)

    # Reordenar imágenes de un producto
    def test_crear_imagen_y_reordenar(self):
        response = self.client.post(
            "/api/admin/imagenes/",
            {"ropa": self.producto.pk, "imagen": self.imagen()},
            format="multipart",
        )
        self.assertEqual(response.status_code, 201)
        primera = response.data["id"]

        response = self.client.post(
            "/api/admin/imagenes/",
            {"ropa": self.producto.pk, "imagen": self.imagen("foto2.png")},
            format="multipart",
        )
        self.assertEqual(response.status_code, 201)
        segunda = response.data["id"]

        response = self.client.post(
            "/api/admin/imagenes/reordenar/",
            {
                "imagenes": [
                    {"id": segunda, "orden": 0},
                    {"id": primera, "orden": 1},
                ]
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(RopaImagen.objects.get(pk=segunda).orden, 0)
        self.assertEqual(RopaImagen.objects.get(pk=primera).orden, 1)

    # Reordenar imágenes con id inexistente
    def test_reordenar_con_imagen_inexistente(self):
        response = self.client.post(
            "/api/admin/imagenes/reordenar/",
            {"imagenes": [{"id": 99999, "orden": 0}]},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
