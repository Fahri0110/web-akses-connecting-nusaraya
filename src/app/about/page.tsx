'use client'

import Image from 'next/image'
import { Award, Heart, Lightbulb, MapPin, Quote, ShieldCheck, Users } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, PageHero, Reveal, SectionHeading } from '@/components/site/primitives'
import { company } from '@/lib/site'
import { useLang } from '@/i18n/provider'

const valueIcons = [Lightbulb, Users, ShieldCheck, Heart]

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export default function About() {
  const { t } = useLang()
  const a = t.about
  return (
    <Layout>
      <PageHero
        media={{ kind: 'video', src: '/media/hero-about.mp4', poster: '/media/hero-about-poster.webp' }}
        eyebrow={a.heroEyebrow}
        title={company.name}
        description={a.heroText}
      />

      {/* History */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading align="left" eyebrow={a.historyEyebrow} title={a.historyTitle} />
            <Reveal delay={0.1} className="mt-6 space-y-5 text-[1.05rem] leading-relaxed text-neutral-600">
              <p>{a.historyP1}</p>
              <p>{a.historyP2}</p>
            </Reveal>
            <Reveal delay={0.15} className="mt-10 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-brand-50 p-6">
                <div className="text-4xl font-bold tracking-tight text-brand-900">27+</div>
                <div className="mt-1 text-sm font-medium text-neutral-600">{a.statProjects}</div>
              </div>
              <div className="rounded-2xl bg-brand-900 p-6">
                <div className="text-4xl font-bold tracking-tight text-white">100%</div>
                <div className="mt-1 text-sm font-medium text-white/70">{a.statSatisfaction}</div>
              </div>
            </Reveal>
          </div>

          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]">
              <Image
                src="/media/office-its-tower.webp"
                alt={a.officeAlt}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/10 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 p-5 backdrop-blur sm:inset-x-6 sm:bottom-6">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-950">
                  <MapPin className="h-4 w-4 text-brand-600" /> {a.officeLabel}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{t.company.address}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CEO message */}
      <section className="relative overflow-hidden bg-brand-950 py-20 text-white lg:py-28">
        <div className="bg-grid-faint pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
          <Reveal>
            <Quote className="h-10 w-10 text-sun-400" />
            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">{a.ceoTitle}</h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 space-y-6 text-[1.05rem] leading-[1.85] text-white/80">
            {a.ceoParagraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>
          <Reveal delay={0.15} className="mt-10 flex items-center gap-4 border-t border-white/10 pt-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sun-gradient text-sm font-bold text-brand-950">
              DA
            </div>
            <div>
              <div className="font-semibold">Deddy Amiruddin</div>
              <div className="text-sm text-white/60">{a.team[0].role}</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading eyebrow={a.valuesEyebrow} title={a.valuesTitle} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.map((v, i) => {
              const Icon = valueIcons[i]
              return (
              <Reveal key={v.title} delay={i * 0.08} className="h-full">
                <div className="h-full rounded-2xl p-7 ring-1 ring-black/[0.06] transition-shadow hover:shadow-[0_24px_48px_-24px_rgba(7,33,22,0.3)]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 text-lg font-bold text-brand-950">{v.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-neutral-600">{v.description}</p>
                </div>
              </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <SectionHeading eyebrow={a.journeyEyebrow} title={a.journeyTitle} />
          <ol className="relative mt-14">
            <span className="absolute bottom-2 left-[15px] top-2 w-px bg-brand-200 md:left-1/2 md:-translate-x-1/2" aria-hidden />
            {a.milestones.map((m, i) => (
              <li key={m.title} className="relative mb-8 last:mb-0 md:mb-0 md:grid md:grid-cols-2 md:gap-12 md:[&:not(:first-child)]:-mt-14">
                <span
                  className="absolute left-[9px] top-7 h-[13px] w-[13px] rounded-full border-[3px] border-white bg-brand-700 shadow ring-1 ring-brand-200 md:left-1/2 md:-translate-x-1/2"
                  aria-hidden
                />
                <Reveal
                  delay={i * 0.06}
                  className={`ml-10 md:ml-0 ${i % 2 === 0 ? 'md:col-start-1 md:text-right' : 'md:col-start-2'}`}
                >
                  <div className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06]">
                    <span className="inline-block rounded-full bg-brand-900 px-3 py-1 text-xs font-bold tracking-wider text-white">
                      {m.year}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-brand-950">{m.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-neutral-600">{m.description}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading eyebrow={a.leadershipEyebrow} title={a.leadershipTitle} />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {a.team.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-2xl p-8 ring-1 ring-black/[0.06]">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-900 text-xl font-bold tracking-wide text-white ring-4 ring-brand-50">
                    {initials(m.name)}
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-brand-950">{m.name}</h3>
                  <div className="mt-1 text-sm font-semibold text-brand-600">{m.role}</div>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-neutral-600">{m.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="bg-brand-900 py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            light
            eyebrow={a.certEyebrow}
            title={a.certTitle}
            description={a.certText}
          />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {company.certifications.map((c, i) => (
              <Reveal key={c.code} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col items-center rounded-2xl border border-white/10 bg-white/[0.04] p-7 text-center backdrop-blur-sm">
                  <Award className="mx-auto h-10 w-10 text-sun-400" />
                  <div className="mt-5 text-xl font-bold">{c.code}</div>
                  <p className="mt-2 text-sm text-white/65">{t.company.certs[c.code]}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand
        title={a.ctaTitle}
        description={a.ctaText}
      >
        <ButtonLink href="/contact" variant="light">
          {t.common.contactUs}
        </ButtonLink>
        <ButtonLink href="/services" variant="ghost-light">
          {t.common.viewServices}
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
