'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, Building2, CheckCircle2, Cpu, Globe, Radio, Server, Users, Wrench } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, PageHero, Reveal, SectionHeading } from '@/components/site/primitives'
import { company } from '@/lib/site'
import { cn } from '@/lib/utils'

const services = {
  sitac: {
    title: 'Site Acquisition (SITAC)',
    icon: Building2,
    description:
      'Comprehensive services for site preparation and acquisition of telecommunication infrastructure with the highest quality standards.',
    overview:
      'We provide end-to-end site acquisition services to support the development of 4G and 5G networks. Our professional team has extensive experience in handling acquisition processes, negotiations, and documentation for various types of locations.',
    features: [
      'Survey and identification of strategic locations',
      'Complete permitting (PBB, PBG, and related permits)',
      'Lease negotiations and cooperation agreements',
      'Documentation and legal compliance',
      'Community engagement and socialization',
      'Due diligence and feasibility study',
    ],
    process: [
      { title: 'Needs Identification', description: 'Client needs analysis based on coverage and capacity planning' },
      { title: 'Site Survey', description: 'Technical and non-technical surveys to assess site feasibility' },
      { title: 'Licensing', description: 'Securing the permits and approvals required by local authorities' },
      { title: 'Negotiation', description: 'Price negotiation and cooperation agreement process' },
      { title: 'Documentation', description: 'Completion of all required documents and legal compliance' },
    ],
    benefits: [
      'Fast and efficient licensing process',
      'Optimal operational costs',
      'Compliance with the latest regulations',
      'Minimized legal and commercial risks',
      'Strategic location portfolio',
    ],
  },
  cme: {
    title: 'Civil Mechanical Electrical (CME)',
    icon: Wrench,
    description: 'Telecommunication infrastructure construction services with the highest quality standards.',
    overview:
      'We cover every aspect of telecommunication infrastructure construction, from foundation work to full equipment installation. Using high-quality materials and skilled labor, we ensure reliable and long-lasting results.',
    features: [
      'Construction of tower foundations and structures',
      'Grounding and lightning protection systems',
      'Electrical and mechanical work',
      'Installation and commissioning of equipment',
      'Quality control and testing',
      'Maintenance and troubleshooting',
    ],
    process: [
      { title: 'Design Engineering', description: 'Technical planning and detailed construction design' },
      { title: 'Preparation', description: 'Material, equipment, and workforce preparation' },
      { title: 'Construction', description: 'Construction execution according to standards and specifications' },
      { title: 'Installation', description: 'Installation of equipment and supporting systems' },
      { title: 'Testing & Commissioning', description: 'Project testing and handover' },
    ],
    benefits: [
      'Guaranteed construction quality',
      'Work safety and security',
      'Time and cost efficiency',
      'Compliant with telecommunication industry standards',
      'Warranty and after-sales service',
    ],
  },
  pm: {
    title: 'Project Management',
    icon: Users,
    description: 'Project management for telecommunication infrastructure development with the highest quality standards.',
    overview:
      'Our project management team is experienced in handling telecommunication and IT infrastructure projects from planning to implementation. We apply proven methodologies to ensure projects are completed on time, within budget, and at the expected quality.',
    features: [
      'Project planning and scheduling',
      'Resource and vendor management',
      'Risk management and mitigation',
      'Quality assurance and control',
      'Progress reporting and communication',
      'Stakeholder management',
    ],
    process: [
      { title: 'Initiation', description: 'Define scope, objectives, and stakeholders' },
      { title: 'Planning', description: 'Detailed planning, estimation, and resource allocation' },
      { title: 'Execution', description: 'Project implementation with regular monitoring' },
      { title: 'Monitoring', description: 'Tracking progress, quality, and budget' },
      { title: 'Closing', description: 'Evaluation, documentation, and project handover' },
    ],
    benefits: [
      'Projects completed on time',
      'Effective cost control',
      'Consistent quality of results',
      'Minimized project risks',
      'Transparency and accountability',
    ],
  },
  enterprise: {
    title: 'Enterprise System & IT Solutions',
    icon: Cpu,
    description: "Enterprise system and information technology solutions for your company's digital transformation.",
    overview:
      "We provide end-to-end IT solutions to support your company's digital transformation. From infrastructure to business applications, we deliver integrated and scalable solutions tailored to modern business needs.",
    features: [
      'Network infrastructure and connectivity',
      'Cybersecurity and data protection',
      'Cloud computing and data center',
      'IoT solutions and digital analytics',
      'Business application development',
      'IT consulting and advisory',
    ],
    process: [
      { title: 'Assessment', description: 'Needs analysis and evaluation of existing systems' },
      { title: 'Solution Design', description: 'Designing technology solutions based on business requirements' },
      { title: 'Implementation', description: 'Solution deployment and configuration' },
      { title: 'Integration', description: 'System integration and testing' },
      { title: 'Support', description: 'Maintenance, support, training, and reporting' },
    ],
    benefits: [
      'Business operational efficiency',
      'Strong data security',
      'Scalability for growth',
      'Access to the latest technology',
      'Optimal return on investment',
    ],
  },
} as const

type ServiceKey = keyof typeof services
const keys = Object.keys(services) as ServiceKey[]
const isKey = (v: string): v is ServiceKey => (keys as string[]).includes(v)

const standards = [
  { icon: Radio, title: '4G / 5G Networks', desc: 'Built for current and next-generation mobile networks' },
  { icon: Award, title: 'ISO Certified', desc: 'ISO 9001, ISO 14001, and ISO 45001 management systems' },
  { icon: Server, title: 'Cloud Solutions', desc: 'Scalable and secure cloud infrastructure' },
  { icon: Globe, title: 'Industry Standards', desc: 'Delivery aligned with operator and international requirements' },
]

export default function Services() {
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

  const s = services[active]

  return (
    <Layout>
      <PageHero
        media={{ kind: 'video', src: '/media/hero-services.mp4', poster: '/media/hero-services-poster.webp' }}
        eyebrow="Our Services"
        title={
          <>
            Integrated Digital <span className="text-sun-gradient">Infrastructure</span> Solutions
          </>
        }
        description="Comprehensive services to support your digital transformation and telecommunication infrastructure, delivered to the highest quality standards."
      />

      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div role="tablist" aria-label="Services" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {keys.map((k, i) => {
              const item = services[k]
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
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Service Scope</h3>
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
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Work Process</h3>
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
                  <h3 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Advantages</h3>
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
          <SectionHeading eyebrow="Tech & Standards" title="Modern technology, proven standards" />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {standards.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.08} className="h-full">
                <div className="h-full rounded-2xl bg-white p-7 ring-1 ring-black/[0.06]">
                  <t.icon className="h-7 w-7 text-brand-600" />
                  <div className="mt-5 text-lg font-bold text-brand-950">{t.title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{t.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand
        title="Ready to start your project?"
        description="Consult your telecommunication and IT infrastructure needs with our professional team."
      >
        <ButtonLink href="/contact" variant="light">
          Contact Us
        </ButtonLink>
        <ButtonLink href={company.email.href} variant="ghost-light">
          Request a Quote
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
