import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ui } from '@/content/interface'
import { projets } from '@/content/projets'
import { href } from '@/content/routes'
import { langues, type Lang } from '@/lib/i18n'
import { jsonLd, meta, SITE } from '@/lib/seo'
import { etudes } from '@/components/projets'
import { Suite } from '@/components/projets/Suite'

export const generateStaticParams = () => langues.flatMap(lang => projets.map(p => ({ lang, projet: p.slug })))
const trouver = (slug: string) => projets.find(p => p.slug === slug)

export async function generateMetadata({ params }: PageProps<'/[lang]/creations/[projet]'>): Promise<Metadata> {
  const { lang, projet } = await params
  const p = trouver(projet)
  if (!p) return {}
  return meta(lang as Lang, 'creations', { fr: `${p.nom}, ${p.genre.fr}, concept studio`, en: `${p.nom}, ${p.genre.en}, studio concept` }, p.resume, { slug: p.slug, image: `/img/projets/${p.slug}/partage.jpg` })
}

export default async function PageProjet({ params }: PageProps<'/[lang]/creations/[projet]'>) {
  const { lang: l, projet } = await params
  const lang = l as Lang, p = trouver(projet)
  if (!p) notFound()
  const Etude = etudes[p.slug]
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@type': 'CreativeWork', name: p.nom, headline: `${p.nom}, ${p.genre[lang]}`, description: `${p.resume[lang]} ${ui.marqueConceptLong[lang]}`, inLanguage: lang,
      url: SITE + href(lang, 'creations', p.slug), creator: { '@id': `${SITE}/#studio` }, genre: ui.marqueConcept[lang],
    })} />
    <Etude lang={lang} />
    <Suite lang={lang} slug={p.slug} />
  </>
}
