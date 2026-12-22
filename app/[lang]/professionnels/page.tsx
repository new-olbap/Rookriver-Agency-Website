import { notFound } from 'next/navigation'
import { Comptes, Dossier } from '@/components/professionnels/Dossier'
import { Equipe } from '@/components/professionnels/Equipe'
import { Rue } from '@/components/professionnels/Rue'
import { Simulation } from '@/components/professionnels/Simulation'
import { Dirigeant } from '@/components/professionnels/Suite'
import { Liste } from '@/components/professionnels/Liste'
import { page } from '@/content/professionnels'
import { courte, mention, provisoire, valide } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/professionnels'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'professionnels', page.titre, page.description) : {}
}

export default async function Professionnels({ params }: PageProps<'/[lang]/professionnels'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const dit = mention[lang] + (valide ? '' : ` ${provisoire[lang]}`)
  return <>
    <Rue lang={lang} dit={dit} />
    <Liste lang={lang} />
    <Simulation lang={lang} />
    <Dossier lang={lang} />
    <Comptes lang={lang} dit={courte[lang]} />
    <Dirigeant lang={lang} />
    <Equipe lang={lang} />
  </>
}
