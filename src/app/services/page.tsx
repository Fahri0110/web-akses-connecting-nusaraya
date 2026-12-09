'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, Building2, CheckCircle2, Cpu, Globe, Radio, Server, Users, Wrench } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, PageHero, Reveal, SectionHeading } from '@/components/site/primitives'
import { company, serviceIds, type ServiceId } from '@/lib/site'
import { useLang } from '@/i18n/provider'
import { cn } from '@/lib/utils'

const icons = { sitac: Building2, cme: Wrench, pm: Users, enterprise: Cpu } as const
type ServiceKey = ServiceId
const keys = serviceIds as readonly ServiceKey[]
const isKey = (v: string): v is ServiceKey => (keys as readonly string[]).includes(v)
const standardIcons = [Radio, Award, Server, Globe]

export default function Services() {
  const { t } = useLang()
  const sv = t.services
  const [active, setActive] = useState<ServiceKey>('sitac')
  const detailRef = useRef<HTMLDivElement>(null)

  // Buka tab sesuai #hash (link dari Home dan footer), lalu gulir ke detail.
  useEffect(() => {
    const apply = () => {
      const h = window.location.hash.replace('#', '')
      if (isKey(h)) {
        setActive(h)
        requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      }
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  const select = useCallback((k: ServiceKey) => {
    setActive(k)
    history.replaceState(null, '', `#${k}`)
    // Di layar kecil detail ada jauh di bawah kartu: gulir ke sana.
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }, [])

  const s = { ...sv.items[active], title: t.serviceNames[active], icon: icons[active] }

  return (
    <Layout>
      <PageHero
        media={{ kind: 'video', src: '/media/hero-services.mp4', poster: '/media/hero-services-poster.webp' }}
        eyebrow={sv.heroEyebrow}
        title={
          <>
            {sv.heroTitleA}
            <span className="text-sun-gradient">{sv.heroTitleHighlight}</span>
            {sv.heroTitleB}
          </>
        }
        description={sv.heroText}
      />

      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div role="tablist" aria-label={sv.tablistLabel} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {keys.map((k, i) => {
              const item = { ...sv.items[k], title: t.serviceNames[k], icon: icons[k] }
              const on = k === active
              return (
                <Reveal key={k} delay={i * 0.06} className="h-full">
                  <button
                    type="button"
                    role="tab"
                    id={`tab-${k}`}
                    aria-selected={on}
                    aria-controls="service-panel"
                    onClick={() => select(k)}
                    className={cn(
                      'group flex h-full w-full flex-col rounded-2xl p-6 text-left transition-all duration-300',
                      on
                        ? 'bg-brand-900 text-white shadow-[0_24px_48px_-24px_rgba(7,33,22,0.55)]'
                        : 'bg-white ring-1 ring-black/[0.07] hover:-translate-y-0.5 hover:ring-brand-600/30',
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-xl transition-colors',
                        on ? 'bg-white/10 text-sun-400' : 'bg-brand-50 text-brand-700',
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className={cn('mt-5 text-base font-bold leading-snug', on ? 'text-white' : 'text-brand-950')}>
                      {item.title}
                    </div>
                    <p className={cn('mt-2 text-sm leading-relaxed', on ? 'text-white/70' : 'text-neutral-600')}>
                      {item.description}
                    </p>
                    {on && <span className="bg-sun-gradient mt-5 h-[3px] w-10 rounded-full" />}
                  </button>
                </Reveal>
              )
            })}
          </div>

          <div ref={detailRef} id="service-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="scroll-mt-28 pt-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="grid gap-12 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-900 text-sun-400">
                      <s.icon className="h-7 w-7" />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold leading-tight text-brand-950 sm:text-4xl">{s.title}</h2>
                    <p className="mt-5 text-lg leading-relaxed text-neutral-600">{s.overview}</p>
                  </div>
                  <div className="lg:col-span-7">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">{sv.scope}</h3>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-start gap-3 rounded-xl bg-neutral-50 p-4 text-[0.95rem] text-neutral-700">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-16 rounded-[1.75rem] bg-brand-950 p-8 text-white sm:p-10">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">{sv.process}</h3>
                  <ol className="mt-8 grid gap-8 md:grid-cols-5 md:gap-5">
                    {s.process.map((p, i) => (
                      <li key={p.title} className="relative">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-sm font-bold text-sun-400">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {i < s.process.length - 1 && <span className="hidden h-px flex-1 bg-white/15 md:block" aria-hidden />}
                        </div>
                        <div className="mt-4 font-semibold">{p.title}</div>
                        <p className="mt-1.5 text-sm leading-relaxed text-white/65">{p.description}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-16">
                  <h3 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">{sv.advantages}</h3>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {s.benefits.map((b) => (
                      <div key={b} className="rounded-2xl p-5 text-center ring-1 ring-black/[0.06]">
                        <span className="bg-sun-gradient mx-auto block h-[3px] w-8 rounded-full" />
                        <p className="mt-4 text-[0.95rem] font-medium leading-snug text-brand-950">{b}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading eyebrow={sv.standardsEyebrow} title={sv.standardsTitle} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sv.standards.map((st, i) => {
              const Icon = standardIcons[i]
              return (
              <Reveal key={st.title} delay={i * 0.08} className="h-full">
                <div className="h-full rounded-2xl bg-white p-7 ring-1 ring-black/[0.06]">
                  <Icon className="h-7 w-7 text-brand-600" />
                  <div className="mt-5 text-lg font-bold text-brand-950">{st.title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{st.desc}</p>
                </div>
              </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand
        title={sv.ctaTitle}
        description={sv.ctaText}
      >
        <ButtonLink href="/contact" variant="light">
          {t.common.contactUs}
        </ButtonLink>
        <ButtonLink href={company.email.href} variant="ghost-light">
          {sv.ctaQuote}
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
