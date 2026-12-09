import type { Metadata } from 'next'
import { getDict } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = (await getDict()).meta.contact
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: '/contact' },
    openGraph: { title: `${m.title} | AKCON`, description: m.description, url: '/contact', images: ['/brand/og-image.jpg'] },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
