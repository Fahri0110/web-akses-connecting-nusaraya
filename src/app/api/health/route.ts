import { NextResponse } from 'next/server'

// Dipakai healthcheck Docker dan pemantauan. Selalu dinamis agar mencerminkan proses yang hidup.
export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json(
    { status: 'ok', time: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
