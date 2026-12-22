'use client'
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { ranger, type Tache } from '../calcul'
import c from './commun.module.css'
import s from './Semaine.module.css'

const T = essais.semaine, MAX = 14
/** Des choses à faire en vrac, puis la semaine rangée : chaque papier rejoint son jour en ligne droite. */
export default function Semaine({ lang }: { lang: Lang }) {
  const [taches, setTaches] = useState<Tache[]>(() => T.taches.map((x, id) => ({ id, t: x.t[lang], m: x.m, j: x.j }))), [range, setRange] = useState(false)
  const [t, setT] = useState(''), [m, setM] = useState(30), [j, setJ] = useState(4), [err, setErr] = useState<'' | 'manque' | 'plein'>(''), num = useRef(T.taches.length)
  const boite = useRef<HTMLDivElement>(null), avant = useRef(new Map<string, DOMRect>())
  const { jours, reste } = range ? ranger(taches) : { jours: [[], [], [], [], []] as Tache[][], reste: taches }

  // on mesure avant et après le rendu : le papier part de son ancienne place, même au milieu d'un trajet
  const bouger = (f: () => void) => { avant.current = new Map([...boite.current!.querySelectorAll<HTMLElement>('[data-tache]')].map(e => [e.dataset.tache!, e.getBoundingClientRect()])); f() }
  useLayoutEffect(() => {
    if (!avant.current.size) return
    if (!reduit()) boite.current!.querySelectorAll<HTMLElement>('[data-tache]').forEach((e, i) => { const a = avant.current.get(e.dataset.tache!), b = e.getBoundingClientRect(); if (a) e.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0' }], { duration: 620, delay: i * 45, easing: 'cubic-bezier(.76,0,.14,1)', fill: 'backwards' }) })
    avant.current.clear()
  }, [taches, range])

  const ajouter = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); if (taches.length >= MAX) { jouer('erreur'); return setErr('plein') } if (!t.trim()) { jouer('erreur'); (e.currentTarget.elements[0] as HTMLElement).focus(); return setErr('manque') } jouer('goutte'); bouger(() => setTaches(a => [...a, { id: num.current++, t: t.trim(), m, j }])); setT('') }
  const papier = (x: Tache) => <li key={x.id} data-tache={x.id} style={{ '--a': `${(x.id * 37 % 7) - 3}deg` } as React.CSSProperties}><span>{x.t}</span><em>{x.m} min</em><button type="button" onClick={() => { setErr(''); bouger(() => setTaches(a => a.filter(y => y.id !== x.id))) }} aria-label={T.enlever[lang].replace('{t}', x.t)}>×</button></li>
  return (
    <div ref={boite} className={`${c.cadre} ${s.cadre}`} data-range={range || undefined}>
      <div className={s.vrac}>
        <h3 tabIndex={-1} data-suite="">{T.vrac[lang]}</h3>
        <ul>{reste.map(papier)}</ul>
        {!reste.length && <p>{T.vracVide[lang]}</p>}
      </div>
      <ol className={s.jours}>{jours.map((J, d) => <li key={d}><h4>{T.jours[lang][d]}</h4><ul>{J.map(papier)}</ul>{range && !J.length && <p>{T.libre[lang]}</p>}</li>)}</ol>
      <div className={s.pied}>
        <button type="button" className={c.bouton} disabled={!taches.length} onClick={() => { jouer('pierre'); bouger(() => setRange(r => !r)) }}>{range ? T.melanger[lang] : T.ranger[lang]}</button>
        <p aria-live="polite">{range && (reste.length ? (reste.length > 1 ? T.restes : T.reste)[lang].replace('{n}', reste.length > 1 ? String(reste.length) : lang === 'fr' ? `« ${reste[0].t} »` : `“${reste[0].t}”`) : T.range[lang])}</p>
      </div>
      <form className={s.ajout} onSubmit={ajouter} noValidate>
        <label className={c.champ}>{T.tache[lang]}<input value={t} maxLength={40} placeholder={T.tacheVide[lang]} onChange={e => { setT(e.target.value); setErr('') }} aria-invalid={err === 'manque'} aria-describedby="semaine-err" autoComplete="off" /></label>
        <label className={c.champ}>{T.minutes[lang]}<select value={m} onChange={e => setM(+e.target.value)}>{[15, 30, 45, 60, 90].map(x => <option key={x} value={x}>{x} min</option>)}</select></label>
        <label className={c.champ}>{T.avant[lang]}<select value={j} onChange={e => setJ(+e.target.value)}>{T.jours[lang].map((x, i) => <option key={x} value={i}>{x}</option>)}</select></label>
        <button className={`${c.bouton} ${c.creux}`} aria-disabled={taches.length >= MAX}>{T.ajouter[lang]}</button>
        <p id="semaine-err" className={c.erreur} aria-live="polite">{err && T[err][lang]}</p>
      </form>
    </div>
  )
}
