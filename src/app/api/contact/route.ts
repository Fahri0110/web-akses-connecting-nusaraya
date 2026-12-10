import { NextResponse } from 'next/server'
import { clientIp, isProduction, mailEnabled, rateLimited, renderTable, sendMail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

// Nilai layanan yang diterima (label EN dan ID dari form).
const SERVICES = new Set([
  'Site Acquisition (SITAC)',
  'Civil Mechanical Electrical (CME)',
  'Project Management',
  'Manajemen Proyek',
  'Enterprise System & IT Solutions',
  'Sistem Enterprise & Solusi TI',
  'General Consultation',
  'Konsultasi Umum',
])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Payload = Record<string, unknown>
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function POST(request: Request) {
  let body: Payload
  try {
    body = (await request.json()) as Payload
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  // Bot mengisi field tersembunyi: balas sukses supaya tidak mencoba lagi, tanpa mengirim apa pun.
  if (str(body.website, 200)) return NextResponse.json({ success: true })

  const data = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 40),
    company: str(body.company, 160),
    service: str(body.service, 80),
    message: str(body.message, 5000),
  }

  const errors: Record<string, string> = {}
  if (data.name.length < 2) errors.name = 'invalid'
  if (!EMAIL_RE.test(data.email)) errors.email = 'invalid'
  if (data.phone && !/^[+\d][\d\s().-]{5,}$/.test(data.phone)) errors.phone = 'invalid'
  if (!SERVICES.has(data.service)) errors.service = 'invalid'
  if (data.message.length < 10) errors.message = 'invalid'
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'Please check the highlighted fields.', fields: errors }, { status: 422 })
  }

  if (rateLimited(`contact:${clientIp(request)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  if (!mailEnabled) {
    // Staging: belum tersambung email. Produksi tanpa SMTP dianggap salah konfigurasi, jangan pura-pura sukses.
    if (isProduction) {
      console.error('[contact] SMTP is not configured in production')
      return NextResponse.json({ error: 'Email service unavailable.' }, { status: 503 })
    }
    console.info(`[contact] preview mode, not sent (service: ${data.service})`)
    return NextResponse.json({ success: true, preview: true })
  }

  const lang = request.headers.get('cookie')?.match(/akcon_lang=(\w+)/)?.[1] === 'id' ? 'Indonesia' : 'English'
  const rows: [string, string][] = [
    ['Nama', data.name],
    ['Email', data.email],
    ['Telepon', data.phone],
    ['Perusahaan', data.company],
    ['Layanan', data.service],
    ['Pesan', data.message],
    ['Bahasa halaman', lang],
  ]
  try {
    await sendMail({
      subject: `[Website] Pesan baru dari ${data.name} (${data.service})`,
      replyTo: `${data.name.replace(/[<>"\r\n]/g, '')} <${data.email}>`,
      text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n') + '\n\nBalas email ini untuk menjawab pengirim.',
      html: renderTable('Pesan baru dari form kontak', rows, 'Klik Balas untuk menjawab langsung ke pengirim.'),
    })
    console.info(`[contact] sent (service: ${data.service})`)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[contact] send failed:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Failed to send message.' }, { status: 502 })
  }
}
