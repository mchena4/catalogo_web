from rest_framework.routers import DefaultRouter

from .views import CategoriaViewSet, ColorViewSet, RopaViewSet, TalleViewSet

router = DefaultRouter()
router.register("categorias", CategoriaViewSet, basename="categorias")
router.register("talles", TalleViewSet, basename="talles")
router.register("colores", ColorViewSet, basename="colores")
router.register("productos", RopaViewSet, basename="productos")

urlpatterns = router.urls
