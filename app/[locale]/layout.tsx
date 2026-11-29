import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { Reveal } from '@/components/site/Reveal'
import { DIR, routing, type AppLocale } from '@/i18n/routing'
import { SITE_URL, siteName } from '@/lib/seo'
import { FONT_VARIABLES } from '../fonts'
import '../globals.css'

// The faces are declared in app/fonts/index.ts from files committed in that
// folder, so there is no third-party request at build time or at runtime.
// Each exposes a CSS variable that app/globals.css maps onto a role.
// Newsreader carries the display voice: a text serif, set tight, which is what
// separates a document from a dashboard. Instrument Sans is the body and UI
// face. IBM Plex Sans Arabic replaces Cairo: Cairo is rounded and heavy and
// made every Arabic heading shout; Plex sits at the same optical weight as the
// Latin and has a true 500/600 for labels.

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  const ar = locale === 'ar'
  // The defaults every page inherits. Relative URLs resolve against
  // metadataBase; './' resolves against the current path, so a page that sets
  // nothing of its own still gets a canonical pointing at itself rather than
  // at the home page. Public pages replace this with lib/seo.ts pageSeo(),
  // which adds the hreflang twin.
  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: './' },
    openGraph: {
      type: 'website',
      siteName: siteName(locale),
      locale: ar ? 'ar_AR' : 'en_GB',
      alternateLocale: ar ? 'en_GB' : 'ar_AR',
      url: './',
      title: t('title'),
      description: t('description'),
    },
    twitter: { card: 'summary', title: t('title'), description: t('description') },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  // Next 16: params is a promise and must be awaited.
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  // Required for static rendering of a [locale] segment.
  setRequestLocale(locale)
  const l = locale as AppLocale

  return (
    <html lang={locale} dir={DIR[l]} className={FONT_VARIABLES} suppressHydrationWarning>
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        <NextIntlClientProvider>
          {/* Furniture wraps every page, so no route can ship without a way in
              or out. The main landmark is what a skip link and a screen reader
              rotor both look for. */}
          <SiteHeader locale={l} />
          <main id="main">{children}</main>
          <SiteFooter locale={l} />
          <Reveal />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
