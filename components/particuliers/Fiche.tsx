'use client'
import { page, projets } from '@/content/particuliers'
import { fonctions } from '@/content/tarifs'
import { Bouton } from '@/components/Bouton'
import { aDesPages, arrondir, duree, fourchette, versAdresse, type Choix, type Devis } from '@/lib/prix'
import { pagesDe } from './calcul'
import type { Commun, Leviers } from './Particuliers'
import s from './Fiche.module.css'

/** Les fonctions à gauche, et à droite la feuille qu'on emporterait : prix, durée, choses à préparer. */
export function Fiche({ vise, lang, dit, choix, devis, prets, regler }: Commun & { choix: Choix; devis: Devis; prets: number[]; regler: (p: Partial<Leviers>) => void }) {
  const P = projets[vise.projet], T = P.preparer[lang], n = prets.length
  return (
    <section data-theme="chaux" className={s.fiche}>
      <div className="grille">
        <div className={s.fonctions}>
          <h3>{page.fonctions[lang]}</h3>
          <ul key={vise.projet}>{P.fonctions[lang].map(f => <li key={f}>{f}</li>)}</ul>
        </div>
        <div className={`${s.feuille} par`} style={{ '--p': .08 } as React.CSSProperties}>
          <h3>{P.objet[lang]}{pagesDe(choix, lang)}</h3>
          <div className={s.prix}>
            <p>{page.prix[lang]}</p>
            <strong>{fourchette(devis.cuivre, lang)}</strong>
            {devis.eau[1] > 0 && <p>{page.mois[lang].replace('{prix}', fourchette(devis.eau, lang))}</p>}
            {aDesPages(choix) && !choix.fonctions.includes('cms') && <p>{page.changer[lang].replace('{prix}', fourchette(arrondir(fonctions.cms.prix), lang))}</p>}
            <p className={s.duree}>{page.duree[lang]} <b>{duree(devis.semaines, lang)}</b></p>
            <p className="petit">{page.dureeAide[lang]}</p>
          </div>
          <fieldset className={s.preparer} key={vise.projet}>
            <legend>{page.preparer[lang]}</legend>
            {T.map((t, i) => <label key={t}><input type="checkbox" checked={prets.includes(i)} onChange={e => regler({ prets: e.target.checked ? [...prets, i] : prets.filter(x => x !== i) })} /><span>{t}</span></label>)}
            <p aria-live="polite" className="petit">{n === 0 ? page.preparerRien[lang] : n === T.length ? page.preparerTout[lang] : page.preparerPart[lang].replace('{n}', String(n)).replace('{t}', String(T.length))}</p>
          </fieldset>
          <Bouton vers="configurateur" suite={'?' + versAdresse(choix)} grand className={s.suite}>{page.configurer[lang]}</Bouton>
          <p className="petit">{page.configurerAide[lang]} {dit}</p>
        </div>
      </div>
    </section>
  )
}
