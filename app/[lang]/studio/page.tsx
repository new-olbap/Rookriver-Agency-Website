import { notFound } from 'next/navigation'
import { Section } from '@/components/Eau'
import { Ambitions } from '@/components/studio/Ambitions'
import ambitions from '@/components/studio/Ambitions.module.css'
import { Berge } from '@/components/studio/Berge'
import { Descente } from '@/components/studio/Descente'
import { Equipe } from '@/components/studio/Equipe'
import { Regles } from '@/components/studio/Regles'
import regles from '@/components/studio/Regles.module.css'
import { equipe } from '@/content/studio'
import { page } from '@/content/studio-page'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/studio'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'studio', page.titre, page.description) : {}
}

export default async function Studio({ params }: PageProps<'/[lang]/studio'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <Berge lang={lang} />
    <Descente lang={lang} />
    <Section theme="chaux" eau className={regles.regles}><Regles lang={lang} /></Section>
    {equipe.length > 0 && <Section theme="chaux"><Equipe lang={lang} membres={equipe} /></Section>}
    <Section theme="vert" className={ambitions.section}><Ambitions lang={lang} /></Section>
  </>
}
