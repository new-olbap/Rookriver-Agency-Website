import type { MetadataRoute } from 'next'
import { manques } from '@/content/legal'
import { projets } from '@/content/projets'
import { href, routes, type Route } from '@/content/routes'
import { SITE } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [Route, string?][] = [
    // une page légale incomplète demande à ne pas être indexée : elle ne se propose pas non plus
    ...(Object.keys(routes) as Route[]).filter(r => !manques.length || (r !== 'mentions' && r !== 'confidentialite')).map(r => [r] as [Route]),
    ...projets.map(p => ['creations', p.slug] as [Route, string]),
  ]
  return pages.flatMap(([r, slug]) => {
    const languages = { fr: SITE + href('fr', r, slug), en: SITE + href('en', r, slug) }
    return (['fr', 'en'] as const).map(l => ({ url: languages[l], alternates: { languages } }))
  })
}
