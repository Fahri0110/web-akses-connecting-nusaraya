import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact PT Akses Connecting Nusaraya (AKCON) at ITS Tower, Pasar Minggu, South Jakarta. Call +62 21 2784 2429 or email info@akcon.co.id.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact Us | AKCON', description: 'Contact PT Akses Connecting Nusaraya (AKCON) at ITS Tower, Pasar Minggu, South Jakarta. Call +62 21 2784 2429 or email info@akcon.co.id.', url: '/contact', images: ['/brand/og-image.jpg'] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
