import type { CSSProperties } from 'react'
import { LigneEau, Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { fonctions, mention, projets, provisoire, reglages, valide, type IdFonction } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { Lang } from '@/lib/i18n'
import { chiffrer, choixVide, devisProjet, euros, fourchette, type F } from '@/lib/prix'
import s from './Regle.module.css'

const R = T.regle
const option = (f: IdFonction, projet: 'site' | 'assistant' = 'site') => chiffrer({ ...choixVide, projets: [projet], pages: 1, fonctions: [f] }).lignes.find(l => l.id === f)!
/** Ce que coûte chaque mois chaque destinataire, lu dans le même barème. */
const debits: Record<string, F> = { hebergement: chiffrer({ ...choixVide, projets: ['site'], pages: 1 }).eau, ia: option('ia').eau, automatisation: option('automatisation').eau, maintenance: option('maintenance').eau }

/** La règle, écrite en grand : le cuivre au-dessus, l'eau qui monte par-dessous. Chaque moitié porte sa part du barème. */
export function Regle({ lang }: { lang: Lang }) {
  return <>
    <Section theme="cuivre" className={s.cuivre} label={R.cuivre[lang].replace(/\n/g, ' ')}>
      <div className={s.colle}><Titre taille="geant" className={s.dur}>{R.cuivre[lang]}</Titre></div>
      <div className={`grille ${s.bareme}`}>
        <p className={`chapo ${s.travail}`}>{R.cuivreTexte[lang]}</p>
        {R.groupes.map((g, i) => (
          <div key={g.nom.fr} className={s.groupe} data-g={i}>
            <h3>{g.nom[lang]}</h3>
            <dl>
              {g.projets.map(p => { const b = projets[p]; return <div key={p}><dt>{b.nom[lang]}{'page' in b && <small>{R.page[lang].replace('{x}', `+ ${fourchette(b.page as F, lang)}`)}</small>}{g.fonctions.length > 0 && <small>{R.seul[lang]}</small>}</dt><dd>{fourchette(devisProjet(p).cuivre, lang)}</dd></div> })}
              {g.fonctions.map(f => <div key={f}><dt>{fonctions[f].nom[lang]}{g.projets.length > 0 && <small>{R.dansSite[lang]}</small>}</dt><dd>{fourchette(option(f).cuivre, lang)}</dd></div>)}
            </dl>
          </div>
        ))}
        <p className={`petit ${s.mention}`}>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
      </div>
    </Section>
    <section data-theme="vert" className={s.eau} aria-label={R.eau[lang]}>
      <LigneEau />
      <div className={s.courant}><Titre taille="geant" base={100} className={s.mou}>{R.eau[lang]}</Titre></div>
      <p className={`chapo ${s.vie}`}>{R.eauTexte[lang]}</p>
      <ul className={s.filets}>
        {R.filets.map(f => { const d = debits[f.cle]; return (
          <li key={f.cle} style={{ '--d': d[1] / debits.maintenance[1] } as CSSProperties}>
            <i aria-hidden="true" />
            <h3>{f.qui[lang]}</h3>
            <p className={s.combien}>{fourchette(d, lang)} {T.parMois[lang]}</p>
            <p><b>{f.quoi[lang]}.</b> {f.texte[lang]}</p>
          </li>) })}
      </ul>
      <p className={s.compte}>{R.eauFin[lang]} {mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
    </section>
  </>
}
