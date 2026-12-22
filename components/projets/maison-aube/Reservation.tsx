'use client'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import { creneaux, jours, type Jour } from './creneaux'
import { Fige } from './Fige'
import { dire, useTemps, type Service } from './temps'
import { carte, resa as T } from './textes'
import s from './Reservation.module.css'

const MAX = 8
/** Les couverts autour de la table, vus de dessus. */
function Dessus({ n }: { n: number }) {
  const cote = Math.ceil(n / 2), place = (i: number) => { const haut = i % 2 === 0, k = i >> 1, sur = haut ? cote : Math.floor(n / 2); return [160 + (k - (sur - 1) / 2) * 68, haut ? 58 : 122] }
  return (
    <svg className={s.dessus} viewBox="0 0 320 180" aria-hidden="true">
      <rect x={148 - cote * 34} y={24} width={24 + cote * 68} height={132} rx={5} className={s.nappe} />
      {Array.from({ length: MAX }, (_, i) => { const [x, y] = place(i); return <g key={i} style={{ transform: `translate(${x}px,${y}px) scale(${i < n ? 1 : 0})` }} className={s.place}><circle r={20} /><circle r={13} /><path d="M-26-10V12M26-10V12" /></g> })}
      <circle cx={160} cy={90} r={5} className={s.meche} />
    </svg>
  )
}

export function Reservation({ lang }: { lang: Lang }) {
  const { h, aller } = useTemps()
  const [auj, setAuj] = useState<Date | null>(null), [liste, setListe] = useState<Jour[]>([]), [jour, setJour] = useState(-1), [n, setN] = useState(2), [t, setT] = useState<number | null>(null), [etat, setEtat] = useState<'saisie' | 'manque' | 'faite'>('saisie')
  const bilan = useRef<HTMLHeadingElement>(null)
  useEffect(() => { const d = new Date(), l = jours(d); setAuj(d); setListe(l); setJour(l.findIndex((j, i) => j.ouvert && (i || d.getHours() < 21))) }, [])
  useEffect(() => { if (etat === 'faite') bilan.current?.focus() }, [etat])

  const fr = lang === 'fr', loc = fr ? 'fr-FR' : 'en-GB', date = liste[jour]?.date
  const C = date && auj ? creneaux(date, n, auj) : [], libre = (v: number | null, j = date, k = n) => !!(j && auj && creneaux(j, k, auj).some(c => c.h === v && c.libre))
  const jourLong = date?.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }) ?? (fr ? 'un jour ouvert' : 'an open day')
  const choisirJour = (i: number) => { setJour(i); if (!libre(t, liste[i].date)) setT(null) }
  const choisirN = (k: number) => { setN(k); if (!libre(t, date, k)) setT(null) }
  const phrase = <>{fr ? 'Une table pour ' : 'A table for '}<b>{T.nombres[lang][n - 1]}</b>, <b>{jourLong}</b>{t !== null && <>{fr ? ', à ' : ', at '}<b>{dire(t, lang)}</b></>}.</>

  return (
    <section id="table-pour" className={s.resa} data-theme="maison" aria-labelledby="aube-resa">
      <div className={s.photo}>
        <Fige h={t ?? h} lang={lang} />
        <p>{T.photo[lang]}, {dire(t ?? h, lang)}</p>
      </div>
      {etat === 'faite' ? (
        <div className={s.faite}>
          <h2 ref={bilan} tabIndex={-1} id="aube-resa">{T.faite[lang]}</h2>
          <p className={s.phrase}>{phrase}</p>
          <p>{T.rien[lang]}</p>
          <button className={s.valider} onClick={() => { flushSync(() => setEtat('saisie')); document.querySelector<HTMLElement>('#table-pour input:checked')?.focus() }}>{T.changer[lang]}</button>
        </div>
      ) : (
        <form className={s.form} noValidate onSubmit={e => { e.preventDefault(); if (t === null) { setEtat('manque'); jouer('erreur') } else { setEtat('faite'); jouer('reussite') } }}>
          <h2 id="aube-resa">{T.titre[lang]}</h2>
          <p className="chapo">{T.chapo[lang]}</p>
          <p className={s.phrase} aria-live="polite">{phrase}</p>
          <fieldset><legend>{T.jour[lang]}</legend>
            <div className={s.jours}>{liste.map((j, i) => <label key={+j.date} data-ferme={!j.ouvert || undefined}><input type="radio" name="jour" checked={i === jour} disabled={!j.ouvert} onChange={() => choisirJour(i)} aria-label={j.date.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }) + (j.ouvert ? '' : `, ${T.ferme[lang]}`)} /><span>{j.date.toLocaleDateString(loc, { weekday: 'short' })}</span><b>{j.date.getDate()}</b></label>)}</div>
          </fieldset>
          <fieldset className={s.couverts}><legend>{T.combien[lang]}</legend>
            <button type="button" aria-label={T.moins[lang]} disabled={n === 1} onClick={() => choisirN(n - 1)}>−</button><output>{n}</output><button type="button" aria-label={T.plus[lang]} disabled={n === MAX} onClick={() => choisirN(n + 1)}>+</button>
            <Dessus n={n} />
          </fieldset>
          <fieldset><legend>{T.quand[lang]}</legend>
            {(Object.keys(carte) as Service[]).map(k => <div key={k} className={s.creneaux}><span>{carte[k].nom[lang]}</span><div>{C.filter(c => c.h >= carte[k].de && c.h <= carte[k].a).map(c => <label key={c.h}><input type="radio" name="heure" checked={c.h === t} disabled={!c.libre} onChange={() => { setT(c.h); setEtat('saisie'); aller(c.h) }} aria-label={dire(c.h, lang) + (c.libre ? '' : `, ${T.complet[lang]}`)} /><span>{dire(c.h, lang)}</span></label>)}</div></div>)}
          </fieldset>
          <div className={s.fin}><button className={s.valider}>{T.confirmer[lang]}</button><p role={etat === 'manque' ? 'alert' : undefined}>{etat === 'manque' ? T.manque[lang] : T.avis[lang]}</p></div>
        </form>
      )}
    </section>
  )
}
