from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/", include("config.api_urls")),
]

if settings.DEBUG:
    # Manejar media mediante storage R2 o /media/
    if not getattr(settings, "USE_R2", False):
        urlpatterns += static(
            settings.MEDIA_URL, document_root=settings.MEDIA_ROOT
        )
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
