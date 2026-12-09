'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

declare global {
  interface Window {
    __akconBooted?: boolean
  }
}

/** true setelah aplikasi selesai dimuat pertama kali; dipakai welcome screen dan animasi masuk halaman. */
export const hasBooted = () => typeof window !== 'undefined' && !!window.__akconBooted

const EASE = [0.76, 0, 0.24, 1] as const
type Phase = 'idle' | 'cover' | 'reveal'

/**
 * Transisi antar halaman: tirai hijau brand naik menutup layar, halaman berganti di baliknya,
 * lalu tirai naik keluar membuka halaman baru. Klik link internal dicegat di fase capture
 * sehingga Next.js Link tidak langsung berpindah.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('idle')
  const pending = useRef<{ href: string; from: string } | null>(null)
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    window.__akconBooted = true
  }, [])

  // Cegat klik link internal.
  useEffect(() => {
    if (reduce) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest('a')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const raw = a.getAttribute('href')
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return // file statis, misalnya PDF
      if (url.pathname === window.location.pathname) return // halaman sama: biarkan (hash/scroll)
      e.preventDefault()
      if (phase !== 'idle') return
      pending.current = { href: url.pathname + url.search + url.hash, from: window.location.pathname }
      setPhase('cover')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [phase, reduce])

  // Halaman baru sudah dirender di balik tirai: buka tirai.
  useEffect(() => {
    if (phase === 'cover' && pending.current && pathname !== pending.current.from) {
      if (fallback.current) clearTimeout(fallback.current)
      pending.current = null
      // Beri satu frame agar halaman baru selesai melukis sebelum tirai dibuka.
      requestAnimationFrame(() => setPhase('reveal'))
    }
  }, [pathname, phase])

  const onCovered = () => {
    const p = pending.current
    if (!p) return
    router.push(p.href)
    // Jaga-jaga bila navigasi gagal: jangan biarkan layar tertutup.
    fallback.current = setTimeout(() => {
      pending.current = null
      setPhase('reveal')
    }, 4000)
  }

  return (
    <>
      {children}
      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            key="curtain"
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-brand-950"
            initial={{ y: '100%' }}
            animate={phase === 'cover' ? { y: '0%' } : { y: '-100%' }}
            transition={{ duration: phase === 'cover' ? 0.55 : 0.7, ease: EASE }}
            onAnimationComplete={() => (phase === 'cover' ? onCovered() : setPhase('idle'))}
            aria-hidden
          >
            <div className="bg-grid-faint pointer-events-none absolute inset-0" />
            <div className="bg-sun-gradient absolute inset-x-0 top-0 h-[3px]" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: phase === 'cover' ? 1 : 0, scale: 1 }}
              transition={{ duration: 0.4, delay: phase === 'cover' ? 0.2 : 0 }}
              className="relative flex flex-col items-center"
            >
              <Image src="/brand/logo-white.png" alt="" width={673} height={210} className="h-10 w-auto" priority />
              <div className="mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="bg-sun-gradient h-full w-1/2 rounded-full"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
