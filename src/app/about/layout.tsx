import type { Metadata } from 'next'
import { getDict } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = (await getDict()).meta.about
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: '/about' },
    openGraph: { title: `${m.title} | AKCON`, description: m.description, url: '/about', images: ['/brand/og-image.jpg'] },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
