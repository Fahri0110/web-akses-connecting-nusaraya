// Satu sumber data perusahaan. Ubah di sini, semua halaman ikut.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://akcon.co.id").replace(/\/$/, "");

// "staging" untuk akcon.biz.id: halaman diberi noindex dan robots.txt menolak semua crawler.
export const IS_STAGING = process.env.NEXT_PUBLIC_SITE_ENV === "staging";

export const company = {
  name: "PT Akses Connecting Nusaraya",
  shortName: "AKCON",
  tagline: "Connecting Innovation for the Future",
  description:
    "PT Akses Connecting Nusaraya (AKCON) delivers integrated telecommunication infrastructure and IT solutions in Indonesia: Site Acquisition (SITAC), Civil Mechanical Electrical (CME), Project Management, and Enterprise System & IT Solutions.",
  founded: "2024",
  address: {
    building: "ITS Tower, 9th Floor",
    street: "Jl. KH. Guru Amin No. 18, Pasar Minggu",
    city: "South Jakarta",
    postalCode: "12510",
    full: "ITS Tower 9th Floor, Jl. KH. Guru Amin No. 18, Pasar Minggu, South Jakarta 12510",
  },
  phone: { display: "+62 21 2784 2429", href: "tel:+622127842429" },
  email: { display: "info@akcon.co.id", href: "mailto:info@akcon.co.id" },
  hours: "Monday to Friday, 08:00 to 17:00 WIB",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=PT.+AKSES+CONNECTING+NUSARAYA+(AKCON)+ITS+Tower+Jakarta",
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.0018911457473!2d106.8439494!3d-6.263479600000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3003ad1a051%3A0x2bc627c896bee45b!2sPT.%20AKSES%20CONNECTING%20NUSARAYA%20(AKCON)!5e0!3m2!1sid!2sid!4v1762241736874!5m2!1sid!2sid",
  webmailUrl: "https://mail.hostinger.com/",
  companyProfilePdf: "/media/AKCON-Company-Profile.pdf",
  certifications: [
    { code: "ISO 9001:2015", name: "Quality Management System" },
    { code: "ISO 14001:2015", name: "Environmental Management System" },
    { code: "ISO 45001:2018", name: "Occupational Health and Safety Management System" },
  ],
  // Isi URL resmi bila sudah ada; ikon media sosial hanya tampil untuk entri yang punya URL.
  social: {
    instagram: "",
    linkedin: "",
  },
} as const;

export const services = [
  {
    id: "sitac",
    title: "Site Acquisition (SITAC)",
    short: "Site planning, survey, negotiation, and complete documentation to support 4G and 5G network rollout.",
  },
  {
    id: "cme",
    title: "Civil Mechanical Electrical (CME)",
    short: "Telecommunication infrastructure construction with standardized technology and quality assurance.",
  },
  {
    id: "pm",
    title: "Project Management",
    short: "End-to-end management for telecommunication and IT projects, on time and within budget.",
  },
  {
    id: "enterprise",
    title: "Enterprise System & IT Solutions",
    short: "Integrated IT solutions, from network and security to cloud, IoT, and business applications.",
  },
] as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/media", label: "Media" },
  { href: "/contact", label: "Contact" },
] as const;
