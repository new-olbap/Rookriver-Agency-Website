import type { CSSProperties } from 'react'
import { notFound } from 'next/navigation'
import { Bouton } from '@/components/Bouton'
import { LigneEau, Section } from '@/components/Eau'
import { Temoin } from '@/components/Temoin'
import { Titre } from '@/components/Titre'
import { Meuble } from '@/components/ia/Meuble'
import { Nuit } from '@/components/ia/Nuit'
import { Ouverture } from '@/components/ia/Ouverture'
import { construction as K, cout as C, limites as R, meuble, ouverture, page } from '@/content/ia'
import { mention, provisoire, valide } from '@/content/tarifs'
import { deux, estLangue } from '@/lib/i18n'
import { choixVide, devisProjet, duree, euros, fourchette, versAdresse } from '@/lib/prix'
import { jsonLd, meta, service } from '@/lib/seo'
import s from '@/components/ia/page.module.css'

export async function generateMetadata({ params }: PageProps<'/[lang]/intelligence-artificielle'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'ia', page.titre, page.description) : {}
}

export default async function IntelligenceArtificielle({ params }: PageProps<'/[lang]/intelligence-artificielle'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const d = devisProjet('assistant'), O = ouverture, choix = '?' + versAdresse({ ...choixVide, projets: ['assistant'] })
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(service(lang, 'ia', page.description))} />
    <Ouverture lang={lang} prix={<p className={s.prix}><strong>{O.prixAvant[lang]} {fourchette(d.cuivre, lang)}, {O.prixPuis[lang]} {fourchette(d.eau, lang)} {O.mois[lang]}</strong> {O.delai[lang]} {duree(d.semaines, lang)} {O.environ[lang]} <span>{mention[lang]}</span></p>} />
    <Section theme="nuit" eau id="metiers" className={s.metiers}>
      <div className={s.teteMetiers}><Titre taille={1}>{meuble.titre[lang]}</Titre><p className="chapo">{meuble.chapo[lang]}</p></div>
      <Meuble lang={lang} />
    </Section>
    <Nuit lang={lang} />
    <Section theme="vert" eau className={s.limites}>
      <div className={s.teteLimites}>
        <Titre taille="geant" className={s.saitpas}>{R.titre[lang]}</Titre>
        <p className="chapo">{R.chapo[lang]}</p>
      </div>
      <div className={s.regles}>
        <div className={s.colonnes} aria-hidden="true"><span>{R.seule[lang]}</span><span>{R.tenue[lang]}</span></div>
        <dl>{R.regles.map(r => <div key={r.non.fr}><dt><span className="vh">{R.seule[lang]}{deux(lang)}</span><span className={s.barre} aria-hidden="true"><span>{r.non[lang]}</span></span>{r.non[lang]}</dt><dd><span className="vh">{R.tenue[lang]}{deux(lang)}</span>{r.oui[lang]}</dd></div>)}</dl>
      </div>
      <div className={s.ensemble}>
        <h3>{R.trajet[lang]}</h3>
        <ol className={s.trajet}>{R.etapes.map((e, i) => <li key={i} data-dehors={e.dehors}><strong>{e.lieu[lang]}</strong>{e.fait[lang]}</li>)}</ol>
        <h3>{R.ensemble[lang]}</h3>
        <ul>{R.questions[lang].map(q => <li key={q}>{q}</li>)}</ul>
        <p>{R.ecrit[lang]}</p>
      </div>
      <Temoin slug="penelope" titre={R.temoin} />
    </Section>
    <Section theme="nuit" eau className={s.construction}>
      <div className={s.teteConstruction}><Titre taille={1}>{K.titre[lang]}</Titre><p>{K.duree[lang]} <strong>{duree(d.semaines, lang)}</strong> {K.dureeFin[lang]}</p></div>
      <ol className={s.fiches}>{K.fiches.map((f, i) => <li key={f.titre.fr} data-theme={i % 2 ? 'vert' : 'chaux'} style={{ '--i': i } as CSSProperties}><h3>{f.titre[lang]}</h3><p>{f.texte[lang]}</p><p className={s.vous}><strong>{K.vous[lang]}</strong> {f.vous[lang]}</p></li>)}</ol>
    </Section>
    <section className={s.cout} data-theme="chaux" id="prix">
      <div className={s.cuivre} data-theme="cuivre">
        <Titre taille={2}>{C.titre[lang]}</Titre>
        <h3>{C.une[lang]}</h3>
        <p className={s.somme}>{fourchette(d.cuivre, lang)}</p>
        <p className="chapo">{C.uneTexte[lang]}</p>
      </div>
      <div className={s.mensuel} data-theme="nuit">
        <LigneEau />
        <h3>{C.mois[lang]}</h3>
        <p className={s.somme}>{fourchette(d.eau, lang)}<span> {C.parMois[lang]}</span></p>
        <dl>{d.lignes.map(l => <div key={l.id}><dt>{l.id === 'assistant' ? C.usage[lang] : l.nom[lang]}</dt><dd>{euros(l.eau[0], lang)} – {euros(l.eau[1], lang)}</dd></div>)}</dl>
        <p>{C.pourquoi[lang]}</p><p>{C.borne[lang]}</p>
      </div>
      <p className={s.mention}>{mention[lang]} {C.arrondi[lang]} {!valide && provisoire[lang]}</p>
      <div className={s.fin}>
        <h2>{C.fin[lang]}</h2>
        <div><p className="chapo">{C.finTexte[lang]}</p><div className={s.gestes}><Bouton vers="contact" suite={choix} grand>{C.ecrire[lang]}</Bouton><Bouton vers="configurateur" suite={choix} genre="ligne" grand>{C.estimer[lang]}</Bouton></div></div>
      </div>
    </section>
  </>
}
