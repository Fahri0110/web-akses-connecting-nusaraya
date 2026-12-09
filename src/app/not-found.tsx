import Link from 'next/link'
import Image from 'next/image'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-950 px-6 text-center text-white">
      <div className="bg-grid-faint pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">
        <Image src="/brand/logo-white.png" alt="AKCON" width={673} height={210} className="mx-auto h-10 w-auto" priority />
        <p className="text-sun-gradient mt-12 text-8xl font-bold tracking-tight">404</p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">This page could not be found</h1>
        <p className="mx-auto mt-3 max-w-md text-white/70">The page may have moved, or the address may be incorrect.</p>
        <Link
          href="/"
          className="mt-10 inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 font-semibold text-brand-950 transition-colors hover:bg-brand-50"
        >
          Back to Home
        </Link>
      </div>
    </main>
  )
}
