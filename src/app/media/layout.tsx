import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Media & News',
  description: 'News coverage of AKCON partnerships and projects, including collaborations with Indosat Ooredoo Hutchison, SKYLINK, Edotco, and BPOLBF.',
  alternates: { canonical: '/media' },
  openGraph: { title: 'Media & News | AKCON', description: 'News coverage of AKCON partnerships and projects, including collaborations with Indosat Ooredoo Hutchison, SKYLINK, Edotco, and BPOLBF.', url: '/media', images: ['/brand/og-image.jpg'] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
