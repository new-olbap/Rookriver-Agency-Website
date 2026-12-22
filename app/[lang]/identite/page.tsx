import { notFound } from 'next/navigation'
import { Section } from '@/components/Eau'
import { Coin } from '@/components/identite/Coin'
import { Icones } from '@/components/identite/Icones'
import { Logos } from '@/components/identite/Logos'
import logos from '@/components/identite/Logos.module.css'
import { Lois } from '@/components/identite/Lois'
import { Patine } from '@/components/identite/Patine'
import { Trait } from '@/components/identite/Trait'
import { Usure } from '@/components/identite/Usure'
import { Voix } from '@/components/identite/Voix'
import { Votre } from '@/components/identite/Votre'
import { page } from '@/content/identite'
import { projets } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { jsonLd, meta, service } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/identite'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'identite', page.titre, page.description) : {}
}

export default async function Identite({ params }: PageProps<'/[lang]/identite'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(service(lang, 'identite', projets.identite.aide))} />
    <Trait lang={lang} />
    <Section theme="cuivre"><Usure lang={lang} /></Section>
    <section data-theme="nuit"><Patine lang={lang} /></section>
    <Section theme="nuit"><Lois lang={lang} /></Section>
    <section data-theme="cuivre"><Coin lang={lang} /></section>
    <Section theme="nuit"><Icones lang={lang} /></Section>
    <Section theme="cuivre"><Voix lang={lang} /></Section>
    <Section theme="nuit" className={logos.section}><Logos lang={lang} /></Section>
    <Section theme="chaux"><Votre lang={lang} /></Section>
  </>
}
