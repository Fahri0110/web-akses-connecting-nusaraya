import { NextResponse } from 'next/server'
import { clientIp, isProduction, mailEnabled, rateLimited, renderTable, sendMail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Pendaftar newsletter dikirim sebagai notifikasi email ke inbox perusahaan. */
export async function POST(request: Request) {
  let email = ''
  let honeypot = ''
  try {
    const body = (await request.json()) as Record<string, unknown>
    email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : ''
    honeypot = typeof body.website === 'string' ? body.website : ''
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
  if (honeypot) return NextResponse.json({ success: true })
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Invalid email.' }, { status: 422 })
  if (rateLimited(`newsletter:${clientIp(request)}`, 3, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  if (!mailEnabled) {
    if (isProduction) {
      console.error('[newsletter] SMTP is not configured in production')
      return NextResponse.json({ error: 'Email service unavailable.' }, { status: 503 })
    }
    return NextResponse.json({ success: true, preview: true })
  }

  try {
    await sendMail({
      subject: `[Website] Pendaftar newsletter baru: ${email}`,
      replyTo: email,
      text: `Email: ${email}\nWaktu: ${new Date().toISOString()}`,
      html: renderTable('Pendaftar newsletter baru', [
        ['Email', email],
        ['Waktu', new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB'],
      ]),
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[newsletter] send failed:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Failed to subscribe.' }, { status: 502 })
  }
}
