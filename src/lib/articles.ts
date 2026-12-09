export type Article = {
  id: number
  title: string
  excerpt: string
  source: string
  author: string
  date: string // ISO, untuk urutan dan <time>
  image: string
  url: string
  tags: string[]
}

// Liputan media tentang AKCON. Judul dan cuplikan ditulis ulang singkat; tautan menuju artikel asli.
export const articles: Article[] = [
  {
    id: 4,
    title: 'AKCON and SKYLINK Partner to Expand Starlink Connectivity Across Indonesia',
    excerpt:
      'PT Akses Connecting Nusaraya and PT Sinergi Innovate Pratama (SKYLINK) signed a strategic agreement to market Starlink satellite internet services, extending reliable connectivity to remote regions.',
    source: 'JurnalPost',
    author: 'Annisa',
    date: '2024-09-21',
    image: '/media/news-skylink.webp',
    url: 'https://jurnalpost.com/akcon-dan-skylink-jalin-kerjasama-strategis-digitalisasi-seluruh-negeri-dengan-starlink/72456/',
    tags: ['Partnership', 'Satellite Internet', 'Connectivity'],
  },
  {
    id: 3,
    title: 'Indosat Ooredoo Hutchison and AKCON Sign Enterprise Cooperation Agreement',
    excerpt:
      'Indosat Ooredoo Hutchison (IOH) and AKCON formalized a strategic partnership in the enterprise segment to strengthen technology and communication solutions for businesses in Indonesia.',
    source: 'JurnalPost',
    author: 'Nadia',
    date: '2024-08-15',
    image: '/media/news-ioh.webp',
    url: 'https://jurnalpost.com/indosat-ooredoo-hutchison-dan-pt-akses-connecting-nusaraya-tandatangani-perjanjian-kerjasama-di-bidang-enterprise/71493/',
    tags: ['Partnership', 'Enterprise', 'Telecommunication'],
  },
  {
    id: 1,
    title: 'BPOLBF Signs MoU with Semesta Indo Resort and AKCON for Parapuar, Labuan Bajo',
    excerpt:
      'The Labuan Bajo Flores Tourism Authority signed a memorandum of understanding with investors, including AKCON, to support sustainable tourism development in the Parapuar area.',
    source: 'Kompas.com',
    author: 'Nansianus Taris',
    date: '2024-08-08',
    image: '/media/news-bpolbf.webp',
    url: 'https://travel.kompas.com/read/2024/08/08/190700327/investasi-di-parapuar-labuan-bajo-didorong-dukung-pariwisata-berkelanjutan',
    tags: ['Investment', 'Infrastructure', 'Labuan Bajo'],
  },
  {
    id: 2,
    title: 'AKCON, Edotco, and PAM Aneka Mineral Build a Cross-Sector Strategic Partnership',
    excerpt:
      'AKCON, PT Edotco Infrastruktur Indonesia, and PT PAM Aneka Mineral signed a lease agreement bringing together the telecommunication, mining, and property sectors.',
    source: 'Gatra.com',
    author: 'Ms Widodo',
    date: '2024-02-24',
    image: '/media/news-edotco-pam.webp',
    url: 'https://www.gatra.com/news-593400-ekonomi-perusahaan-bidang-tambang-komunikasi-dan-properti-bangun-kemitraan-strategis.html',
    tags: ['Partnership', 'Tower Infrastructure', 'Lease Agreement'],
  },
]

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00+07:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}
