import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { IS_STAGING, SITE_URL, company } from "@/lib/site";

const jakarta = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${company.name} (${company.shortName}) | ${company.tagline}`,
    template: `%s | ${company.shortName}`,
  },
  description: company.description,
  applicationName: company.shortName,
  keywords: [
    "AKCON",
    "PT Akses Connecting Nusaraya",
    "telecommunication infrastructure",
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
    locale: "en_US",
    url: SITE_URL,
    siteName: company.name,
    title: `${company.name} (${company.shortName})`,
    description: company.description,
    images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: `${company.shortName}: ${company.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${company.name} (${company.shortName})`,
    description: company.description,
    images: ["/brand/og-image.jpg"],
  },
  robots: IS_STAGING
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : { index: true, follow: true },
  formatDetection: { telephone: false },
};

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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="font-sans">
        <script
          type="application/ld+json"
          // Data statis milik sendiri, bukan input pengguna.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
