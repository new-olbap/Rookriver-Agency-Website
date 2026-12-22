import { notFound } from 'next/navigation'
import { Atelier } from '@/components/labo/Atelier'
import { labo } from '@/content/labo'
import { nomsRoutes } from '@/content/routes'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/labo'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'labo', nomsRoutes.labo, labo.description) : {}
}

export default async function Page({ params }: PageProps<'/[lang]/labo'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <Atelier lang={lang} />
}
