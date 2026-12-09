import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { PageTransition } from "@/components/site/page-transition";
import { LanguageProvider } from "@/i18n/provider";
import { getLang } from "@/i18n/server";
import { dictionaries } from "@/i18n/dict";
import { IS_STAGING, SITE_URL, company } from "@/lib/site";

const jakarta = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = dictionaries[lang].meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.siteTitle, template: `%s | ${company.shortName}` },
    description: t.siteDescription,
    applicationName: company.shortName,
    keywords: [
      "AKCON",
      "PT Akses Connecting Nusaraya",
      "telecommunication infrastructure",
      "infrastruktur telekomunikasi",
      "site acquisition",
      "SITAC",
      "CME",
      "tower construction",
      "project management",
      "enterprise IT solutions",
      "Indonesia",
    ],
    authors: [{ name: company.name }],
    creator: company.name,
    publisher: company.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: lang === "id" ? "id_ID" : "en_US",
      alternateLocale: lang === "id" ? ["en_US"] : ["id_ID"],
      url: SITE_URL,
      siteName: company.name,
      title: `${company.name} (${company.shortName})`,
      description: t.siteDescription,
      images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: `${company.shortName}: ${company.tagline}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${company.name} (${company.shortName})`,
      description: t.siteDescription,
      images: ["/brand/og-image.jpg"],
    },
    robots: IS_STAGING
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0f3c27",
  width: "device-width",
  initialScale: 1,
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  alternateName: company.shortName,
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo-color.png`,
  foundingDate: company.founded,
  email: company.email.display,
  telephone: "+62-21-27842429",
  address: {
    "@type": "PostalAddress",
    streetAddress: `${company.address.building}, ${company.address.street}`,
    addressLocality: "Jakarta",
    postalCode: company.address.postalCode,
    addressCountry: "ID",
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={lang} className={jakarta.variable}>
      <body className="font-sans">
        <script
          type="application/ld+json"
          // Data statis milik sendiri, bukan input pengguna.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <LanguageProvider initialLang={lang}>
          <PageTransition>{children}</PageTransition>
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  );
}
