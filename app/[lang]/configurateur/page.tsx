import { notFound } from 'next/navigation'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { Configurateur } from '@/components/configurateur/Configurateur'
import b from '@/components/configurateur/Bareme.module.css'
import { R, S } from '@/content/configurateur'
import { mention, projets, provisoire, valide, type TypeProjet } from '@/content/tarifs'
import { estLangue } from '@/lib/i18n'
import { devisProjet, duree, fourchette } from '@/lib/prix'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/configurateur'>) {
  const { lang } = await params
  if (!estLangue(lang)) return {}
  return meta(lang, 'configurateur', { fr: 'Estimer le prix de mon site ou de mon projet', en: 'Estimate the price of my website or project' },
    { fr: 'Six questions pour estimer votre site, votre assistant IA, votre automatisation ou votre identité. Un ordre de prix, une durée, et un plan à emporter en PDF.', en: 'Six questions to estimate your website, AI assistant, automation or identity. A price range, a timescale, and a drawing to take away as a PDF.' })
}

export default async function Page({ params }: PageProps<'/[lang]/configurateur'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <Configurateur lang={lang} />
    <Section theme="nuit" eau className={b.b} label={S.titre[lang].replace('\n', ' ')}>
      <div className="grille">
        <Titre niveau={2} taille={1} className={b.titre}>{S.titre[lang]}</Titre>
        <p className={`chapo ${b.texte}`}>{S.texte[lang]}</p>
        <div className={b.table}>
          <table>
            <caption>{S.depart[lang]}</caption>
            <thead><tr><th scope="col">{S.colProjet[lang]}</th><th scope="col">{R.colFois[lang]}</th><th scope="col">{R.colMois[lang]}</th><th scope="col">{S.colDuree[lang]}</th></tr></thead>
            <tbody>{(Object.keys(projets) as TypeProjet[]).map(p => { const d = devisProjet(p); return <tr key={p}><th scope="row">{projets[p].nom[lang]}</th><td data-l={R.colFois[lang]}>{fourchette(d.cuivre, lang)}</td><td data-l={R.colMois[lang]}>{d.eau[1] > 0 ? fourchette(d.eau, lang) : ''}</td><td data-l={S.colDuree[lang]}>{duree(d.semaines, lang)}</td></tr> })}</tbody>
          </table>
        </div>
        <div className={b.fin}><p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p><Bouton vers="tarifs">{S.tarifs[lang]}</Bouton><Lien vers="contact">{S.ecrire[lang]}</Lien></div>
      </div>
    </Section>
  </>
}
