'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Muncul halus saat masuk viewport. Hormati prefers-reduced-motion. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em]',
        light ? 'text-white/80' : 'text-brand-600',
      )}
    >
      <span className="bg-sun-gradient h-[2px] w-7 rounded-full" />
      {children}
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  light = false,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: 'center' | 'left'
  light?: boolean
}) {
  return (
    <Reveal className={cn('max-w-3xl', align === 'center' ? 'mx-auto text-center' : '')}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          'mt-4 text-3xl font-bold leading-[1.15] sm:text-4xl lg:text-[2.75rem]',
          light ? 'text-white' : 'text-brand-950',
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('mt-5 text-lg leading-relaxed', light ? 'text-white/70' : 'text-neutral-600')}>{description}</p>
      )}
    </Reveal>
  )
}

type HeroMedia =
  | { kind: 'video'; src: string; poster: string }
  | { kind: 'image'; src: string; position?: string }

/** Hero halaman dalam: video/gambar penuh dengan gradasi gelap supaya teks putih selalu terbaca. */
export function PageHero({
  media,
  eyebrow,
  title,
  description,
  children,
  overlap = false,
  softTop = false,
  minHeight,
}: {
  media: HeroMedia
  eyebrow: string
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  /** Sisakan ruang bawah untuk kartu yang menumpuk ke hero. */
  overlap?: boolean
  /** Gradasi lebih tipis di bagian atas, supaya isi foto (misalnya papan nama) tetap terbaca. */
  softTop?: boolean
  /** Ganti tinggi minimum hero (kelas Tailwind). */
  minHeight?: string
}) {
  const reduce = useReducedMotion()
  return (
    <section
      className={cn(
        'relative isolate flex items-end overflow-hidden bg-brand-950',
        minHeight ?? 'min-h-[100svh]',
      )}
    >
      {media.kind === 'video' ? (
        <video
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          src={media.src}
          poster={media.poster}
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          style={{ objectPosition: media.position ?? 'center' }}
          src={media.src}
          alt=""
          aria-hidden
        />
      )}
      {/* Bayangan tipis di atas agar menu navbar putih tetap terbaca di atas foto terang */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-black/50 to-transparent" />
      {softTop ? (
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950 via-brand-950/55 via-45% to-transparent" />
      ) : (
        <>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950 via-brand-950/60 to-brand-950/25" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/70 via-transparent to-transparent" />
        </>
      )}

      <div className={cn('mx-auto w-full max-w-7xl px-5 pt-32 sm:px-8', overlap ? 'pb-28 lg:pb-36' : 'pb-28 lg:pb-32')}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl">{title}</h1>
          {description && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl">{description}</p>}
          {children}
        </motion.div>
      </div>
      {!overlap && <ScrollCue />}
    </section>
  )
}

/** Indikator gulir di bawah hero layar penuh. */
export function ScrollCue() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-7 flex justify-center" aria-hidden>
      <div className="flex h-11 w-7 items-start justify-center rounded-full border border-white/40 p-1.5">
        <motion.span
          className="bg-sun-gradient block h-2.5 w-1 rounded-full"
          animate={{ y: [0, 14, 0], opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  className,
  external = false,
  download = false,
}: {
  href: string
  children: React.ReactNode
  variant?: 'primary' | 'light' | 'ghost-light' | 'outline'
  className?: string
  external?: boolean
  download?: boolean
}) {
  const styles = {
    primary: 'bg-brand-900 text-white hover:bg-brand-700 shadow-sm shadow-brand-950/20',
    light: 'bg-white text-brand-950 hover:bg-brand-50',
    'ghost-light': 'border border-white/30 text-white hover:bg-white/10 hover:border-white/60',
    outline: 'border border-brand-900/20 text-brand-900 hover:border-brand-900/50 hover:bg-brand-50',
  }[variant]
  const cls = cn(
    'group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[0.95rem] font-semibold transition-all',
    styles,
    className,
  )
  const inner = (
    <>
      {children}
      {!download && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
    </>
  )
  if (external || download || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...(download ? { download: true } : {})}
      >
        {inner}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  )
}

/** Pita ajakan di akhir halaman. */
export function CtaBand({
  title,
  description,
  children,
}: {
  title: React.ReactNode
  description: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="px-5 pb-20 sm:px-8 lg:pb-28">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-14 text-center sm:px-12 lg:py-20">
        <div className="bg-grid-faint pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sun-500/25 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-400/25 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">{title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-white/75">{description}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
        </div>
      </Reveal>
    </section>
  )
}
