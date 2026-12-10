'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, CheckCircle2, Search, X } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { PageHero, Reveal, SectionHeading } from '@/components/site/primitives'
import { articles, formatDate, localize } from '@/lib/articles'
import { useLang } from '@/i18n/provider'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Media() {
  const { t, lang } = useLang()
  const m = t.media
  const [query, setQuery] = useState('')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [sending, setSending] = useState(false)

  const featured = articles[0]
  const fl = localize(featured, lang)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return articles
    return articles.filter((a) => {
      const l = localize(a, lang)
      return [l.title, l.excerpt, a.source, ...l.tags].some((x) => x.toLowerCase().includes(q))
    })
  }, [query, lang])

  // Pendaftar dikirim ke /api/newsletter (produksi: notifikasi email ke inbox perusahaan).
  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError(m.invalidEmail)
      return
    }
    setEmailError('')
    setSending(true)
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (!res.ok) throw new Error()
      setSubscribed(true)
    } catch {
      setEmailError(m.subscribeFailed)
    } finally {
      setSending(false)
    }
  }

  return (
    <Layout>
      <PageHero
        media={{ kind: 'image', src: '/media/hero-media.webp', position: 'center 30%' }}
        eyebrow={m.heroEyebrow}
        title={m.heroTitle}
        description={m.heroText}
      />

      {/* Featured */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading align="left" eyebrow={m.featuredEyebrow} title={m.featuredTitle} />
          <Reveal className="mt-10">
            <a
              href={featured.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid overflow-hidden rounded-[1.75rem] bg-brand-950 ring-1 ring-black/5 lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[420px]">
                <Image
                  src={featured.image}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-center p-8 text-white sm:p-12">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-sun-400">
                  {featured.source} <span className="text-white/30">/</span>{' '}
                  <time dateTime={featured.date} className="text-white/60">
                    {formatDate(featured.date, lang)}
                  </time>
                </div>
                <h3 className="mt-5 text-2xl font-bold leading-snug sm:text-3xl">{fl.title}</h3>
                <p className="mt-5 leading-relaxed text-white/70">{fl.excerpt}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {fl.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="mt-8 inline-flex items-center gap-1.5 font-semibold text-white">
                  {m.readFull}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          </Reveal>
        </div>
      </section>

      {/* All articles */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow={m.archiveEyebrow} title={m.archiveTitle} />
            <Reveal className="w-full md:w-96">
              <label htmlFor="news-search" className="sr-only">
                {m.searchLabel}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                <input
                  id="news-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={m.searchPlaceholder}
                  className="h-12 w-full rounded-full border border-neutral-200 bg-white pl-12 pr-11 text-[0.95rem] outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
                    aria-label={m.clearSearch}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </Reveal>
          </div>

          {filtered.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {filtered.map((a, i) => {
                const l = localize(a, lang)
                return (
                <Reveal key={a.id} delay={i * 0.05} className="h-full">
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(7,33,22,0.35)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={a.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">{a.source}</div>
                      <h3 className="mt-2 line-clamp-3 font-bold leading-snug text-brand-950 group-hover:text-brand-700">
                        {l.title}
                      </h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-600">{l.excerpt}</p>
                      <div className="mt-auto flex items-center justify-between pt-5 text-xs text-neutral-500">
                        <time dateTime={a.date}>{formatDate(a.date, lang)}</time>
                        <ArrowUpRight className="h-4 w-4 text-brand-700" />
                      </div>
                    </div>
                  </a>
                </Reveal>
                )
              })}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
              <p className="text-neutral-600">
                {m.noResultsA} <span className="font-semibold text-brand-950">&ldquo;{query}&rdquo;</span>.
              </p>
              <button type="button" onClick={() => setQuery('')} className="mt-4 text-sm font-semibold text-brand-700 hover:underline">
                {m.clearSearch}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-14 sm:px-14">
          <div className="bg-grid-faint pointer-events-none absolute inset-0" aria-hidden />
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-sun-500/25 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold leading-tight text-white">{m.newsletterTitle}</h2>
              <p className="mt-3 leading-relaxed text-white/70">
                {m.newsletterText}
              </p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-5 text-white" role="status">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-sun-400" />
                <div>
                  <div className="font-semibold">{m.thanksTitle}</div>
                  <div className="text-sm text-white/70">{m.thanksText}</div>
                </div>
              </div>
            ) : (
              <form onSubmit={subscribe} noValidate>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {m.emailLabel}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? 'newsletter-error' : undefined}
                    className="h-12 flex-1 rounded-full border border-white/20 bg-white/10 px-5 text-white placeholder:text-white/50 outline-none transition focus:border-white/60 focus:ring-4 focus:ring-white/10"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="h-12 rounded-full bg-white px-7 font-semibold text-brand-950 transition-colors hover:bg-brand-50 disabled:opacity-70"
                  >
                    {sending ? '...' : m.subscribe}
                  </button>
                </div>
                {emailError && (
                  <p id="newsletter-error" className="mt-2 pl-5 text-sm text-sun-400">
                    {emailError}
                  </p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </Layout>
  )
}
