#!/usr/bin/env bash
# Setup awal AKCON staging (akcon.biz.id) di VPS. Dikirim dan dijalankan dari laptop (blok PowerShell).
# Aman dijalankan ulang: langkah yang sudah beres dilewati. Deploy berikutnya cukup: bash ~/akcon/infra/deploy.sh
set -euo pipefail

REPO_SLUG="Fahri0110/web-akses-connecting-nusaraya"
SSH_ALIAS="github-akcon"
REPO="git@${SSH_ALIAS}:${REPO_SLUG}.git"
DIR="$HOME/akcon"
BRANCH="main"
KEY="$HOME/.ssh/akcon_deploy_ed25519"
DOMAIN="akcon.biz.id"
PORT=3700
CADDYFILE=/etc/caddy/Caddyfile

gagal() { echo "GAGAL: $*" >&2; exit 1; }
langkah() { echo; echo "==> $*"; }

langkah "Cek perkakas"
for c in git docker curl ssh-keygen caddy; do command -v "$c" >/dev/null || gagal "$c belum terpasang"; done
docker compose version >/dev/null 2>&1 || gagal "docker compose belum terpasang"
docker info >/dev/null 2>&1 || gagal "user $(whoami) belum bisa memakai docker"
if ! docker ps --format '{{.Names}}' | grep -qx akcon-web; then
  if ss -ltnH "sport = :${PORT}" | grep -q .; then gagal "port ${PORT} sudah dipakai aplikasi lain"; fi
fi
echo "OK"

langkah "Deploy key GitHub"
mkdir -p "$HOME/.ssh" && chmod 700 "$HOME/.ssh"
if [ ! -f "$KEY" ]; then
  ssh-keygen -t ed25519 -N "" -C "vps-${DOMAIN}-deploy" -f "$KEY" >/dev/null
  echo "Key baru dibuat: $KEY"
else
  echo "Key sudah ada: $KEY"
fi
touch "$HOME/.ssh/config" && chmod 600 "$HOME/.ssh/config"
if ! grep -q "^Host ${SSH_ALIAS}\$" "$HOME/.ssh/config"; then
  printf '\nHost %s\n  HostName github.com\n  User git\n  IdentityFile %s\n  IdentitiesOnly yes\n  StrictHostKeyChecking accept-new\n' \
    "$SSH_ALIAS" "$KEY" >> "$HOME/.ssh/config"
  echo "Alias SSH ${SSH_ALIAS} ditambahkan ke ~/.ssh/config"
fi

if ! git ls-remote "$REPO" HEAD >/dev/null 2>&1; then
  echo
  echo "Deploy key belum terdaftar di GitHub. Kirim public key di bawah ini ke Fahri:"
  echo "  Repo ${REPO_SLUG} > Settings > Deploy keys > Add deploy key"
  echo "  Title: VPS ${DOMAIN}   (JANGAN centang Allow write access)"
  echo "----------------------------------------------------------------"
  cat "${KEY}.pub"
  echo "----------------------------------------------------------------"
  echo "Menunggu key ditambahkan (cek tiap 15 detik, maksimal 30 menit). Ctrl+C untuk berhenti; jalankan ulang skrip ini nanti."
  for i in $(seq 1 120); do
    sleep 15
    if git ls-remote "$REPO" HEAD >/dev/null 2>&1; then break; fi
    printf '.'
    [ "$i" -eq 120 ] && { echo; gagal "deploy key belum aktif setelah 30 menit. Jalankan ulang skrip ini setelah Fahri menambahkannya."; }
  done
  echo
fi
echo "Akses GitHub OK"

langkah "Ambil kode ke $DIR"
git ls-remote --exit-code --heads "$REPO" "$BRANCH" >/dev/null 2>&1 \
  || gagal "branch $BRANCH belum ada di GitHub. Jalankan dulu blok PowerShell di laptop (push), lalu ulangi skrip ini."
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" remote set-url origin "$REPO"
  git -C "$DIR" fetch origin "$BRANCH"
  git -C "$DIR" checkout -B "$BRANCH" "origin/$BRANCH"
  git -C "$DIR" branch --set-upstream-to "origin/$BRANCH" >/dev/null
elif [ -d "$DIR" ] && [ -n "$(ls -A "$DIR")" ]; then
  gagal "$DIR sudah ada dan tidak kosong. Pindahkan isinya dulu."
else
  git clone --branch "$BRANCH" "$REPO" "$DIR"
fi
cd "$DIR"
[ -f infra/deploy.sh ] || gagal "kode baru belum ada di branch $BRANCH. Jalankan dulu blok PowerShell di laptop (push), lalu ulangi skrip ini."
echo "Branch: $(git branch --show-current), commit: $(git log -1 --format='%h %s')"

langkah "File .env"
if [ ! -f .env ]; then
  cp .env.example .env
  chmod 600 .env
  echo ".env dibuat dari .env.example (SITE_URL=https://${DOMAIN}, SITE_ENV=staging, AKCON_PORT=${PORT})"
else
  echo ".env sudah ada, tidak diubah"
fi

langkah "Build dan jalankan container"
bash infra/deploy.sh

langkah "Caddy"
if sudo grep -qE "^${DOMAIN//./\\.} \{" "$CADDYFILE"; then
  echo "Blok ${DOMAIN} sudah ada di ${CADDYFILE}, dilewati"
else
  BAK="${CADDYFILE}.bak-akcon-$(date +%Y%m%d-%H%M%S)"
  sudo cp "$CADDYFILE" "$BAK"
  echo "Cadangan: $BAK"
  { echo; cat infra/akcon.caddy; } | sudo tee -a "$CADDYFILE" >/dev/null
  if ! sudo caddy validate --config "$CADDYFILE" --adapter caddyfile; then
    sudo cp "$BAK" "$CADDYFILE"
    gagal "Caddyfile tidak valid, sudah dikembalikan dari cadangan. Simpan output di atas untuk pengecekan."
  fi
  sudo systemctl reload caddy
  echo "Caddy di-reload"
fi

langkah "Cek HTTPS ${DOMAIN} (sertifikat bisa butuh 1 sampai 2 menit)"
ok=""
for i in $(seq 1 24); do
  code="$(curl -s -o /dev/null -w '%{http_code}' --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/api/health" || true)"
  if [ "$code" = "200" ]; then ok=1; break; fi
  sleep 5
done
if [ -n "$ok" ]; then
  echo
  echo "BERES: https://${DOMAIN} sudah tayang dari VPS."
  echo "Langkah berikutnya: di Cloudflare ubah record ${DOMAIN} dan www ke Proxied (awan oranye)."
else
  echo
  echo "Container jalan, tapi HTTPS belum siap. Biasanya karena DNS ${DOMAIN} belum mengarah ke IP VPS"
  echo "atau masih Proxied saat sertifikat pertama diminta. Cek: sudo journalctl -u caddy -n 50 --no-pager"
fi
