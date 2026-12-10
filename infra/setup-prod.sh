#!/usr/bin/env bash
# Setup produksi AKCON (akcon.co.id) di VPS. Aman dijalankan ulang.
#   bash infra/setup-prod.sh         Tahap 1: .env.production + uji SMTP + deploy container prod + email uji
#   bash infra/setup-prod.sh caddy   Tahap 2 (setelah DNS akcon.co.id & www mengarah ke IP VPS): pasang Caddy + cek HTTPS
set -euo pipefail
cd "$(dirname "$0")/.."

DOMAIN="akcon.co.id"
PORT=3710
ENV_FILE=.env.production
CADDYFILE=/etc/caddy/Caddyfile

gagal() { echo "GAGAL: $*" >&2; exit 1; }
langkah() { echo; echo "==> $*"; }

uji_smtp() { # $1 user, $2 password (lewat env, tidak muncul di daftar proses)
  SMTP_TEST_USER="$1" SMTP_TEST_PASS="$2" python3 - <<'PY'
import os, smtplib, ssl, sys
try:
    with smtplib.SMTP_SSL("smtp.hostinger.com", 465, context=ssl.create_default_context(), timeout=15) as s:
        s.login(os.environ["SMTP_TEST_USER"], os.environ["SMTP_TEST_PASS"])
    print("Login SMTP berhasil")
except smtplib.SMTPAuthenticationError:
    print("Login SMTP ditolak: email atau password salah"); sys.exit(2)
except Exception as e:
    print(f"Tidak bisa terhubung ke smtp.hostinger.com:465 ({e})"); sys.exit(3)
PY
}

tahap_app() {
  langkah "Ambil kode terbaru"
  git pull --ff-only
  [ -f infra/akcon-prod.caddy ] || gagal "kode produksi belum ada di main. Push dari laptop dulu."

  langkah "File $ENV_FILE"
  if [ -f "$ENV_FILE" ]; then
    echo "$ENV_FILE sudah ada, dipakai apa adanya. (Hapus file itu lalu jalankan ulang bila ingin mengganti akun SMTP.)"
  else
    read -r -p "Akun email pengirim (login SMTP) [info@akcon.co.id]: " SMTP_USER
    SMTP_USER="${SMTP_USER:-info@akcon.co.id}"
    read -r -p "Email penerima pesan form [${SMTP_USER}]: " MAIL_TO
    MAIL_TO="${MAIL_TO:-$SMTP_USER}"
    while true; do
      read -r -s -p "Password email ${SMTP_USER} (tidak tampil saat diketik): " P1; echo
      read -r -s -p "Ulangi password: " P2; echo
      [ -n "$P1" ] && [ "$P1" = "$P2" ] && break
      echo "Password kosong atau tidak sama, ulangi."
    done
    langkah "Uji login SMTP Hostinger"
    uji_smtp "$SMTP_USER" "$P1" || gagal "perbaiki akun/password lalu jalankan ulang skrip ini."
    B64="$(printf '%s' "$P1" | base64 -w0)"
    unset P1 P2
    umask 077
    cat > "$ENV_FILE" <<EOF
# Produksi akcon.co.id. File ini berisi rahasia: jangan di-commit, jangan dibagikan.
SITE_URL=https://${DOMAIN}
SITE_ENV=production
AKCON_PORT=${PORT}
CONTAINER_NAME=akcon-web-prod
IMAGE_NAME=akcon-web:prod
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=${SMTP_USER}
SMTP_PASS_B64=${B64}
MAIL_TO=${MAIL_TO}
MAIL_FROM_NAME=Website AKCON
EOF
    chmod 600 "$ENV_FILE"
    unset B64
    echo "$ENV_FILE dibuat (izin 600)."
  fi

  langkah "Build dan jalankan container produksi"
  bash infra/deploy.sh prod --sudah-pull

  langkah "Kirim email uji lewat form kontak"
  code="$(curl -s -o /tmp/akcon-uji.json -w '%{http_code}' -X POST "http://127.0.0.1:${PORT}/api/contact" \
    -H 'Content-Type: application/json' \
    -d '{"name":"Uji Sistem Website","email":"'"$(grep -E '^MAIL_TO=' "$ENV_FILE" | cut -d= -f2)"'","service":"General Consultation","message":"Ini email uji otomatis dari setup produksi akcon.co.id. Bila email ini masuk, form kontak sudah tersambung."}')"
  if [ "$code" = "200" ]; then
    echo "Email uji terkirim. Cek inbox $(grep -E '^MAIL_TO=' "$ENV_FILE" | cut -d= -f2) (subjek: [Website] Pesan baru dari Uji Sistem Website)."
  else
    echo "Email uji GAGAL (HTTP $code): $(cat /tmp/akcon-uji.json)"
    docker logs --tail 20 akcon-web-prod 2>&1 | grep -i contact || true
    gagal "pengiriman email belum berhasil."
  fi
  rm -f /tmp/akcon-uji.json

  echo
  echo "TAHAP 1 BERES. Container produksi jalan di 127.0.0.1:${PORT} (belum publik)."
  echo "Berikutnya: ubah DNS di Cloudflare (A @ dan A www ke IP VPS, DNS only), lalu jalankan:"
  echo "  bash ~/akcon/infra/setup-prod.sh caddy"
}

