import type { Metadata } from 'next'
import type { ComponentType } from 'react'
import { Suite } from '@/components/projets/Suite'
import { departs } from '@/content/configurateur'
import { marque, marqueLongue, projets } from '@/content/projets'
import { href } from '@/content/routes'
import { mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { aDesPages, chiffrer, choixVide, duree, fourchette } from '@/lib/prix'
import { jsonLd, meta, SITE } from '@/lib/seo'

/** Chaque projet a sa propre page (un dossier par projet) : le navigateur ne reçoit que le code de celui qu'il ouvre. */
type Props = { params: Promise<{ lang: string }> }
const trouver = (slug: string) => projets.find(p => p.slug === slug)!
/** Quatre images de partage montrent du texte : elles existent aussi en anglais. */
const partage = (slug: string, lang: Lang) => `${SITE}/img/projets/${slug}/partage${lang === 'en' && ['eclat', 'orbit', 'flow', 'individual'].includes(slug) ? '-en' : ''}.jpg`

export const metaProjet = (slug: string) => async ({ params }: Props): Promise<Metadata> => {
  const p = trouver(slug), lang = (await params).lang as Lang
  return meta(lang, 'creations', { fr: `${p.nom}, ${p.genre.fr}, ${marque(p).fr.toLowerCase()}`, en: `${p.nom}, ${p.genre.en}, ${marque(p).en.toLowerCase()}` },
    p.reel ? p.resume : { fr: `${p.resume.fr} ${marque(p).fr}, ${p.genre.fr}.`, en: `${p.resume.en} ${marque(p).en}, ${p.genre.en}.` }, { slug, absolu: true, image: partage(slug, lang) })
}

export const pageProjet = (slug: string, Etude: ComponentType<{ lang: Lang; prix: string; pages: number }>) => async function PageProjet({ params }: Props) {
  const lang = (await params).lang as Lang, p = trouver(slug), fr = lang === 'fr'
  const c = { ...choixVide, ...departs[slug] }, d = chiffrer(c), prix = fourchette(d.cuivre, lang)
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@type': 'CreativeWork', name: p.nom, headline: `${p.nom}, ${p.genre[lang]}`, description: `${p.resume[lang]} ${marqueLongue(p)[lang]}`, inLanguage: lang,
      url: SITE + href(lang, 'creations', slug), image: partage(slug, lang), creator: { '@id': `${SITE}/#studio` }, genre: marque(p)[lang],
    })} />
    <Etude lang={lang} prix={prix} pages={c.pages} />
    <Suite lang={lang} slug={slug} prix={prix}
      detail={`${aDesPages(c) && c.pages > 1 ? `${fr ? 'pour' : 'for'} ${c.pages} pages, ` : ''}${fr ? 'une fois' : 'once'}${d.eau[1] ? `, ${fr ? 'puis' : 'then'} ${fourchette(d.eau, lang)} ${fr ? 'par mois' : 'a month'}` : ''}. ${duree(d.semaines, lang)} ${fr ? 'de travail' : 'of work'}.${p.horsPrix ? ` ${p.horsPrix[lang]}` : ''}`}
      note={`${mention[lang]}${valide ? '' : ` ${provisoire[lang]}`}`} />
  </>
}
