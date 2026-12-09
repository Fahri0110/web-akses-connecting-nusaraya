import type { Lang } from '@/i18n/config'

type Localized = { title: string; excerpt: string; tags: string[] }

export type Article = {
  id: number
  source: string
  author: string
  date: string // ISO, untuk urutan dan <time>
  image: string
  url: string
  en: Localized
  id_: Localized
}

// Liputan media tentang AKCON. Judul dan cuplikan ditulis ulang singkat; tautan menuju artikel asli.
export const articles: Article[] = [
  {
    id: 4,
    source: 'JurnalPost',
    author: 'Annisa',
    date: '2024-09-21',
    image: '/media/news-skylink.webp',
    url: 'https://jurnalpost.com/akcon-dan-skylink-jalin-kerjasama-strategis-digitalisasi-seluruh-negeri-dengan-starlink/72456/',
    en: {
      title: 'AKCON and SKYLINK Partner to Expand Starlink Connectivity Across Indonesia',
      excerpt:
        'PT Akses Connecting Nusaraya and PT Sinergi Innovate Pratama (SKYLINK) signed a strategic agreement to market Starlink satellite internet services, extending reliable connectivity to remote regions.',
      tags: ['Partnership', 'Satellite Internet', 'Connectivity'],
    },
    id_: {
      title: 'AKCON dan SKYLINK Bermitra Memperluas Konektivitas Starlink di Indonesia',
      excerpt:
        'PT Akses Connecting Nusaraya dan PT Sinergi Innovate Pratama (SKYLINK) menandatangani kerja sama strategis untuk memasarkan layanan internet satelit Starlink hingga ke wilayah terpencil.',
      tags: ['Kemitraan', 'Internet Satelit', 'Konektivitas'],
    },
  },
  {
    id: 3,
    source: 'JurnalPost',
    author: 'Nadia',
    date: '2024-08-15',
    image: '/media/news-ioh.webp',
    url: 'https://jurnalpost.com/indosat-ooredoo-hutchison-dan-pt-akses-connecting-nusaraya-tandatangani-perjanjian-kerjasama-di-bidang-enterprise/71493/',
    en: {
      title: 'Indosat Ooredoo Hutchison and AKCON Sign Enterprise Cooperation Agreement',
      excerpt:
        'Indosat Ooredoo Hutchison (IOH) and AKCON formalized a strategic partnership in the enterprise segment to strengthen technology and communication solutions for businesses in Indonesia.',
      tags: ['Partnership', 'Enterprise', 'Telecommunication'],
    },
    id_: {
      title: 'Indosat Ooredoo Hutchison dan AKCON Teken Kerja Sama di Bidang Enterprise',
      excerpt:
        'Indosat Ooredoo Hutchison (IOH) dan AKCON meresmikan kemitraan strategis di segmen enterprise untuk memperkuat solusi teknologi dan komunikasi bagi pelaku bisnis di Indonesia.',
      tags: ['Kemitraan', 'Enterprise', 'Telekomunikasi'],
    },
  },
  {
    id: 1,
    source: 'Kompas.com',
    author: 'Nansianus Taris',
    date: '2024-08-08',
    image: '/media/news-bpolbf.webp',
    url: 'https://travel.kompas.com/read/2024/08/08/190700327/investasi-di-parapuar-labuan-bajo-didorong-dukung-pariwisata-berkelanjutan',
    en: {
      title: 'BPOLBF Signs MoU with Semesta Indo Resort and AKCON for Parapuar, Labuan Bajo',
      excerpt:
        'The Labuan Bajo Flores Tourism Authority signed a memorandum of understanding with investors, including AKCON, to support sustainable tourism development in the Parapuar area.',
      tags: ['Investment', 'Infrastructure', 'Labuan Bajo'],
    },
    id_: {
      title: 'BPOLBF Teken MoU dengan Semesta Indo Resort dan AKCON untuk Parapuar, Labuan Bajo',
      excerpt:
        'Badan Pelaksana Otorita Labuan Bajo Flores menandatangani nota kesepahaman dengan investor, termasuk AKCON, untuk mendukung pariwisata berkelanjutan di kawasan Parapuar.',
      tags: ['Investasi', 'Infrastruktur', 'Labuan Bajo'],
    },
  },
  {
    id: 2,
    source: 'Gatra.com',
    author: 'Ms Widodo',
    date: '2024-02-24',
    image: '/media/news-edotco-pam.webp',
    url: 'https://www.gatra.com/news-593400-ekonomi-perusahaan-bidang-tambang-komunikasi-dan-properti-bangun-kemitraan-strategis.html',
    en: {
      title: 'AKCON, Edotco, and PAM Aneka Mineral Build a Cross-Sector Strategic Partnership',
      excerpt:
        'AKCON, PT Edotco Infrastruktur Indonesia, and PT PAM Aneka Mineral signed a lease agreement bringing together the telecommunication, mining, and property sectors.',
      tags: ['Partnership', 'Tower Infrastructure', 'Lease Agreement'],
    },
    id_: {
      title: 'AKCON, Edotco, dan PAM Aneka Mineral Bangun Kemitraan Strategis Lintas Sektor',
      excerpt:
        'AKCON, PT Edotco Infrastruktur Indonesia, dan PT PAM Aneka Mineral menandatangani perjanjian sewa yang mempertemukan sektor telekomunikasi, pertambangan, dan properti.',
      tags: ['Kemitraan', 'Infrastruktur Menara', 'Perjanjian Sewa'],
    },
  },
]

export const localize = (a: Article, lang: Lang): Localized => (lang === 'id' ? a.id_ : a.en)

export function formatDate(iso: string, lang: Lang = 'en') {
  return new Date(`${iso}T00:00:00+07:00`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}
