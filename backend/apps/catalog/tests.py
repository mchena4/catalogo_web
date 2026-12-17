from decimal import Decimal

from rest_framework.test import APITestCase

from apps.tenants.models import Tienda

from .models import Categoria, Color, Ropa, Talle, VarianteProducto


class CatalogoPublicoAPITests(APITestCase):
    # Configuración inicial de datos para las pruebas
    def setUp(self):
        self.tienda, _ = Tienda.objects.get_or_create(
            slug="default", defaults={"nombre": "Tienda Test"}
        )
        self.client.defaults["HTTP_X_TENANT_SLUG"] = self.tienda.slug
        self.categoria = Categoria.objects.create(
            tienda=self.tienda, nombre="Remeras"
        )
        self.categoria_inactiva = Categoria.objects.create(
            tienda=self.tienda, nombre="Ocultas", activa=False
        )
        self.talle = Talle.objects.create(tienda=self.tienda, nombre="M")
        self.color = Color.objects.create(tienda=self.tienda, nombre="Negro")
        self.producto = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Remera Básica",
            descripcion="Remera de algodón",
            precio=Decimal("15000.00"),
            precio_promocional=Decimal("12000.00"),
            categoria=self.categoria,
        )
        VarianteProducto.objects.create(
            tienda=self.tienda,
            ropa=self.producto,
            color=self.color,
            talle=self.talle,
        )
        self.agotado = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Campera Agotada",
            precio=Decimal("30000.00"),
            categoria=self.categoria,
            disponible=False,
        )
        self.oculto = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Prenda Oculta",
            precio=Decimal("10000.00"),
            categoria=self.categoria_inactiva,
        )

    # Test para verificar que solo se listan categorías activas
    def test_listado_paginado_solo_categorias_activas(self):
        response = self.client.get("/api/productos/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)
        slugs = {item["slug"] for item in response.data["results"]}
        self.assertEqual(slugs, {"remera-basica", "campera-agotada"})

    # Test para verificar que el listado incluye precio efectivo e imagen principal
    def test_listado_incluye_precio_efectivo_e_imagen_principal(self):
        response = self.client.get("/api/productos/")
        remera = next(
            item
            for item in response.data["results"]
            if item["slug"] == "remera-basica"
        )
        self.assertTrue(remera["en_promocion"])
        self.assertEqual(remera["precio_efectivo"], "12000.00")
        self.assertIsNone(remera["imagen_principal"])

    # Test de filtros por color y talle 
    def test_filtro_por_color_y_talle(self):
        response = self.client.get(f"/api/productos/?color={self.color.pk}")
        self.assertEqual(response.data["count"], 1)
        response = self.client.get(f"/api/productos/?talle={self.talle.pk}")
        self.assertEqual(response.data["count"], 1)

    # Test de filtros por categoría y disponibilidad
    def test_filtro_por_categoria_y_disponibilidad(self):
        response = self.client.get(f"/api/productos/?categoria={self.categoria.pk}")
        self.assertEqual(response.data["count"], 2)
        response = self.client.get("/api/productos/?disponible=false")
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["slug"], "campera-agotada")

    # Test de búsqueda y filtro de precio
    def test_busqueda_y_filtro_de_precio(self):
        response = self.client.get("/api/productos/?search=campera")
        self.assertEqual(response.data["count"], 1)
        response = self.client.get("/api/productos/?precio_min=20000")
        self.assertEqual(response.data["count"], 1)

    # Test de detalle de producto por slug
    def test_detalle_por_slug(self):
        response = self.client.get("/api/productos/remera-basica/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nombre"], "Remera Básica")
        self.assertEqual(response.data["categoria"]["slug"], "remeras")
        self.assertIn("imagenes", response.data)
        self.assertEqual(len(response.data["variantes"]), 1)
        self.assertEqual(
            response.data["variantes"][0]["color"]["nombre"], "Negro"
        )
        self.assertEqual(
            response.data["variantes"][0]["talles"][0]["nombre"], "M"
        )

    # Ocultar variantes no disponibles de un producto
    def test_detalle_oculta_variantes_no_disponibles(self):
        talle_s = Talle.objects.create(tienda=self.tienda, nombre="S")
        VarianteProducto.objects.create(
            tienda=self.tienda,
            ropa=self.producto,
            color=self.color,
            talle=talle_s,
            disponible=False,
        )

        response = self.client.get("/api/productos/remera-basica/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [talle["nombre"] for talle in response.data["talles"]],
            ["M"],
        )
        self.assertEqual(
            [talle["nombre"] for talle in response.data["variantes"][0]["talles"]],
            ["M"],
        )

    # Crear variante duplicada en un mismo producto
    def test_filtro_color_y_talle_sobre_la_misma_variante(self):
        color_blanco = Color.objects.create(tienda=self.tienda, nombre="Blanco")
        talle_s = Talle.objects.create(tienda=self.tienda, nombre="S")
        producto_cruzado = Ropa.objects.create(
            tienda=self.tienda,
            nombre="Remera Cruzada",
            precio=Decimal("15000.00"),
            categoria=self.categoria,
        )
        VarianteProducto.objects.create(
            tienda=self.tienda,
            ropa=producto_cruzado,
            color=color_blanco,
            talle=self.talle,
        )
        VarianteProducto.objects.create(
            tienda=self.tienda,
            ropa=producto_cruzado,
            color=self.color,
            talle=talle_s,
        )

        response = self.client.get(
            f"/api/productos/?color={self.color.pk}&talle={talle_s.pk}"
        )
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["slug"], producto_cruzado.slug
        )

    # Test de manejo de productos inexistentes
    def test_detalle_inexistente(self):
        response = self.client.get("/api/productos/no-existe/")
        self.assertEqual(response.status_code, 404)

    # Test para verificar que las categorías, talles y colores se listan correctamente
    def test_categorias_talles_y_colores(self):
        categorias = self.client.get("/api/categorias/")
        self.assertEqual(categorias.status_code, 200)
        self.assertEqual(
            {c["slug"] for c in categorias.data},
            {"remeras"},
        )
        self.assertEqual(self.client.get("/api/talles/").status_code, 200)
        self.assertEqual(self.client.get("/api/colores/").status_code, 200)
