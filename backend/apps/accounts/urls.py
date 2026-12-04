from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import AdminTokenObtainPairView, MeView

urlpatterns = [
    # urls para autenticación de usuarios y obtención de tokens JWT
    path("auth/token/", AdminTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me/", MeView.as_view(), name="auth_me"),
]
