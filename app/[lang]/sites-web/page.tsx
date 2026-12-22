import { notFound } from 'next/navigation'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { Constructeur } from '@/components/sites/Constructeur'
import { Ouverture } from '@/components/sites/Ouverture'
import { Vase } from '@/components/sites/Vase'
import s from '@/components/sites/page.module.css'
import { constructeur, ouverture, page, styles, type Style } from '@/content/sites'
import { directions, mention } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { devisProjet, duree, euros } from '@/lib/prix'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/sites-web'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'sites', page.titre, page.description) : {}
}

export default async function SitesWeb({ params }: PageProps<'/[lang]/sites-web'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const d = devisProjet('site')
  return <>
    <Ouverture lang={lang} prix={<p>{ouverture.prixAvant[lang]} <strong>{euros(d.cuivre[0], lang)}</strong> {ouverture.prixApres[lang]} {duree(d.semaines, lang)}. {mention[lang]}</p>} />
    <Section theme="chaux" eau className={s.vase}><Vase lang={lang} /></Section>
    <Section theme="chaux" id="essai" className={s.essai}>
      <Titre className={s.titreEssai} taille={1}>{constructeur.titre[lang]}</Titre>
      <Constructeur lang={lang} />
      <noscript><div className={s.sansjs}><p>{constructeur.sansjs[lang]}</p><dl>{(Object.keys(styles) as Style[]).map(x => <div key={x}><dt>{directions[x].nom[lang]}</dt><dd>{styles[x].effet[lang]}</dd></div>)}</dl></div></noscript>
    </Section>
  </>
}