tahap_caddy() {
  langkah "Cek DNS ${DOMAIN} mengarah ke VPS"
  ip_vps="$(curl -s4 https://ifconfig.me || hostname -I | awk '{print $1}')"
  for h in "$DOMAIN" "www.$DOMAIN"; do
    got="$(getent ahostsv4 "$h" | awk '{print $1}' | head -1)"
    echo "$h -> ${got:-tidak ada} (VPS: $ip_vps)"
    [ "$got" = "$ip_vps" ] || gagal "$h belum mengarah ke $ip_vps. Pastikan record A di Cloudflare DNS only (abu-abu), tunggu 1 sampai 5 menit, lalu ulangi."
  done

  langkah "Caddy"
  if sudo grep -qE "^${DOMAIN//./\\.} \{" "$CADDYFILE"; then
    echo "Blok ${DOMAIN} sudah ada, dilewati."
  else
    BAK="${CADDYFILE}.bak-akcon-prod-$(date +%Y%m%d-%H%M%S)"
    sudo cp "$CADDYFILE" "$BAK"
    echo "Cadangan: $BAK"
    { echo; cat infra/akcon-prod.caddy; } | sudo tee -a "$CADDYFILE" >/dev/null
    if ! sudo caddy validate --config "$CADDYFILE" --adapter caddyfile; then
      sudo cp "$BAK" "$CADDYFILE"
      gagal "Caddyfile tidak valid, sudah dikembalikan dari cadangan. Simpan output di atas untuk pengecekan."
    fi
  fi
  sudo systemctl reload caddy
  echo "Caddy di-reload"

  langkah "Cek HTTPS ${DOMAIN} (sertifikat bisa butuh 1 sampai 2 menit)"
  for i in $(seq 1 36); do
    c1="$(curl -s -o /dev/null -w '%{http_code}' --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/api/health" || true)"
    c2="$(curl -s -o /dev/null -w '%{http_code}' --resolve "www.${DOMAIN}:443:127.0.0.1" "https://www.${DOMAIN}/" || true)"
    if [ "$c1" = "200" ] && [ "$c2" = "301" -o "$c2" = "308" ]; then
      echo
      echo "BERES: https://${DOMAIN} tayang dari VPS, www dialihkan ke domain utama."
      echo "Langkah terakhir: di Cloudflare ubah record @ dan www ke Proxied (awan oranye)."
      return
    fi
    sleep 5
  done
  gagal "HTTPS belum siap. Cek: sudo journalctl -u caddy -n 60 --no-pager"
}

case "${1:-}" in
  "") tahap_app ;;
  caddy) tahap_caddy ;;
  *) gagal "argumen tidak dikenal: $1 (kosongkan, atau: caddy)" ;;
esac
