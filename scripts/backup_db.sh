#!/usr/bin/env bash
set -euo pipefail

# Calcular ruta raiz y acceder
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$RAIZ"

# Validar que existe .env de produccion
if [[ ! -f backend/.env.production ]]; then
  echo "Falta backend/.env.production" >&2
  exit 1
fi

# Obtener variables
leer_env() {
  sed -n "s/^[[:space:]]*$1=//p" backend/.env.production | tail -n 1 | tr -d '\r'
}

POSTGRES_DB="$(leer_env POSTGRES_DB)"
POSTGRES_USER="$(leer_env POSTGRES_USER)"
BACKUP_R2_REMOTE="$(leer_env BACKUP_R2_REMOTE)"
BACKUP_LOCAL_RETENCION_DIAS="${BACKUP_LOCAL_RETENCION_DIAS:-$(leer_env BACKUP_LOCAL_RETENCION_DIAS)}"

: "${POSTGRES_DB:?Falta POSTGRES_DB}"
: "${POSTGRES_USER:?Falta POSTGRES_USER}"
: "${BACKUP_R2_REMOTE:?Falta BACKUP_R2_REMOTE}"

# Verificar instalacion de rclone
if ! command -v rclone >/dev/null 2>&1; then
  echo "rclone no esta instalado en el host." >&2
  exit 1
fi

BACKUP_DIR="${BACKUP_DIR:-$RAIZ/backups/postgres}"
RETENCION="${BACKUP_LOCAL_RETENCION_DIAS:-7}"
# Hora en formato UTC
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVO="$BACKUP_DIR/catalogo-$STAMP.dump"
# Crear carpeta de backups
mkdir -p "$BACKUP_DIR"

# Ejecutar pg_dump dentro del contenedor y correr desde cron
echo "Generando backup de $POSTGRES_DB..."
docker compose -f docker-compose.prod.yml exec -T db \
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > "$ARCHIVO"

# Subir archivo a bucket remoto en R2
echo "Subiendo a ${BACKUP_R2_REMOTE%/}..."
rclone copyto "$ARCHIVO" "${BACKUP_R2_REMOTE%/}/$(basename "$ARCHIVO")"

# Limpieza de archivos 
find "$BACKUP_DIR" -type f -name 'catalogo-*.dump' \
  -mtime "+$RETENCION" -delete

echo "Backup listo: $ARCHIVO"
