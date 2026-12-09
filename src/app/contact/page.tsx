'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, ChevronDown, Clock, Download, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react'
import Layout from '@/components/layout/layout'
import { ButtonLink, CtaBand, PageHero, Reveal, SectionHeading } from '@/components/site/primitives'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { company } from '@/lib/site'
import { cn } from '@/lib/utils'

const serviceOptions = [
  'Site Acquisition (SITAC)',
  'Civil Mechanical Electrical (CME)',
  'Project Management',
  'Enterprise System & IT Solutions',
  'General Consultation',
]

const faqs = [
  {
    q: 'How long does the site acquisition process usually take?',
    a: 'It depends on field conditions, including the complexity of the location and the permits required. We share a realistic timeline after the initial survey.',
  },
  {
    q: 'Does AKCON handle projects outside Jakarta?',
    a: 'Yes. We serve projects across Indonesia with teams located in various regions.',
  },
  {
    q: 'How can I get a project quotation?',
    a: 'Contact us through the form on this page, by phone, or by email. Our team will respond within one business day.',
  },
  {
    q: 'Is AKCON ISO certified?',
    a: 'Yes. We are certified to ISO 9001:2015, ISO 14001:2015, and ISO 45001:2018.',
  },
]

type Form = { name: string; email: string; phone: string; company: string; service: string; message: string; website: string }
const empty: Form = { name: '', email: '', phone: '', company: '', service: '', message: '', website: '' }
type Errors = Partial<Record<keyof Form, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(f: Form): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid email address.'
  if (f.phone.trim() && !/^[+\d][\d\s().-]{5,}$/.test(f.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (!f.service) e.service = 'Please choose a service.'
  if (f.message.trim().length < 10) e.message = 'Please describe your needs (at least 10 characters).'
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
    const v = validate(form)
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
        if (json.fields) setErrors(json.fields)
        throw new Error(json.error || 'Something went wrong.')
      }
      setSent(true)
      setForm(empty)
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Message not sent',
        description: err instanceof Error ? err.message : 'Please try again, or email us directly.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const contactCards = [
    { icon: MapPin, title: 'Office', lines: [company.address.building, `${company.address.street}, ${company.address.city} ${company.address.postalCode}`], action: { label: 'Open in Maps', href: company.mapsUrl, external: true } },
    { icon: Phone, title: 'Phone', lines: [company.phone.display], action: { label: 'Call now', href: company.phone.href } },
    { icon: Mail, title: 'Email', lines: [company.email.display], action: { label: 'Send an email', href: company.email.href } },
    { icon: Clock, title: 'Office Hours', lines: ['Monday to Friday', '08:00 to 17:00 WIB'] },
  ]

  return (
    <Layout>
      <PageHero
        media={{ kind: 'image', src: '/media/hero-contact-director.webp', position: '34% 0%' }}
        eyebrow="Contact Us"
        overlap
        softTop
        minHeight="min-h-[max(90svh,760px)] lg:min-h-[max(82vh,740px)]"
        title="Let's collaborate for a digital future"
        description="Our professional team is ready to support your telecommunication and IT infrastructure needs with the right solutions."
      />

      {/* Contact cards */}
      <section className="relative z-10 -mt-16 lg:-mt-20">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {contactCards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.06} className="h-full">
              <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-[0_24px_48px_-28px_rgba(7,33,22,0.35)] ring-1 ring-black/[0.06]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-sun-400">
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">{c.title}</div>
                <div className="mt-2 space-y-0.5 text-[0.95rem] font-medium leading-relaxed text-brand-950">
                  {c.lines.map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                </div>
                {c.action && (
                  <a
                    href={c.action.href}
                    {...(c.action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700 hover:text-brand-900"
                  >
                    {c.action.label} <ArrowUpRight className="h-4 w-4" />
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
              <h2 className="text-2xl font-bold text-brand-950 sm:text-3xl">Send us a message</h2>
              <p className="mt-2 text-neutral-600">Fill in your details and our team will get back to you within one business day.</p>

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
                    <h3 className="mt-6 text-xl font-bold text-brand-950">Message sent!</h3>
                    <p className="mx-auto mt-2 max-w-sm text-neutral-600">
                      Thank you for contacting us. Our team will respond to your message shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 text-sm font-semibold text-brand-700 hover:underline"
                    >
                      Send another message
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
                      <Field id="f-name" label="Full name" required error={errors.name}>
                        <input id="f-name" className={inputCls(errors.name)} value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'f-name-error' : undefined} />
                      </Field>
                      <Field id="f-email" label="Email" required error={errors.email}>
                        <input id="f-email" type="email" className={inputCls(errors.email)} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'f-email-error' : undefined} />
                      </Field>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="f-phone" label="Phone number" error={errors.phone}>
                        <input id="f-phone" type="tel" inputMode="tel" className={inputCls(errors.phone)} value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="+62" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'f-phone-error' : undefined} />
                      </Field>
                      <Field id="f-company" label="Company">
                        <input id="f-company" className={inputCls()} value={form.company} onChange={(e) => set('company', e.target.value)} autoComplete="organization" />
                      </Field>
                    </div>
                    <Field id="f-service" label="Service needed" required error={errors.service}>
                      <Select value={form.service} onValueChange={(v) => set('service', v)}>
                        <SelectTrigger
                          id="f-service"
                          aria-invalid={!!errors.service}
                          className={cn(inputCls(errors.service), 'justify-between data-[placeholder]:text-neutral-400')}
                        >
                          <SelectValue placeholder="Choose a service" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceOptions.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field id="f-message" label="Message" required error={errors.message}>
                      <textarea
                        id="f-message"
                        rows={5}
                        className={cn(inputCls(errors.message), 'h-auto min-h-[140px] resize-y py-3')}
                        value={form.message}
                        onChange={(e) => set('message', e.target.value)}
                        placeholder="Tell us about your project, location, and timeline"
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
                          <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" /> Send Message
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="overflow-hidden rounded-[1.75rem] ring-1 ring-black/[0.07]">
              <div className="relative h-80 bg-neutral-100 lg:h-[420px]">
                <iframe
                  title="AKCON office location on Google Maps"
                  src={company.mapsEmbed}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-950">
                  <MapPin className="h-4 w-4 text-brand-600" /> Head Office
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{company.address.full}</p>
                <a
                  href={company.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900"
                >
                  Get directions <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-neutral-50/70 py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
          <div className="mt-12 space-y-3">
            {faqs.map((f, i) => (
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
        title="Ready to start your project?"
        description="Get a free consultation with our team to find the right solution for your telecommunication and IT infrastructure needs."
      >
        <ButtonLink href={company.phone.href} variant="light">
          Call {company.phone.display}
        </ButtonLink>
        <ButtonLink href={company.companyProfilePdf} variant="ghost-light" download>
          <Download className="h-4 w-4" /> Download Company Profile
        </ButtonLink>
      </CtaBand>
    </Layout>
  )
}
