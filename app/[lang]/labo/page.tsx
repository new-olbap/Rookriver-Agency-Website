import { notFound } from 'next/navigation'
import { Atelier } from '@/components/labo/Atelier'
import { relire } from '@/components/labo/adresse'
import { experiences } from '@/components/labo/index'
import { labo } from '@/content/labo'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/labo'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'labo', { fr: 'R&R Labs : nos expériences interactives', en: 'R&R Labs: our interactive experiments' }, labo.description) : {}
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/labo'>) {
  const [{ lang }, brut] = await Promise.all([params, searchParams])
  if (!estLangue(lang)) notFound()
  // un lien partagé ouvre l'expérience avec ses réglages et ses couleurs dès la première image
  const q = new URLSearchParams(Object.entries(brut).flatMap(([k, v]) => typeof v === 'string' ? [[k, v]] : [])), x = experiences.find(e => e.slug === q.get('experience')) ?? experiences[0]
  return <Atelier lang={lang} depart={x.slug} reglages={relire(x, q)} />
}
