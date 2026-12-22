import { notFound } from 'next/navigation'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { Constructeur } from '@/components/sites/Constructeur'
import { Cours } from '@/components/sites/Cours'
import { Ouverture } from '@/components/sites/Ouverture'
import { Pierres } from '@/components/sites/Pierres'
import { Services } from '@/components/sites/Services'
import { Vase } from '@/components/sites/Vase'
import s from '@/components/sites/page.module.css'
import { constructeur, deroulement, ouverture, page, propriete, styles, type Style } from '@/content/sites'
import { directions, mention } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { devisProjet, duree, euros } from '@/lib/prix'
import { jsonLd, meta, service } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/sites-web'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'sites', page.titre, page.description) : {}
}

export default async function SitesWeb({ params }: PageProps<'/[lang]/sites-web'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const d = devisProjet('site'), quatre = devisProjet('site', 4)
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(service(lang, 'sites', page.description))} />
    <Ouverture lang={lang} prix={<p>{ouverture.prixAvant[lang]} <strong>{euros(d.cuivre[0], lang)}</strong> {ouverture.prixApres[lang]} {duree(d.semaines, lang)}. <span>{mention[lang]}</span></p>} />
    <Section theme="chaux" eau className={s.vase}><Vase lang={lang} /></Section>
    <Section theme="chaux" id="essai" className={s.essai}>
      <Titre className={s.titreEssai} taille={1}>{constructeur.titre[lang]}</Titre>
      <Constructeur lang={lang} />
      <noscript><div className={s.sansjs}><p>{constructeur.sansjs[lang]}</p><dl>{(Object.keys(styles) as Style[]).map(x => <div key={x}><dt>{directions[x].nom[lang]}</dt><dd>{styles[x].effet[lang]}</dd></div>)}</dl></div></noscript>
    </Section>
    <Section theme="chaux" className={s.services}><Services lang={lang} /></Section>
    <Section theme="cuivre" eau className={s.cours}>
      <div className={s.teteCours}><Titre taille="geant">{deroulement.titre[lang]}</Titre><p className="chapo">{deroulement.duree[lang]} <strong>{duree(quatre.semaines, lang)}</strong> {deroulement.dureeFin[lang]}</p></div>
      <Cours lang={lang} />
    </Section>
    <Section theme="chaux" eau className={s.fin}>
      <div className={s.teteFin}><Titre taille={1}>{propriete.titre[lang]}</Titre><p className="chapo">{propriete.texte[lang]}</p></div>
      <Pierres lang={lang} />
    </Section>
  </>
}
