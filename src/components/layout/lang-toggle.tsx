'use client'

import { useId } from 'react'
import { motion } from 'framer-motion'
import { LANGS } from '@/i18n/config'
import { useLang } from '@/i18n/provider'
import { cn } from '@/lib/utils'

/** Pengalih bahasa EN / ID berbentuk pil. `tone` menyesuaikan navbar transparan atau putih. */
export function LangToggle({ tone = 'dark', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const { lang, setLang, t } = useLang()
  const uid = useId() // satu ID animasi per instance (navbar desktop dan mobile dirender bersamaan)
  const light = tone === 'light'
  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={cn(
        'relative inline-flex items-center rounded-full p-1 text-xs font-bold tracking-wider transition-colors',
        light ? 'bg-white/10 ring-1 ring-white/25' : 'bg-brand-50 ring-1 ring-brand-900/10',
        className,
      )}
    >
      {LANGS.map((l) => {
        const on = l === lang
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={on}
            lang={l}
            title={l === 'id' ? 'Bahasa Indonesia' : 'English'}
            className={cn(
              'relative z-10 h-7 min-w-[2.5rem] rounded-full px-2.5 uppercase transition-colors',
              on ? (light ? 'text-brand-950' : 'text-white') : light ? 'text-white/75 hover:text-white' : 'text-brand-900/60 hover:text-brand-900',
            )}
          >
            {on && (
              <motion.span
                layoutId={`lang-pill-${uid}`}
                className={cn('absolute inset-0 -z-10 rounded-full', light ? 'bg-white' : 'bg-brand-900')}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            {l}
          </button>
        )
      })}
    </div>
  )
}
