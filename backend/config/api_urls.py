from django.urls import include, path

from apps.tenants.views import HealthView

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("admin/", include("apps.catalog.admin_urls")),
    path("admin/", include("apps.store.admin_urls")),
    path("", include("apps.accounts.urls")),
    path("", include("apps.catalog.urls")),
    path("", include("apps.store.urls")),
]
