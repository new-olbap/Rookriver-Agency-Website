'use client'
import { useState } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Cv.module.css'

const T = essais.cv
/** Un CV plié en trois : on y met son nom, on le déplie, on le règle sur une annonce, on l'imprime. */
export default function Cv({ lang }: { lang: Lang }) {
  const [nom, setNom] = useState(''), [metier, setMetier] = useState(''), [ouvert, setOuvert] = useState(false), [annonce, setAnnonce] = useState(2)
  const lignes = annonce === 2 ? T.lignes : [...T.lignes].sort((a, b) => +(b.pour === annonce) - +(a.pour === annonce)), n = T.lignes.filter(l => l.pour === annonce).length
  const imprimer = () => {
    setOuvert(true)
    const h = document.documentElement; h.toggleAttribute('data-imprime-cv', true)
    addEventListener('afterprint', () => h.removeAttribute('data-imprime-cv'), { once: true })
    setTimeout(print, 60) // le temps que la feuille se déplie dans le document
  }
  return (
    <div className={`${c.cadre} ${s.cadre}`}>
      <div className={s.reglages}>
        <label className={c.champ}>{T.nom[lang]}<input value={nom} maxLength={32} placeholder={T.nomVide[lang]} onChange={e => setNom(e.target.value)} autoComplete="off" /></label>
        <label className={c.champ}>{T.metier[lang]}<input value={metier} maxLength={44} placeholder={T.metierVide[lang]} onChange={e => setMetier(e.target.value)} autoComplete="off" /></label>
        <label className={c.champ}>{T.annonce[lang]}<select value={annonce} onChange={e => { setAnnonce(+e.target.value); setOuvert(true) }}>{T.annonces[lang].map((a, i) => <option key={a} value={i}>{a}</option>)}</select></label>
        <p aria-live="polite" className={s.dit}>{annonce === 2 ? T.toutes[lang] : T.resultat[lang].replace('{n}', String(n))}</p>
        <div className={s.actions}>
          <button type="button" className={c.bouton} aria-expanded={ouvert} aria-controls="feuille-cv" onClick={() => { jouer('pierre'); setOuvert(o => !o) }}>{ouvert ? T.replier[lang] : T.deplier[lang]}</button>
          <button type="button" className={`${c.bouton} ${c.creux}`} onClick={imprimer}>{T.imprimer[lang]}</button>
        </div>
      </div>
      <div className={s.feuille} id="feuille-cv" data-ouvert={ouvert || undefined} data-cv>
        <div className={s.volet}>
          <h3>{nom || T.nomVide[lang]}</h3><p className={s.metier}>{metier || T.metierVide[lang]}</p><p className={s.phrase}>{T.phrase[lang]}</p>
        </div>
        <div className={s.pli} aria-hidden={!ouvert}><div className={s.volet}>
          <h4>{T.parcours[lang]}</h4>
          <ol>{lignes.map(l => <li key={l.an} data-vif={annonce === l.pour || undefined}><b>{l.t[lang]}</b><time>{l.an}</time><span>{l.d[lang]}</span></li>)}</ol>
        </div>
        <div className={s.pli}><div className={s.volet}><h4>{T.aussi[lang]}</h4><p>{T.langues[lang]}</p><p className={s.exemple}>{T.exemple[lang]}</p></div></div></div>
      </div>
    </div>
  )
}
