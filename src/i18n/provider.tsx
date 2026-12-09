'use client'

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LANG_COOKIE, type Lang } from './config'
import { dictionaries, type Dict } from './dict'

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void }
const LangContext = createContext<Ctx | null>(null)

/**
 * Bahasa disimpan di cookie supaya server langsung merender bahasa yang benar (tanpa kedip).
 * Ganti bahasa tidak me-reload halaman; posisi baca dijaga dengan menambatkan elemen yang sedang terlihat.
 */
export function LanguageProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const anchor = useRef<{ el: Element; top: number } | null>(null)
  const router = useRouter()

  const setLang = useCallback((next: Lang) => {
    if (next === lang) return
    // Tambatkan elemen di tengah layar, lalu kembalikan posisinya setelah teks berganti.
    const probe = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
    const el = probe?.closest('section, footer, header') ?? null
    anchor.current = el ? { el, top: el.getBoundingClientRect().top } : null
    document.cookie = `${LANG_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`
    document.documentElement.lang = next
    setLangState(next)
    // Segarkan bagian server (judul tab dan metadata) tanpa reload; posisi scroll tidak berubah.
    router.refresh()
  }, [lang, router])

  useLayoutEffect(() => {
    const a = anchor.current
    if (!a) return
    anchor.current = null
    if (!a.el.isConnected) return
    const delta = a.el.getBoundingClientRect().top - a.top
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior })
  }, [lang])

  const value = useMemo(() => ({ lang, t: dictionaries[lang], setLang }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}
