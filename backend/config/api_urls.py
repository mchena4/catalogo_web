from django.urls import include, path

urlpatterns = [
    path("admin/", include("apps.catalog.admin_urls")),
    path("admin/", include("apps.store.admin_urls")),
    path("", include("apps.accounts.urls")),
    path("", include("apps.catalog.urls")),
    path("", include("apps.store.urls")),
]
