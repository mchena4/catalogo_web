from django.urls import path
from .views import AdminTokenObtainPairView, MeView, TenantTokenRefreshView

urlpatterns = [
    # urls para autenticación de usuarios y obtención de tokens JWT
    path("auth/token/", AdminTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TenantTokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me/", MeView.as_view(), name="auth_me"),
]
