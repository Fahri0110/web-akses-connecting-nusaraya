import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Founded in 2024, PT Akses Connecting Nusaraya (AKCON) partners with telecommunication providers across Indonesia. Learn about our history, values, leadership, and ISO certifications.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About Us | AKCON', description: 'Founded in 2024, PT Akses Connecting Nusaraya (AKCON) partners with telecommunication providers across Indonesia. Learn about our history, values, leadership, and ISO certifications.', url: '/about', images: ['/brand/og-image.jpg'] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
