import re
from datetime import timedelta
from pathlib import Path
from urllib.parse import urlparse

import environ
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

env = environ.Env(
    DEBUG=(bool, False),
    ALLOWED_HOSTS=(list, ["localhost", "127.0.0.1", ".lvh.me"]),
    CORS_ALLOWED_ORIGINS=(list, ["http://localhost:3000"]),
    DATABASE_URL=(str, f"sqlite:///{BASE_DIR / 'db.sqlite3'}"),
)

environ.Env.read_env(BASE_DIR / ".env")

SECRET_KEY = env(
    "SECRET_KEY",
    default="django-insecure-dev-only-change-me-in-production",
)
DEBUG = env("DEBUG")
ALLOWED_HOSTS = env("ALLOWED_HOSTS")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "django_filters",
    "corsheaders",
    "apps.tenants",
    "apps.accounts",
    "apps.catalog",
    "apps.store",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "apps.tenants.middleware.TenantMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {"default": env.db("DATABASE_URL")}

AUTH_USER_MODEL = "accounts.Usuario"

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

LANGUAGE_CODE = "es-ar"
TIME_ZONE = "America/Argentina/Buenos_Aires"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# storage R2 (true en produccion, false en local)
USE_R2 = env.bool("USE_R2", default=False)
# Storage en produccion y variables necesarias
if USE_R2:
    R2_BUCKET = env("R2_BUCKET", default="")
    R2_ENDPOINT_URL = env("R2_ENDPOINT_URL", default="")
    R2_ACCESS_KEY_ID = env("R2_ACCESS_KEY_ID", default="")
    R2_SECRET_ACCESS_KEY = env("R2_SECRET_ACCESS_KEY", default="")
    R2_PUBLIC_URL = env("R2_PUBLIC_URL", default="")

    # Identificar variables faltantes en .env
    faltantes = [
        nombre
        for nombre, valor in {
            "R2_BUCKET": R2_BUCKET,
            "R2_ENDPOINT_URL": R2_ENDPOINT_URL,
            "R2_ACCESS_KEY_ID": R2_ACCESS_KEY_ID,
            "R2_SECRET_ACCESS_KEY": R2_SECRET_ACCESS_KEY,
            "R2_PUBLIC_URL": R2_PUBLIC_URL,
        }.items()
        if not valor
    ]
    # Fallo al iniciar configuracion
    if faltantes:
        raise ImproperlyConfigured(
            "Faltan variables de R2: " + ", ".join(faltantes)
        )
    # Validar URL de storage R2
    publico = urlparse(R2_PUBLIC_URL)
    if publico.scheme not in {"http", "https"} or not publico.netloc:
        raise ImproperlyConfigured(
            "R2_PUBLIC_URL debe ser una URL absoluta, ej. https://media.tudominio.com"
        )

    # URL de storage R2
    MEDIA_URL = f"{R2_PUBLIC_URL.rstrip('/')}/"
    STORAGES = {
        # Imagenes subidas por usuarios mediante storage S3
        "default": {
            "BACKEND": "storages.backends.s3.S3Storage",
            "OPTIONS": {
                "access_key": R2_ACCESS_KEY_ID,
                "secret_key": R2_SECRET_ACCESS_KEY,
                "bucket_name": R2_BUCKET,
                "endpoint_url": R2_ENDPOINT_URL,
                "region_name": env("R2_REGION", default="auto"),
                "default_acl": None,
                "file_overwrite": False,
                "querystring_auth": False,
                "custom_domain": publico.netloc,
                "url_protocol": f"{publico.scheme}:",
            },
        },
        # WhiteNoise sirve estaticos comprimidos con nombres hash
        "staticfiles": {
            "BACKEND": (
                "whitenoise.storage.CompressedManifestStaticFilesStorage"
            ),
        },
    }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "DEFAULT_FILTER_BACKENDS": (
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 24,
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=30),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": False,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

# Lista de origenes permitidos desde .env
CORS_ALLOWED_ORIGINS = env.list("CORS_ALLOWED_ORIGINS", default=[])
CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS", default=[])
CORS_ALLOWED_ORIGIN_REGEXES = env.list(
    "CORS_ALLOWED_ORIGIN_REGEXES",
    default=[r"^https?://([a-z0-9-]+\.)?lvh\.me(:\d+)?$"],
)
CORS_ALLOW_CREDENTIALS = False
CORS_ALLOW_HEADERS = (
    "accept",
    "accept-encoding",
    "authorization",
    "content-type",
    "dnt",
    "origin",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
    "x-tenant-slug",
)

# Constantes para TennantMiddleware
TENANT_ROOT_DOMAIN = env("TENANT_ROOT_DOMAIN", default="lvh.me")
TENANT_HEADER = env("TENANT_HEADER", default="X-Tenant-Slug")
TENANT_RESERVED_SUBDOMAINS = ["www", "api", "media", "admin"]

# Permitir CORS para los subdominios de las tiendas en el dominio raiz agregandolas a la lista regex 
if TENANT_ROOT_DOMAIN not in {"localhost", "lvh.me"}:
    regex_tiendas = (
        r"^https?://([a-z0-9-]+\.)?"
        + re.escape(TENANT_ROOT_DOMAIN)
        + r"(:\d+)?$"
    )
    if regex_tiendas not in CORS_ALLOWED_ORIGIN_REGEXES:
        CORS_ALLOWED_ORIGIN_REGEXES.append(regex_tiendas)

# Protecciones para Caddy (proxy inverso)
if not DEBUG:
    # Validar header cifrada
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    # Cookies de sesion solo por HTTPS
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # Redirigir HTTP a HTTPS 
    SECURE_SSL_REDIRECT = env.bool("SECURE_SSL_REDIRECT", default=False)
    # Configuracion de header HSTS
    SECURE_HSTS_SECONDS = env.int("SECURE_HSTS_SECONDS", default=0)
    SECURE_HSTS_INCLUDE_SUBDOMAINS = env.bool(
        "SECURE_HSTS_INCLUDE_SUBDOMAINS", default=False
    )
