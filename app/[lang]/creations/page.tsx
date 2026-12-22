import type { Metadata } from 'next'
import { Survol } from '@/components/creations/Survol'
import { creations as T } from '@/content/creations'
import { projets } from '@/content/projets'
import { href, nomsRoutes } from '@/content/routes'
import type { Lang } from '@/lib/i18n'
import { jsonLd, meta, SITE } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/creations'>): Promise<Metadata> {
  const { lang } = await params
  return meta(lang as Lang, 'creations', { fr: 'Portfolio : deux outils réels, sept concepts', en: 'Our work: two real tools, seven concepts' }, T.description)
}

export default async function PageCreations({ params }: PageProps<'/[lang]/creations'>) {
  const lang = (await params).lang as Lang
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@type': 'ItemList', name: nomsRoutes.creations[lang], itemListElement: projets.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nom, url: SITE + href(lang, 'creations', p.slug) })),
    })} />
    <Survol lang={lang} />
  </>
}
