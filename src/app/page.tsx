'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Building2, ChevronRight, Cpu, Network, ShieldCheck, Users, Wrench } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, Eyebrow, Reveal, ScrollCue, SectionHeading } from '@/components/site/primitives'
import { WelcomeScreen } from '@/components/site/welcome-screen'
import { hasBooted } from '@/components/site/page-transition'
import { articles, formatDate, localize } from '@/lib/articles'
import { company, serviceIds } from '@/lib/site'
import { useLang } from '@/i18n/provider'

const serviceIcons = { sitac: Building2, cme: Wrench, pm: Users, enterprise: Cpu } as const

export default function Home() {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const h = t.home
  // Welcome screen hanya saat halaman Home dimuat langsung (refresh / buka pertama), bukan saat pindah dari halaman lain.
  const [showIntro, setShowIntro] = useState(() => !hasBooted())
  const [introDone, setIntroDone] = useState(() => hasBooted())

  return (
    <Layout>
      {showIntro && (
        <WelcomeScreen
          onReveal={() => setIntroDone(true)}
          onDone={() => setShowIntro(false)}
        />
      )}

      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-brand-950">
        <video
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          src="/media/hero-home.mp4"
          poster="/media/hero-home-poster.webp"
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/55 to-brand-950/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/80 via-transparent to-brand-950/30" />
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-black/45 to-transparent" />

        <div className="mx-auto w-full max-w-7xl px-5 pb-24 pt-36 sm:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Eyebrow light>{company.name}</Eyebrow>
            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              {h.titleLine1}
              <br />
              {h.titleLine2}
              <span className="text-sun-gradient">{h.titleHighlight}</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">{h.intro}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/services" variant="light">
                {h.ctaServices}
              </ButtonLink>
              <ButtonLink href="/contact" variant="ghost-light">
                {t.common.contactUs}
              </ButtonLink>
            </div>
          </motion.div>
        </div>
        <ScrollCue />
      </section>

      {/* Stats */}
      <section className="relative border-b border-neutral-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
          {h.stats.map((s, i) => (
            <Reveal
              key={s.value + i}
              delay={i * 0.08}
              className={`py-10 text-center lg:py-14 ${i % 2 === 0 ? 'border-r' : ''} ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''} border-neutral-100`}
            >
              <div className="text-4xl font-bold tracking-tight text-brand-900 lg:text-5xl">{s.value}</div>
              <div className="mt-2 text-sm font-medium uppercase tracking-[0.14em] text-neutral-500">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Services: subgrid agar ikon, judul, deskripsi, dan daftar sejajar di semua kartu */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow={h.servicesEyebrow}
            title={
              <>
                {h.servicesTitleA}
                <span className="text-brand-600">{h.servicesTitleB}</span>
              </>
            }
            description={h.servicesIntro}
          />

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {serviceIds.map((id, i) => {
              const Icon = serviceIcons[id]
              const s = h.services[id]
              return (
                <Reveal key={id} delay={i * 0.08} className="row-span-5 grid grid-rows-subgrid gap-y-0">
                  <Link
                    href={`/services#${id}`}
                    className="group row-span-5 grid grid-rows-subgrid gap-y-0 rounded-2xl bg-white p-7 ring-1 ring-black/[0.06] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(7,33,22,0.35)] hover:ring-brand-600/30"
                  >
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-white transition-colors group-hover:bg-brand-700">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mb-3 text-lg font-bold leading-snug text-brand-950">{t.serviceNames[id]}</h3>
                    <p className="pb-5 text-[0.95rem] leading-relaxed text-neutral-600">{s.description}</p>
                    <ul className="space-y-2 border-t border-neutral-100 pt-5">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm leading-snug text-neutral-600">
                          <ChevronRight className="mt-px h-4 w-4 shrink-0 text-brand-500" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <span className="inline-flex items-center gap-1 self-end pt-6 text-sm font-semibold text-brand-700">
                      {t.common.learnMore}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* About teaser */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:aspect-[5/5] lg:aspect-[4/5]">
              <Image src="/media/office-its-tower.webp" alt={h.officeAlt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/70 via-transparent to-transparent" />
            </div>
          </Reveal>

          <div>
            <SectionHeading align="left" eyebrow={h.aboutEyebrow} title={h.aboutTitle} description={h.aboutText} />
            <Reveal delay={0.1}>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {h.aboutPoints.map((f, i) => {
                  const Icon = i === 0 ? Network : ShieldCheck
                  return (
                    <div key={f.title} className="rounded-2xl border border-neutral-100 p-5">
                      <Icon className="h-5 w-5 text-brand-600" />
                      <div className="mt-3 font-semibold text-brand-950">{f.title}</div>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600">{f.text}</p>
                    </div>
                  )
                })}
              </div>
              <div className="mt-9">
                <ButtonLink href="/about" variant="outline">
                  {h.aboutCta}
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow={h.newsEyebrow} title={h.newsTitle} />
            <Reveal>
              <ButtonLink href="/media" variant="outline">
                {h.newsCta}
              </ButtonLink>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {articles.slice(0, 3).map((a, i) => {
              const l = localize(a, lang)
              return (
                <Reveal key={a.id} delay={i * 0.08} className="h-full">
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
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
                        {a.source} <span className="text-neutral-300">/</span>{' '}
                        <time dateTime={a.date} className="text-neutral-500">
                          {formatDate(a.date, lang)}
                        </time>
                      </div>
                      <h3 className="mt-3 line-clamp-3 text-lg font-bold leading-snug text-brand-950 group-hover:text-brand-700">{l.title}</h3>
                      <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand-700">
                        {t.common.readArticle} <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </a>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand title={h.ctaTitle} description={h.ctaText}>
        <ButtonLink href="/contact" variant="light">
          {t.common.contactUs}
        </ButtonLink>
        <ButtonLink href={company.email.href} variant="ghost-light">
          {t.common.email} {company.email.display}
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
