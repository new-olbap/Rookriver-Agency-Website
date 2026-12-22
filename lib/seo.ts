import type { Metadata } from 'next'
import { href, type Route } from '@/content/routes'
import type { L, Lang } from './i18n'

/** Adresse publique du site, à définir au déploiement. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

export function meta(lang: Lang, route: Route, titre: L, description: L, o: { slug?: string; image?: string; absolu?: boolean } = {}): Metadata {
  const url = (l: Lang) => SITE + href(l, route, o.slug)
  const image = o.image ?? `/img/partage-${lang}.jpg`
  return {
    title: o.absolu ? { absolute: titre[lang] } : titre[lang],
    description: description[lang],
    alternates: { canonical: url(lang), languages: { fr: url('fr'), en: url('en'), 'x-default': url('fr') } },
    openGraph: { type: 'website', siteName: 'Rook & River', locale: lang === 'fr' ? 'fr_FR' : 'en_GB', url: url(lang), title: titre[lang], description: description[lang], images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: titre[lang], description: description[lang], images: [image] },
  }
}

/** Données structurées ; les chevrons sont neutralisés pour ne jamais fermer la balise script. */
export const jsonLd = (o: object) => ({ __html: JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c') })
