import { notFound } from 'next/navigation'
import { Section } from '@/components/Eau'
import { Temoin } from '@/components/Temoin'
import { Titre } from '@/components/Titre'
import { Calcul } from '@/components/automatisations/Calcul'
import { Canal } from '@/components/automatisations/Canal'
import { Ouverture } from '@/components/automatisations/Ouverture'
import { Garder, Methode, Souvent } from '@/components/automatisations/Suite'
import s from '@/components/automatisations/page.module.css'
import { calcul, canal, garder, ouverture, page, souvent } from '@/content/automatisations'
import { courte, mention, provisoire, valide } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { devisProjet, duree, euros, fourchette } from '@/lib/prix'
import { jsonLd, meta, service } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/automatisations'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'automatisations', page.titre, page.description) : {}
}

export default async function Automatisations({ params }: PageProps<'/[lang]/automatisations'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const d = devisProjet('automatisation'), p = ouverture.prix[lang], dit = mention[lang] + (valide ? '' : ` ${provisoire[lang]}`)
  const prix = <p>{p[0]} <strong>{fourchette(d.cuivre, lang)}</strong>{p[1]} <strong>{fourchette(d.eau, lang)}</strong> {p[2]} <span>{dit}</span></p>
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(service(lang, 'automatisations', page.description))} />
    <Ouverture lang={lang} prix={prix} court={`${ouverture.court[lang]} ${euros(d.cuivre[0], lang)}, ${lang === 'fr' ? 'prix estimé' : 'estimated'}.`} />
    <Section theme="vert" eau id="essai" className={s.canal}>
      <div className={s.prix}>{prix}</div>
      <div className={s.tete}><Titre taille={1}>{canal.titre[lang]}</Titre><p>{canal.chapo[lang]}</p></div>
      <noscript><p className={s.sansjs}>{canal.sansjs[lang]}</p></noscript>
      <Canal lang={lang} />
    </Section>
    <Section theme="nuit" eau id="calcul">
      <div className={s.teteCalcul}><Titre taille="geant">{calcul.titre[lang]}</Titre><p className="chapo">{calcul.chapo[lang]}</p></div>
      <Calcul lang={lang} devis={{ cuivre: d.cuivre, eau: d.eau }} mention={courte[lang]} lien={lang === 'fr' ? 'Voir tous les tarifs' : 'See all prices'} />
    </Section>
    <Section theme="vert" eau className={s.souvent}>
      <div className={s.teteSouvent}><Titre taille={1}>{souvent.titre[lang]}</Titre><p className="chapo">{souvent.chapo[lang]}</p></div>
      <Souvent lang={lang} />
      <Temoin slug="majstock" titre={souvent.temoin} />
      <div className={s.outil}><p>{souvent.outil[lang]}</p></div>
    </Section>
    <Section theme="chaux" eau className={s.garder}>
      <div className={s.teteGarder}><Titre taille="geant">{garder.titre[lang]}</Titre><p className="chapo">{garder.chapo[lang]}</p></div>
      <Garder lang={lang} />
    </Section>
    <Section theme="vert" eau className={s.methode}><Methode lang={lang} duree={duree(d.semaines, lang)} mention={courte[lang]} /></Section>
  </>
}
