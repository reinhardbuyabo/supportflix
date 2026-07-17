#!/bin/bash
set -euo pipefail

BACKUP_DIR="backups"
DB_NAME="supportflix"
DB_USER="root"
DB_HOST="localhost"
TIMESTAMP=$(date +%F_%H%M%S)
FILENAME="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.dump"

mkdir -p "$BACKUP_DIR"

pg_dump \
  --host="$DB_HOST" \
  --port=5432 \
  --username="$DB_USER" \
  --dbname="$DB_NAME" \
  --format=custom \
  --file="$FILENAME"

echo "Backup written to $FILENAME"

ls -t "$BACKUP_DIR"/*.dump 2>/dev/null | tail -n +8 | xargs -r rm
echo "Old backups cleaned (kept last 7)"
