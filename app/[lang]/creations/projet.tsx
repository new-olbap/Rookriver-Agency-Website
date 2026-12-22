import type { Metadata } from 'next'
import type { ComponentType } from 'react'
import { Suite } from '@/components/projets/Suite'
import { marque, marqueLongue, projets } from '@/content/projets'
import { href } from '@/content/routes'
import type { Lang } from '@/lib/i18n'
import { jsonLd, meta, SITE } from '@/lib/seo'

/** Chaque projet a sa propre page (un dossier par projet) : le navigateur ne reçoit que le code de celui qu'il ouvre. */
type Props = { params: Promise<{ lang: string }> }
const trouver = (slug: string) => projets.find(p => p.slug === slug)!

export const metaProjet = (slug: string) => async ({ params }: Props): Promise<Metadata> => {
  const p = trouver(slug)
  return meta((await params).lang as Lang, 'creations', { fr: `${p.nom}, ${p.genre.fr}, ${marque(p).fr.toLowerCase()}`, en: `${p.nom}, ${p.genre.en}, ${marque(p).en.toLowerCase()}` }, p.resume, { slug, image: `/img/projets/${slug}/partage.jpg` })
}

export const pageProjet = (slug: string, Etude: ComponentType<{ lang: Lang }>) => async function PageProjet({ params }: Props) {
  const lang = (await params).lang as Lang, p = trouver(slug)
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@type': 'CreativeWork', name: p.nom, headline: `${p.nom}, ${p.genre[lang]}`, description: `${p.resume[lang]} ${marqueLongue(p)[lang]}`, inLanguage: lang,
      url: SITE + href(lang, 'creations', slug), creator: { '@id': `${SITE}/#studio` }, genre: marque(p)[lang],
    })} />
    <Etude lang={lang} />
    <Suite lang={lang} slug={slug} />
  </>
}
