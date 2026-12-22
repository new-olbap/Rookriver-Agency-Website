'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Invitation.module.css'

const T = essais.invitation, iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
/** Une enveloppe qu'on décachette, un compte à rebours réel, une réponse qui s'ajoute à la liste. */
export default function Invitation({ lang }: { lang: Lang }) {
  const [ouvert, setOuvert] = useState(false), [noms, setNoms] = useState(''), [date, setDate] = useState(''), [ici, setIci] = useState(0)
  const [vient, setVient] = useState<boolean | null>(null), [n, setN] = useState(2), [etat, setEtat] = useState<'' | 'erreur' | 'envoye'>('')
  useEffect(() => { // la date dépend de l'horloge du visiteur : posée après l'arrivée
    const d = new Date(), an = d.getFullYear() + +(d.getMonth() > 3); setDate(iso(new Date(an, 5, 19))); setIci(d.getTime())
    const id = setInterval(() => setIci(Date.now()), 15000); return () => clearInterval(id)
  }, [])
  const jour = date ? new Date(`${date}T16:00`) : null, reste = jour && ici ? jour.getTime() - ici : 0, min = Math.floor(reste / 6e4)
  const compte = [[Math.floor(min / 1440), T.jours], [Math.floor(min / 60) % 24, T.heures], [min % 60, T.minutes]] as const
  const envoyer = (e: FormEvent) => { e.preventDefault(); if (vient === null) { jouer('erreur'); return setEtat('erreur') } jouer('reussite'); setEtat('envoye') }
  const plus = etat === 'envoye' && vient ? n : 0, moins = etat === 'envoye' && vient === false ? 1 : 0
  return (
    <div className={`${c.cadre} ${s.cadre}`} data-ouvert={ouvert || undefined}>
      <div className={s.scene}>
        <div className={s.dos} aria-hidden="true" />
        <div className={s.carte} inert={!ouvert}>
          <h3 tabIndex={-1} data-suite={etat === 'envoye' ? undefined : ''}>{noms || T.nomsVide[lang]}</h3>
          <p>{T.invite[lang]}{jour && <> <time dateTime={date}>{jour.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/ 1 (?=\D)/, lang === 'fr' ? ' 1er ' : ' 1 ')}</time></>}, {T.lieu[lang]}.</p>
          {!jour ? <p className={c.erreur}>{T.sansDate[lang]}</p> : ici > 0 && (reste < 0 ? <p className={c.erreur} role="status">{T.passe[lang]}</p> : <p className={s.compte}>{compte.map(([v, m]) => <span key={m.en[0]}><b>{v}</b> {m[lang][+(v > 1)]}</span>)}</p>)}
          {etat === 'envoye' ? <div className={s.merci} role="status"><p>{vient ? T.merciOui[lang].replace('{n}', String(n)) : T.merciNon[lang]}</p><button type="button" className={`${c.bouton} ${c.creux}`} data-suite="" onClick={() => setEtat('')}>{T.changer[lang]}</button></div> : (
            <form onSubmit={envoyer} className={s.reponse}>
              <fieldset><legend>{T.viens[lang]}</legend>{([true, false] as const).map(v => <label key={String(v)}><input type="radio" name="vient" checked={vient === v} onChange={() => { setVient(v); setEtat('') }} /><span>{v ? T.oui[lang] : T.non[lang]}</span></label>)}</fieldset>
              {vient && <label className={s.nombre}>{T.combien[lang]}<select value={n} onChange={e => setN(+e.target.value)}>{[1, 2, 3, 4, 5].map(x => <option key={x}>{x}</option>)}</select></label>}
              {etat === 'erreur' && <p className={c.erreur} role="alert">{T.choisir[lang]}</p>}
              <button className={c.bouton}>{T.repondre[lang]}</button>
            </form>
          )}
        </div>
        <div className={s.devant} aria-hidden="true" /><div className={s.rabat} aria-hidden="true" />
        <button type="button" className={s.sceau} hidden={ouvert} onClick={() => { jouer('pierre'); setOuvert(true) }}><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 7H14V12H17V7H23V12H26V7H31V17L27 20V30H31V34H9V30H13V20L9 17Z" /></svg><span>{T.ouvrir[lang]}</span></button>
      </div>
      <div className={s.cote}>
        <label className={c.champ}>{T.noms[lang]}<input value={noms} maxLength={30} placeholder={T.nomsVide[lang]} onChange={e => setNoms(e.target.value)} autoComplete="off" /></label>
        <label className={c.champ}>{T.date[lang]}<input type="date" value={date} onChange={e => setDate(e.target.value)} aria-invalid={!!jour && ici > 0 && reste < 0} /></label>
        <div className={s.liste} aria-live="polite"><h4>{T.cote[lang]}</h4><p>{T.compte[lang].replace('{oui}', String(T.base[0] + plus)).replace('{non}', String(T.base[1] + moins))}</p><span aria-hidden="true">{Array.from({ length: T.base[0] + plus }, (_, i) => <i key={i} data-neuf={i >= T.base[0] || undefined} />)}</span></div>
      </div>
    </div>
  )
}
