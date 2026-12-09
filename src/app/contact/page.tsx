'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, ChevronDown, Clock, Download, Loader2, Mail, MapPin, Navigation, Phone, Send } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, Eyebrow, Reveal, SectionHeading } from '@/components/site/primitives'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { company } from '@/lib/site'
import { useLang } from '@/i18n/provider'
import type { Dict } from '@/i18n/dict'
import { cn } from '@/lib/utils'

type Form = { name: string; email: string; phone: string; company: string; service: string; message: string; website: string }
const empty: Form = { name: '', email: '', phone: '', company: '', service: '', message: '', website: '' }
type Errors = Partial<Record<keyof Form, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(f: Form, msg: Dict['contact']['errors']): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = msg.name
  if (!EMAIL_RE.test(f.email.trim())) e.email = msg.email
  if (f.phone.trim() && !/^[+\d][\d\s().-]{5,}$/.test(f.phone.trim())) e.phone = msg.phone
  if (!f.service) e.service = msg.service
  if (f.message.trim().length < 10) e.message = msg.message
  return e
}

const inputCls = (err?: string) =>
  cn(
    'h-12 w-full rounded-xl border bg-white px-4 text-[0.95rem] text-brand-950 outline-none transition placeholder:text-neutral-400',
    err ? 'border-red-400 focus:ring-4 focus:ring-red-500/10' : 'border-neutral-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15',
  )

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-brand-950">
        {label} {required && <span className="text-sun-600">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Contact() {
  const { t } = useLang()
  const c = t.contact
  const { toast } = useToast()
  const [form, setForm] = useState<Form>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k: keyof Form, v: string) => {
    setForm((p) => ({ ...p, [k]: v }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = validate(form, c.errors)
    setErrors(v)
    if (Object.keys(v).length) {
      document.getElementById(`f-${Object.keys(v)[0]}`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        // Pesan server berbahasa Inggris; tampilkan versi terjemahan untuk field yang ditolak.
        if (json.fields) setErrors(validate(form, c.errors))
        throw new Error(c.toastText)
      }
      setSent(true)
      setForm(empty)
    } catch (err) {
      toast({
        variant: 'destructive',
        title: c.toastTitle,
        description: err instanceof Error ? err.message : c.toastText,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const contactCards = [
    { icon: MapPin, title: c.cardOffice, lines: [t.company.building, t.company.addressLine2], action: { label: c.openMaps, href: company.mapsUrl, external: true } },
    { icon: Phone, title: c.cardPhone, lines: [company.phone.display], action: { label: c.callNow, href: company.phone.href } },
    { icon: Mail, title: c.cardEmail, lines: [company.email.display], action: { label: c.sendEmail, href: company.email.href } },
    { icon: Clock, title: c.cardHours, lines: [t.company.hoursDays, t.company.hoursTime] },
  ]

  return (
    <Layout>
      {/* Hero khusus Contact: di desktop tingginya = layar dikurangi ruang kartu, sehingga keempat kartu langsung terlihat */}
      <section className="relative isolate flex min-h-[760px] items-end overflow-hidden bg-brand-950 lg:h-[calc(100svh_-_184px)] lg:min-h-[460px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/hero-contact-director-2.webp"
          alt=""
          aria-hidden
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          style={{ objectPosition: '34% 0%' }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950 via-brand-950/55 via-45% to-transparent" />
        <div className="mx-auto w-full max-w-7xl px-5 pb-28 pt-28 sm:px-8 lg:pb-[104px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Eyebrow light>{c.heroEyebrow}</Eyebrow>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl [@media(min-width:1024px)_and_(max-height:820px)]:text-5xl">
              {c.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl [@media(min-width:1024px)_and_(max-height:760px)]:hidden">
              {c.heroText}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact cards */}
      <section className="relative z-10 -mt-16 lg:-mt-20">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {contactCards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.06} className="h-full">
              <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-[0_24px_48px_-28px_rgba(7,33,22,0.35)] ring-1 ring-black/[0.06]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-sun-400">
                  <card.icon className="h-5 w-5" />
                </div>
                <div className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">{card.title}</div>
                <div className="mt-2 space-y-0.5 text-[0.95rem] font-medium leading-relaxed text-brand-950">
                  {card.lines.map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                </div>
                {card.action && (
                  <a
                    href={card.action.href}
                    {...(card.action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700 hover:text-brand-900"
                  >
                    {card.action.label} <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Form + map */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <div className="rounded-[1.75rem] p-7 ring-1 ring-black/[0.07] sm:p-10">
              <h2 className="text-2xl font-bold text-brand-950 sm:text-3xl">{c.formTitle}</h2>
              <p className="mt-2 text-neutral-600">{c.formText}</p>

              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-10 rounded-2xl bg-brand-50 p-10 text-center"
                    role="status"
                  >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-900">
                      <CheckCircle2 className="h-8 w-8 text-sun-400" />
                    </div>
                    <h3 className="mt-6 text-xl font-bold text-brand-950">{c.sentTitle}</h3>
                    <p className="mx-auto mt-2 max-w-sm text-neutral-600">
                      {c.sentText}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 text-sm font-semibold text-brand-700 hover:underline"
                    >
                      {c.sendAnother}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={submit} noValidate className="mt-8 space-y-5" initial={false} exit={{ opacity: 0 }}>
                    {/* Honeypot anti-bot, disembunyikan dari pengguna dan pembaca layar */}
                    <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
                      <label htmlFor="f-website">Website</label>
                      <input id="f-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="f-name" label={c.fullName} required error={errors.name}>
                        <input id="f-name" className={inputCls(errors.name)} value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'f-name-error' : undefined} />
                      </Field>
                      <Field id="f-email" label={c.email} required error={errors.email}>
                        <input id="f-email" type="email" className={inputCls(errors.email)} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'f-email-error' : undefined} />
                      </Field>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="f-phone" label={c.phone} error={errors.phone}>
                        <input id="f-phone" type="tel" inputMode="tel" className={inputCls(errors.phone)} value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="+62" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'f-phone-error' : undefined} />
                      </Field>
                      <Field id="f-company" label={c.company}>
                        <input id="f-company" className={inputCls()} value={form.company} onChange={(e) => set('company', e.target.value)} autoComplete="organization" />
                      </Field>
                    </div>
                    <Field id="f-service" label={c.service} required error={errors.service}>
                      <Select value={form.service} onValueChange={(v) => set('service', v)}>
                        <SelectTrigger
                          id="f-service"
                          aria-invalid={!!errors.service}
                          className={cn(inputCls(errors.service), 'justify-between data-[placeholder]:text-neutral-400')}
                        >
                          <SelectValue placeholder={c.chooseService} />
                        </SelectTrigger>
                        <SelectContent>
                          {c.serviceOptions.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field id="f-message" label={c.message} required error={errors.message}>
                      <textarea
                        id="f-message"
                        rows={5}
                        className={cn(inputCls(errors.message), 'h-auto min-h-[140px] resize-y py-3')}
                        value={form.message}
                        onChange={(e) => set('message', e.target.value)}
                        placeholder={c.messagePlaceholder}
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? 'f-message-error' : undefined}
                      />
                    </Field>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-900 font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-70 sm:w-auto sm:px-10"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> {c.sending}
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" /> {c.send}
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="relative h-full min-h-[420px] overflow-hidden rounded-[1.75rem]">
              <Image
                src="/media/office-its-tower.webp"
                alt={t.about.officeAlt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 text-white">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sun-400">
                  <MapPin className="h-4 w-4" /> {c.headOffice}
                </div>
                <p className="mt-3 text-lg font-semibold leading-snug">{t.company.address}</p>
                <a
                  href={company.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-50"
                >
                  <Navigation className="h-4 w-4" /> {c.directions}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Peta lebar penuh: pin selalu di tengah sehingga tidak tertutup kartu info Google */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading align="left" eyebrow={c.locationEyebrow} title={c.locationTitle} />
          <Reveal className="mt-10">
            <div className="relative h-[460px] overflow-hidden rounded-[1.75rem] bg-neutral-100 ring-1 ring-black/[0.07] lg:h-[520px]">
              <iframe
                title={c.mapTitle}
                src={company.mapsEmbed}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <SectionHeading eyebrow={c.faqEyebrow} title={c.faqTitle} />
          <div className="mt-12 space-y-3">
            {c.faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.05}>
                <details className="group rounded-2xl bg-white ring-1 ring-black/[0.06] open:shadow-[0_18px_40px_-28px_rgba(7,33,22,0.35)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-left font-semibold text-brand-950 [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-brand-600 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-neutral-600">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-28" />
      <CtaBand
        title={c.ctaTitle}
        description={c.ctaText}
      >
        <ButtonLink href={company.phone.href} variant="light">
          {c.ctaCall} {company.phone.display}
        </ButtonLink>
        <ButtonLink href={company.companyProfilePdf} variant="ghost-light" download>
          <Download className="h-4 w-4" /> {c.ctaProfile}
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
