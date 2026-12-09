import type { Metadata } from 'next'
import { getDict } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = (await getDict()).meta.services
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: '/services' },
    openGraph: { title: `${m.title} | AKCON`, description: m.description, url: '/services', images: ['/brand/og-image.jpg'] },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
