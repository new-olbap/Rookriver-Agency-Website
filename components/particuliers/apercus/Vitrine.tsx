'use client'
import { useState, type FormEvent } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Vitrine.module.css'

const T = essais.vitrine
/** La vitrine d'un artisan qui débute : l'enseigne à son nom, et une demande qui arrive sur son téléphone. */
export default function Vitrine({ lang }: { lang: Lang }) {
  const [nom, setNom] = useState(''), [m, setM] = useState(0), [prenom, setPrenom] = useState(''), [texte, setTexte] = useState(''), [err, setErr] = useState<'' | 'prenom' | 'texte'>(''), [recu, setRecu] = useState<{ p: string; t: string } | null>(null)
  const M = T.metiers[m]
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = !prenom.trim() ? 'prenom' : texte.trim().length < 8 ? 'texte' : ''; setErr(f)
    if (f) { jouer('erreur'); return (e.currentTarget.elements.namedItem(f) as HTMLElement).focus() }
    jouer('reussite'); setRecu({ p: prenom.trim(), t: texte.trim() })
  }
  return (
    <div className={`${c.cadre} ${s.cadre}`} data-couleur={M.c}>
      <div className={s.reglages}>
        <label className={c.champ}>{T.nom[lang]}<input value={nom} maxLength={18} placeholder={T.nomVide[lang]} onChange={e => setNom(e.target.value)} autoComplete="off" /></label>
        <label className={c.champ}>{T.metier[lang]}<select value={m} onChange={e => { setM(+e.target.value); setErr(''); setRecu(null) }}>{T.metiers.map((x, i) => <option key={i} value={i}>{x.n[lang]}</option>)}</select></label>
      </div>
      <div className={s.facade}>
        <p className={s.enseigne} style={{ '--n': Math.max(7, (nom || T.nomVide[lang]).length) } as React.CSSProperties}>{nom || T.nomVide[lang]}</p>
        <div className={s.store} aria-hidden="true" />
        <div className={s.vitre}>
          <h3>{M.a[lang]}</h3>
          <ul>{M.l[lang].map(l => <li key={l}>{l}</li>)}</ul>
          <form onSubmit={envoyer} noValidate>
            <label className={c.champ}>{T.prenom[lang]}<input name="prenom" data-suite="" value={prenom} maxLength={24} onChange={e => { setPrenom(e.target.value); setErr('') }} aria-invalid={err === 'prenom'} aria-describedby="vitrine-err" autoComplete="off" /></label>
            <label className={c.champ}>{M.q[lang]}<textarea name="texte" rows={2} value={texte} maxLength={140} onChange={e => { setTexte(e.target.value); setErr('') }} aria-invalid={err === 'texte'} aria-describedby="vitrine-err" /></label>
            <p id="vitrine-err" className={c.erreur} aria-live="assertive">{err && (err === 'prenom' ? T.errPrenom : T.errTexte)[lang]}</p>
            <button className={c.bouton}>{T.envoyer[lang]}</button>
          </form>
        </div>
      </div>
      <div className={s.telephone} aria-live="polite">
        <p>{T.telephone[lang]}</p>
        {recu ? <div className={s.avis}><b>{T.recu[lang].replace('{p}', recu.p)}</b><span>{T.instant[lang]}</span><q>{recu.t}</q><button type="button" onClick={() => { setRecu(null); setTexte(''); setPrenom('') }}>{T.autre[lang]}</button></div> : <p className={s.attente}>{T.attente[lang]}</p>}
      </div>
    </div>
  )
}
