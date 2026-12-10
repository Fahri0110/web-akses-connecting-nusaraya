import 'server-only'
import nodemailer, { type Transporter } from 'nodemailer'

/**
 * Pengiriman email lewat SMTP (Hostinger). Konfigurasi dari variabel lingkungan runtime container:
 * SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (atau SMTP_PASS_B64), MAIL_TO, MAIL_FROM_NAME.
 * SMTP_PASS_B64 dipakai skrip setup agar karakter khusus di password aman di file .env.
 * Bila SMTP_HOST kosong (staging), `mailEnabled` false dan API memakai mode pratinjau.
 */
const host = process.env.SMTP_HOST?.trim()
const port = Number(process.env.SMTP_PORT || 465)
const user = process.env.SMTP_USER?.trim()
const b64 = process.env.SMTP_PASS_B64?.trim()
const pass = process.env.SMTP_PASS || (b64 ? Buffer.from(b64, 'base64').toString('utf8') : undefined)
const to = process.env.MAIL_TO?.trim() || user
const fromName = process.env.MAIL_FROM_NAME?.trim() || 'Website AKCON'

export const mailEnabled = Boolean(host && user && pass && to)
export const isProduction = process.env.NEXT_PUBLIC_SITE_ENV === 'production'

let transporter: Transporter | null = null
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
  }
  return transporter
}

export async function sendMail(opts: { subject: string; text: string; html: string; replyTo?: string }) {
  await getTransporter().sendMail({
    // Pengirim harus akun yang login ke SMTP agar lolos SPF/DKIM/DMARC.
    from: { name: fromName, address: user! },
    to,
    replyTo: opts.replyTo,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
  })
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** Email notifikasi sederhana dan rapi: tabel label-nilai dengan aksen warna brand. */
export function renderTable(title: string, rows: [string, string][], note?: string) {
  const body = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 14px;border-bottom:1px solid #e3e9e5;color:#5b6b63;width:160px;vertical-align:top">${escapeHtml(k)}</td>` +
        `<td style="padding:10px 14px;border-bottom:1px solid #e3e9e5;color:#0d1b14;white-space:pre-wrap">${escapeHtml(v || '-')}</td></tr>`,
    )
    .join('')
  return `<!doctype html><html><body style="margin:0;background:#f4f6f5;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:640px;margin:24px auto;background:#ffffff;border:1px solid #e3e9e5;border-radius:12px;overflow:hidden">
<div style="height:4px;background:linear-gradient(90deg,#f7c600,#f39a1f,#e8412c)"></div>
<div style="padding:22px 24px 8px"><div style="font-size:12px;letter-spacing:2px;color:#2f8a52;font-weight:bold">WEBSITE AKCON</div>
<h1 style="margin:8px 0 0;font-size:20px;color:#0f3c27">${escapeHtml(title)}</h1></div>
<table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px">${body}</table>
${note ? `<p style="padding:16px 24px;margin:0;color:#5b6b63;font-size:12px">${escapeHtml(note)}</p>` : ''}
</div></body></html>`
}

/** Batas sederhana per IP (memori proses). Cukup untuk satu container; mencegah spam massal lewat form. */
const hits = new Map<string, number[]>()
export function rateLimited(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  arr.push(now)
  hits.set(key, arr)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
  }
  return arr.length > max
}

export const clientIp = (req: Request) =>
  req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
