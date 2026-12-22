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
  return meta(lang, 'accueil', { fr: 'Rook & River : sites internet, assistants IA, automatisation', en: 'Rook & River: websites, AI assistants and automation' },
    { fr: 'Création de site internet, assistant IA, automatisation et identité, pour un étudiant, un artisan, un restaurant ou une PME. Prix estimé en deux minutes.', en: 'Websites, AI assistants, automation and brand identities, for students, trades, restaurants and small companies. Get a price estimate in two minutes.' }, { absolu: true })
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
