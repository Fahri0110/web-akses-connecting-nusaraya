#!/usr/bin/env bash
# Deploy AKCON di VPS.
#   bash infra/deploy.sh          -> staging (akcon.biz.id, file .env, port 3700)
#   bash infra/deploy.sh prod     -> produksi (akcon.co.id, file .env.production, port 3710)
# Menarik kode terbaru branch main lewat deploy key, build image, ganti container, cek kesehatan.
# Caddy tidak disentuh skrip ini.
set -euo pipefail
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$SELF")/.."

TARGET=staging
PULLED=""
for a in "$@"; do
  case "$a" in
    prod|production) TARGET=prod ;;
    staging) TARGET=staging ;;
    --sudah-pull) PULLED=1 ;;
    *) echo "GAGAL: argumen tidak dikenal: $a (pakai: staging atau prod)"; exit 1 ;;
  esac
done

# Tarik kode dulu lalu jalankan ulang skrip versi baru, supaya skrip lama dan baru tidak tercampur.
[ -n "$PULLED" ] || { git pull --ff-only && exec bash "$SELF" "$@" --sudah-pull; }

if [ "$TARGET" = prod ]; then
  ENV_FILE=.env.production
  PROJECT=akcon-prod
else
  ENV_FILE=.env
  PROJECT=akcon
fi
[ -f "$ENV_FILE" ] || { echo "GAGAL: file $ENV_FILE belum ada."; exit 1; }
PORT="$(grep -E '^AKCON_PORT=' "$ENV_FILE" | cut -d= -f2 || true)"; PORT="${PORT:-3700}"
DC="docker compose -p $PROJECT --env-file $ENV_FILE -f infra/docker-compose.yml"

echo "> [$TARGET] build image (commit $(git rev-parse --short HEAD))"
$DC build --pull web
echo "> [$TARGET] ganti container"
$DC up -d --wait --wait-timeout 90 web

for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "> [$TARGET] sehat di 127.0.0.1:${PORT}"
    break
  fi
  [ "$i" -eq 30 ] && { echo "GAGAL: aplikasi tidak menjawab di port ${PORT}. Cek: $DC logs --tail 80 web"; exit 1; }
  sleep 2
done

docker image prune -f >/dev/null
$DC ps
echo "Deploy $TARGET selesai."
