import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Site Acquisition (SITAC), Civil Mechanical Electrical (CME), Project Management, and Enterprise System & IT Solutions from AKCON, delivered to the highest quality standards.',
  alternates: { canonical: '/services' },
  openGraph: { title: 'Services | AKCON', description: 'Site Acquisition (SITAC), Civil Mechanical Electrical (CME), Project Management, and Enterprise System & IT Solutions from AKCON, delivered to the highest quality standards.', url: '/services', images: ['/brand/og-image.jpg'] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
