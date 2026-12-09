'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Mail, Menu, X } from 'lucide-react'
import { company, navItems } from '@/lib/site'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Tutup menu mobile saat pindah halaman.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled || open
          ? 'border-b border-black/5 bg-white/90 shadow-[0_8px_30px_-12px_rgba(7,33,22,0.18)] backdrop-blur-xl'
          : 'border-b border-transparent bg-white/75 backdrop-blur-md',
      )}
    >
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${company.shortName} home`}>
          <Image src="/brand/logo-color.png" alt={company.shortName} width={367} height={114} priority className="h-9 w-auto" />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative rounded-full px-4 py-2 text-[0.92rem] font-medium transition-colors',
                isActive(item.href) ? 'text-brand-900' : 'text-neutral-600 hover:text-brand-900',
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <motion.span
                  layoutId="nav-active"
                  className="bg-sun-gradient absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={company.webmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <Mail className="h-4 w-4" />
            Webmail
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-brand-950 transition-colors hover:bg-brand-50 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden border-t border-black/5 bg-white md:hidden"
          >
            <div className="space-y-1 px-5 pb-6 pt-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium transition-colors',
                    isActive(item.href) ? 'bg-brand-50 text-brand-900' : 'text-neutral-700 hover:bg-neutral-50',
                  )}
                >
                  {item.label}
                  {isActive(item.href) && <span className="bg-sun-gradient h-2 w-2 rounded-full" />}
                </Link>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-brand-900 px-4 py-3 text-sm font-semibold text-white"
                >
                  Get a Quote
                </Link>
                <a
                  href={company.webmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-900/15 px-4 py-3 text-sm font-semibold text-brand-900"
                >
                  <Mail className="h-4 w-4" /> Webmail
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
