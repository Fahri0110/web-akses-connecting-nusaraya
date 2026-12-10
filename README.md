# AKCON Website

Website company profile PT Akses Connecting Nusaraya (AKCON).

| Lingkungan | Domain | Keterangan |
| --- | --- | --- |
| Staging (pratinjau klien) | https://akcon.biz.id | `SITE_ENV=staging`: noindex, robots.txt menolak crawler, form belum tersambung email |
| Produksi | https://akcon.co.id | `SITE_ENV=production`: boleh diindeks, form kontak dan newsletter mengirim email lewat SMTP Hostinger |

## Teknologi

- Next.js 16 (App Router, output standalone), React 19, TypeScript
- Tailwind CSS 4, Framer Motion, Radix UI (Select, Toast)
- Font Plus Jakarta Sans dibundel lokal (`src/fonts`, lisensi OFL), tidak bergantung Google Fonts
- Docker + Caddy di VPS, DNS dan proxy lewat Cloudflare

## Struktur

```
src/
  app/                halaman (/, /about, /services, /media, /contact), API, robots, sitemap, ikon
    api/contact       form kontak: kirim email (produksi) atau mode pratinjau (staging)
    api/newsletter    pendaftar newsletter dikirim sebagai notifikasi email
    api/health        healthcheck container
  components/
    layout/           navbar, footer, kerangka halaman
    site/             komponen bersama (hero, heading, tombol, CTA)
    ui/               komponen shadcn/ui yang dipakai
  i18n/               dua bahasa: dict.ts (semua teks EN dan ID), provider (toggle), server (cookie)
  lib/
    site.ts           data perusahaan: alamat, telepon, email, sertifikasi, media sosial
    mailer.ts         SMTP, template email, pembatas kiriman per IP
    articles.ts       daftar liputan media
public/
  brand/              logo dan gambar OG (pratinjau link)
  media/              video hero terkompres, poster, foto, company profile PDF
infra/
  docker-compose.yml  container web di 127.0.0.1:3700
  akcon.caddy         blok Caddy staging (akcon.biz.id)
  akcon-prod.caddy    blok Caddy produksi (akcon.co.id)
  setup-vps.sh        setup awal VPS dan staging (deploy key, clone, .env, container, Caddy)
  setup-prod.sh       setup produksi (.env.production, uji SMTP, container, email uji, Caddy)
  deploy.sh           deploy staging atau produksi
```

## Pengembangan lokal

```bash
npm ci
npm run dev        # http://localhost:3000
npm run check      # lint + type check
npm run build
```

## Deploy ke VPS

Repo ada di `/home/genz-by-1rupiah/akcon`, ditarik lewat deploy key (read-only).

```bash
cd ~/akcon
bash infra/deploy.sh          # staging  (akcon.biz.id, .env, port 3700)
bash infra/deploy.sh prod     # produksi (akcon.co.id, .env.production, port 3710)
```

Skrip menarik commit terbaru dari branch `main`, build image, mengganti container, lalu mengecek `/api/health`.
Staging dan produksi memakai kode yang sama tetapi container terpisah; produksi hanya berubah saat `deploy.sh prod` dijalankan.

`.env.production` berisi kredensial SMTP (password disimpan base64) dan tidak masuk git.
Untuk mengganti akun SMTP: hapus file itu lalu jalankan `bash infra/setup-prod.sh`.

## Ubah konten

- Teks seluruh halaman (EN dan ID): `src/i18n/dict.ts`
- Alamat, telepon, email, jam kerja, sertifikasi, link media sosial: `src/lib/site.ts`
  (ikon Instagram dan LinkedIn di footer otomatis muncul begitu URL-nya diisi)
- Daftar liputan media: `src/lib/articles.ts`

## Lisensi

Proprietary. Hak cipta PT Akses Connecting Nusaraya.
