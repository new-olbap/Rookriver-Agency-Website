import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { lireAdresse } from '@/components/particuliers/calcul'
import { Particuliers, ParticuliersLus } from '@/components/particuliers/Particuliers'
import { Questions } from '@/components/particuliers/Questions'
import { page } from '@/content/particuliers'
import { mention, provisoire, valide } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'
import { statique } from '@/lib/statique'

export async function generateMetadata({ params }: PageProps<'/[lang]/particuliers'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'particuliers', page.titre, page.description) : {}
}
export default async function PageParticuliers({ params, searchParams }: PageProps<'/[lang]/particuliers'>) {
  const [{ lang }, q] = await Promise.all([params, searchParams])
  if (!estLangue(lang)) notFound()
  const p = { lang, dit: mention[lang] + (valide ? '' : ` ${provisoire[lang]}`), children: <Questions lang={lang} /> }, tout = <Particuliers {...p} depart={lireAdresse(q)} />
  return statique ? <Suspense fallback={tout}><ParticuliersLus {...p} /></Suspense> : tout
}
