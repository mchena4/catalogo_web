from rest_framework.routers import DefaultRouter

from .admin_views import (
    AdminCategoriaViewSet,
    AdminColorViewSet,
    AdminRopaImagenViewSet,
    AdminRopaViewSet,
    AdminTalleViewSet,
)

router = DefaultRouter()
router.register("categorias", AdminCategoriaViewSet, basename="admin_categorias")
router.register("talles", AdminTalleViewSet, basename="admin_talles")
router.register("colores", AdminColorViewSet, basename="admin_colores")
router.register("productos", AdminRopaViewSet, basename="admin_productos")
router.register("imagenes", AdminRopaImagenViewSet, basename="admin_imagenes")

urlpatterns = router.urls
