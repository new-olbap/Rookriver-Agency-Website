import type { MetadataRoute } from 'next'
import { projets } from '@/content/projets'
import { href, routes, type Route } from '@/content/routes'
import { experiences } from '@/components/labo'
import { SITE } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [Route, string?][] = [...(Object.keys(routes) as Route[]).map(r => [r] as [Route]), ...projets.map(p => ['creations', p.slug] as [Route, string]), ...experiences.map(e => ['labo', e.slug] as [Route, string])]
  return pages.flatMap(([r, slug]) => {
    const languages = { fr: SITE + href('fr', r, slug), en: SITE + href('en', r, slug) }
    return (['fr', 'en'] as const).map(l => ({ url: languages[l], alternates: { languages } }))
  })
}
