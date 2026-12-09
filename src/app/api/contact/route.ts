import { NextResponse } from 'next/server'

// STAGING: form belum tersambung ke email perusahaan. Data divalidasi lalu dibalas sukses
// tanpa dikirim ke mana pun. Saat produksi, sambungkan SMTP/penyedia email di titik yang ditandai.

const SERVICES = new Set([
  'Site Acquisition (SITAC)',
  'Civil Mechanical Electrical (CME)',
  'Project Management',
  'Enterprise System & IT Solutions',
  'General Consultation',
])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Payload = {
  name?: unknown
  email?: unknown
  phone?: unknown
  company?: unknown
  service?: unknown
  message?: unknown
  website?: unknown // honeypot: selalu kosong bila diisi manusia
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function POST(request: Request) {
  let body: Payload
  try {
    body = (await request.json()) as Payload
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  // Bot mengisi field tersembunyi: balas sukses supaya tidak mencoba lagi.
  if (str(body.website, 200)) {
    return NextResponse.json({ success: true })
  }

  const data = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 40),
    company: str(body.company, 160),
    service: str(body.service, 80),
    message: str(body.message, 5000),
  }

  const errors: Record<string, string> = {}
  if (data.name.length < 2) errors.name = 'Please enter your full name.'
  if (!EMAIL_RE.test(data.email)) errors.email = 'Please enter a valid email address.'
  if (data.phone && !/^[+\d][\d\s().-]{5,}$/.test(data.phone)) errors.phone = 'Please enter a valid phone number.'
  if (!SERVICES.has(data.service)) errors.service = 'Please choose a service.'
  if (data.message.length < 10) errors.message = 'Please describe your needs (at least 10 characters).'

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'Please check the highlighted fields.', fields: errors }, { status: 422 })
  }

  // TODO(produksi): kirim `data` ke info@akcon.co.id lewat SMTP atau penyedia email.
  // Isi pesan sengaja tidak ditulis ke log agar data pribadi pengunjung tidak tersimpan di server.
  console.info(`[contact] submission received (service: ${data.service}) at ${new Date().toISOString()}`)

  return NextResponse.json({ success: true })
}
