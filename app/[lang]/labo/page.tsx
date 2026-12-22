import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Atelier, AtelierLu } from '@/components/labo/Atelier'
import { demandee } from '@/components/labo/index'
import { labo } from '@/content/labo'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'
import { statique } from '@/lib/statique'

export async function generateMetadata({ params }: PageProps<'/[lang]/labo'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'labo', { fr: 'R&R Labs : nos expériences interactives', en: 'R&R Labs: our interactive experiments' }, labo.description) : {}
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/labo'>) {
  const [{ lang }, brut] = await Promise.all([params, searchParams])
  if (!estLangue(lang)) notFound()
  // un lien partagé ouvre l'expérience avec ses réglages et ses couleurs dès la première image
  const atelier = <Atelier lang={lang} {...demandee(new URLSearchParams(Object.entries(brut).flatMap(([k, v]) => typeof v === 'string' ? [[k, v]] : [])))} />
  return statique ? <Suspense fallback={atelier}><AtelierLu lang={lang} /></Suspense> : atelier
}
