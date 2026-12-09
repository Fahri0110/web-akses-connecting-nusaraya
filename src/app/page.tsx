'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Building2, ChevronRight, Cpu, Network, ShieldCheck, Users, Wrench } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, Eyebrow, Reveal, SectionHeading } from '@/components/site/primitives'
import { articles, formatDate } from '@/lib/articles'
import { company } from '@/lib/site'

const stats = [
  { value: '2024', label: 'Year Established' },
  { value: '27+', label: 'Projects Completed' },
  { value: '10+', label: 'Active Clients' },
  { value: '3', label: 'ISO Certifications' },
]

const services = [
  {
    id: 'sitac',
    icon: Building2,
    title: 'Site Acquisition (SITAC)',
    description: 'Supporting the development of 4G and 5G networks through comprehensive site acquisition services.',
    features: ['Site planning', 'Survey and analysis', 'Negotiation services', 'Complete documentation'],
  },
  {
    id: 'cme',
    icon: Wrench,
    title: 'Civil Mechanical Electrical (CME)',
    description: 'Building telecommunication infrastructure with standardized technology and quality assurance.',
    features: ['Civil construction', 'Telecommunication installation', 'Mechanical and electrical systems', 'Maintenance'],
  },
  {
    id: 'pm',
    icon: Users,
    title: 'Project Management',
    description: 'End-to-end project management for telecommunication and IT infrastructure initiatives.',
    features: ['Project planning', 'Execution and monitoring', 'Quality control', 'Reporting'],
  },
  {
    id: 'enterprise',
    icon: Cpu,
    title: 'Enterprise System & IT Solutions',
    description: 'Integrated IT solutions to drive your digital transformation.',
    features: ['Software development', 'Cyber security', 'Cloud and data center', 'IoT and analytics'],
  },
]

export default function Home() {
  const reduce = useReducedMotion()

  return (
    <Layout>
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
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Eyebrow light>{company.name}</Eyebrow>
            <h1 className="mt-6 text-[2.75rem] font-bold leading-[1.04] text-white sm:text-6xl lg:text-7xl">
              Connecting Innovation
              <br />
              for the <span className="text-sun-gradient">Future</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
              Integrated telecommunication infrastructure and IT solutions, from site acquisition and tower construction to
              enterprise systems, delivered across Indonesia.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/services" variant="light">
                Explore Our Services
              </ButtonLink>
              <ButtonLink href="/contact" variant="ghost-light">
                Contact Us
              </ButtonLink>
            </div>
          </motion.div>
        </div>

      </section>

      {/* Stats */}
      <section className="relative border-b border-neutral-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 0.08}
              className={`py-10 text-center lg:py-14 ${i % 2 === 0 ? 'border-r' : ''} ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''} border-neutral-100`}
            >
              <div className="text-4xl font-bold tracking-tight text-brand-900 lg:text-5xl">{s.value}</div>
              <div className="mt-2 text-sm font-medium uppercase tracking-[0.14em] text-neutral-500">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Our Services"
            title={
              <>
                Empowering Your <span className="text-brand-600">Digital Future</span>
              </>
            }
            description="From strategy to execution, we deliver seamless end-to-end solutions that accelerate your digital transformation and strengthen your telecommunication infrastructure."
          />

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.08} className="h-full">
                <Link
                  href={`/services#${s.id}`}
                  className="group relative flex h-full flex-col rounded-2xl bg-white p-7 ring-1 ring-black/[0.06] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(7,33,22,0.35)] hover:ring-brand-600/30"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-white transition-colors group-hover:bg-brand-700">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 text-lg font-bold leading-snug text-brand-950">{s.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-neutral-600">{s.description}</p>
                  <ul className="mt-5 space-y-2 border-t border-neutral-100 pt-5">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-neutral-600">
                        <ChevronRight className="h-4 w-4 shrink-0 text-brand-500" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold text-brand-700">
                    Learn more
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About teaser */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:aspect-[5/5] lg:aspect-[4/5]">
              <Image
                src="/media/office-its-tower.webp"
                alt="ITS Tower, home of the AKCON head office"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/70 via-transparent to-transparent" />
            </div>
          </Reveal>

          <div>
            <SectionHeading
              align="left"
              eyebrow="About AKCON"
              title="A trusted partner for Indonesia's network growth"
              description="Established in January 2024, AKCON brings together experienced professionals to partner with national and multinational telecommunication providers, preparing their networks for rapid technological change."
            />
            <Reveal delay={0.1}>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Network, title: 'End-to-end delivery', text: 'From site acquisition to commissioning under one team.' },
                  { icon: ShieldCheck, title: 'Safety and quality', text: 'Work governed by certified management systems.' },
                ].map((f) => (
                  <div key={f.title} className="rounded-2xl border border-neutral-100 p-5">
                    <f.icon className="h-5 w-5 text-brand-600" />
                    <div className="mt-3 font-semibold text-brand-950">{f.title}</div>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{f.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-9">
                <ButtonLink href="/about" variant="outline">
                  More About Us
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
            <SectionHeading align="left" eyebrow="In the News" title="Latest from AKCON" />
            <Reveal>
              <ButtonLink href="/media" variant="outline">
                View All News
              </ButtonLink>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {articles.slice(0, 3).map((a, i) => (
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
                        {formatDate(a.date)}
                      </time>
                    </div>
                    <h3 className="mt-3 line-clamp-3 text-lg font-bold leading-snug text-brand-950 group-hover:text-brand-700">
                      {a.title}
                    </h3>
                    <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand-700">
                      Read article <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand
        title="Ready to transform your digital future?"
        description="Let's talk about your telecommunication and IT infrastructure needs with our professional team."
      >
        <ButtonLink href="/contact" variant="light">
          Contact Us
        </ButtonLink>
        <ButtonLink href={company.email.href} variant="ghost-light">
          Email {company.email.display}
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
