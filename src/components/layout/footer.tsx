'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { company, navItems, serviceIds } from '@/lib/site'
import { useLang } from '@/i18n/provider'

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 1 0 5.25 7a1.97 1.97 0 0 0 0-3.94ZM20.44 13.4c0-3.46-1.85-5.07-4.31-5.07a3.72 3.72 0 0 0-3.37 1.86V8.5H9.38V20h3.38v-5.69c0-1.5.28-2.95 2.14-2.95 1.83 0 1.86 1.71 1.86 3.05V20h3.38l.3-6.6Z" />
    </svg>
  )
}

export default function Footer() {
  const { t } = useLang()
  const year = new Date().getFullYear()
  const socials = [
    { href: company.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: company.social.linkedin, label: 'LinkedIn', Icon: LinkedinIcon },
  ].filter((s) => s.href)

  return (
    <footer className="relative overflow-hidden bg-brand-950 text-white">
      <div className="bg-sun-gradient h-[3px] w-full" />
      <div className="bg-grid-faint pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Image src="/brand/logo-white.png" alt={company.shortName} width={673} height={210} className="h-10 w-auto" />
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-white/65">
              {t.footer.blurb}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {company.certifications.map((c) => (
                <span
                  key={c.code}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-white/80"
                >
                  {c.code.split(':')[0]}
                </span>
              ))}
            </div>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{t.footer.services}</h3>
              <ul className="mt-5 space-y-3">
                {serviceIds.map((id) => (
                  <li key={id}>
                    <Link href={`/services#${id}`} className="text-[0.95rem] text-white/75 transition-colors hover:text-white">
                      {t.serviceNames[id]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{t.footer.company}</h3>
              <ul className="mt-5 space-y-3">
                {navItems
                  .filter((n) => n.href !== '/')
                  .map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} className="text-[0.95rem] text-white/75 transition-colors hover:text-white">
                        {n.key === 'media' ? t.footer.mediaNews : t.nav[n.key]}
                      </Link>
                    </li>
                  ))}
                <li>
                  <a
                    href={company.companyProfilePdf}
                    download
                    className="inline-flex items-center gap-1 text-[0.95rem] text-white/75 transition-colors hover:text-white"
                  >
                    {t.footer.companyProfile}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{t.footer.getInTouch}</h3>
              <ul className="mt-5 space-y-4 text-[0.95rem] text-white/75">
                <li>
                  <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex gap-3 transition-colors hover:text-white">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun-400" />
                    <span className="leading-relaxed">{t.company.address}</span>
                  </a>
                </li>
                <li>
                  <a href={company.phone.href} className="flex items-center gap-3 transition-colors hover:text-white">
                    <Phone className="h-4 w-4 shrink-0 text-sun-400" />
                    {company.phone.display}
                  </a>
                </li>
                <li>
                  <a href={company.email.href} className="flex items-center gap-3 transition-colors hover:text-white">
                    <Mail className="h-4 w-4 shrink-0 text-sun-400" />
                    {company.email.display}
                  </a>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sun-400" />
                  <span>{t.company.hours}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/50 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {company.name}. {t.footer.rights}
          </p>
          <a
            href={company.webmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-white"
          >
            {t.footer.employeeWebmail} <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}
