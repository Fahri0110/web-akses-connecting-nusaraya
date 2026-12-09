#!/usr/bin/env bash
# Deploy AKCON di VPS: bash infra/deploy.sh
# Menarik kode terbaru branch main dari GitHub lewat deploy key, build image, ganti container, cek kesehatan.
# Caddy tidak disentuh skrip ini.
set -euo pipefail
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$SELF")/.."

# Tarik kode dulu lalu jalankan ulang skrip versi baru, supaya skrip lama dan baru tidak tercampur.
[ "${1:-}" = "--sudah-pull" ] || { git pull --ff-only && exec bash "$SELF" --sudah-pull; }

[ -f .env ] || { echo "GAGAL: file .env belum ada. Salin dari .env.example dulu."; exit 1; }
PORT="$(grep -E '^AKCON_PORT=' .env | cut -d= -f2 || true)"; PORT="${PORT:-3700}"
DC="docker compose --env-file .env -f infra/docker-compose.yml"

echo "> build image (commit $(git rev-parse --short HEAD))"
$DC build --pull web
echo "> ganti container"
$DC up -d --wait --wait-timeout 90 web

for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "> sehat di 127.0.0.1:${PORT}"
    break
  fi
  [ "$i" -eq 30 ] && { echo "GAGAL: aplikasi tidak menjawab di port ${PORT}. Cek: $DC logs --tail 80 web"; exit 1; }
  sleep 2
done

docker image prune -f >/dev/null
$DC ps
echo "Deploy selesai."
