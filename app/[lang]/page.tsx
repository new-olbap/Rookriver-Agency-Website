import { notFound } from 'next/navigation'
import { Ecluses } from '@/components/accueil/Ecluses'
import { Flotte } from '@/components/accueil/Flotte'
import { Portes } from '@/components/accueil/Portes'
import { Preuve } from '@/components/accueil/Preuve'
import { Prix } from '@/components/accueil/Prix'
import { Recit } from '@/components/accueil/Recit'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!estLangue(lang)) return {}
  return meta(lang, 'accueil', { fr: 'Rook & River, sites web, assistants IA et automatisations', en: 'Rook & River, websites, AI assistants and automation' },
    { fr: 'Rook & River crée des sites web, des assistants IA, des automatisations et des identités, pour les particuliers comme pour les entreprises.', en: 'Rook & River builds websites, AI assistants, automation and identities, for individuals and businesses alike.' }, { absolu: true })
}
export default async function Accueil({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <Recit lang={lang} />
    <Flotte lang={lang} />
    <Portes lang={lang} />
    <Prix lang={lang} />
    <Ecluses lang={lang} />
    <Preuve lang={lang} />
  </>
}
