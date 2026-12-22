'use client'
import { useRef, useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import { avantApres, bornes, duree, useCalcul, type Cle } from './compte'
import s from './compteur.module.css'

const T = {
  fr: { titre: 'Combien de temps passez-⁠vous à recopier ?', note: 'Ces nombres sont un exemple. Remplacez-les par les vôtres.', aujourdhui: 'Aujourd’hui', apres: 'Avec Flow', moins: 'Un de moins', plus: 'Un de plus', heures: 'heures', minutes: 'minutes', compteur: 'par jour à recopier',
    mots: { velos: ['vélos par jour', 'vélo par jour'], copies: ['recopies pour chacun', 'recopie pour chacun'], minutes: ['minutes à chaque fois', 'minute à chaque fois'], vannes: ['vannes à relire et à ouvrir', 'vanne à relire et à ouvrir'], relire: ['minutes par vanne', 'minute par vanne'] } as Record<Cle, [string, string]>,
    reste: (a: string, b: string) => `Il reste ${a} par jour, à relire avant d’envoyer. ${b} reviennent à l’atelier chaque semaine de cinq jours.`, pire: (a: string) => `Il reste ${a} par jour. Dans ce cas, Flow ne vous fait rien gagner : gardez vos papiers.` },
  en: { titre: 'How long do you spend copying things out?', note: 'These numbers are an example. Put your own in.', aujourdhui: 'Today', apres: 'With Flow', moins: 'One less', plus: 'One more', heures: 'hours', minutes: 'minutes', compteur: 'a day spent copying',
    mots: { velos: ['bikes a day', 'bike a day'], copies: ['copies for each one', 'copy for each one'], minutes: ['minutes every time', 'minute every time'], vannes: ['valves to check and open', 'valve to check and open'], relire: ['minutes per valve', 'minute per valve'] } as Record<Cle, [string, string]>,
    reste: (a: string, b: string) => `That leaves ${a} a day, spent checking before sending. ${b} go back to the workshop every five-day week.`, pire: (a: string) => `That leaves ${a} a day. In that case Flow saves you nothing: keep your papers.` },
}

function Nombre({ cle, lang }: { cle: Cle; lang: Lang }) {
  const v = useCalcul(k => k[cle]), regler = useCalcul(k => k.regler), F = T[lang], [min, max] = bornes[cle], nom = F.mots[cle][v > 1 ? 0 : 1], [vide, setVide] = useState(false)
  const pas = (d: number) => { regler(cle, v + d); jouer('goutte') }
  return (
    <div className={s.nombre} role="group" aria-label={nom}>
      <button onClick={() => pas(-1)} aria-disabled={v <= min} aria-label={`${F.moins}, ${nom}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10H17" /></svg></button>
      <input type="number" inputMode="numeric" min={min} max={max} value={vide ? '' : v} aria-label={nom} onChange={e => { setVide(!e.target.value); if (e.target.value) regler(cle, +e.target.value) }} onBlur={() => setVide(false)} onFocus={e => e.target.select()} />
      <button onClick={() => pas(1)} aria-disabled={v >= max} aria-label={`${F.plus}, ${nom}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10H17M10 3V17" /></svg></button>
      <span>{nom}</span>
    </div>
  )
}

/** Rouleaux d'un compteur d'eau : chaque chiffre est une bande qui défile. */
const Rouleaux = ({ n, chiffres }: { n: number; chiffres: number }) => <>{String(n).padStart(chiffres, '0').split('').map((d, i) => <span key={i} className={s.rouleau}><span style={{ '--d': d } as CSSProperties}>{'0123456789'.split('').map(x => <b key={x}>{x}</b>)}</span></span>)}</>

export default function Calcul({ lang }: { lang: Lang }) {
  const c = useCalcul(), [av, ap] = avantApres(c), F = T[lang], racine = useRef<HTMLDivElement>(null), gain = av - ap
  return (
    <div ref={racine} className={s.compteur}>
      <div className={s.cadran}>
        <svg viewBox="-300 -300 600 600" aria-hidden="true" fill="none" stroke="var(--papier)">
          <path d="M-420 0H316Q340 0 340 24V2400" stroke="var(--papier)" strokeWidth={62} /><path d="M-420 0H316Q340 0 340 24V2400" stroke="var(--encre)" strokeWidth={52} /><path d="M-420 0H316Q340 0 340 24V2400" stroke="var(--eau-5)" strokeWidth={44} /><path d="M-420-6H316Q334-6 334 24V2400" stroke="var(--eau-3)" strokeWidth={5} strokeDasharray="60 110" className={s.filet} />
          <path d="M-312-62h34v124h-34zM278-62h34v124h-34z" fill="var(--papier)" stroke="var(--encre)" strokeWidth={6} />
          <circle r={284} fill="var(--eau-5)" stroke="var(--papier)" strokeWidth={6} /><circle r={250} fill="var(--papier)" stroke="var(--encre)" strokeWidth={8} />
          {Array.from({ length: 60 }, (_, i) => <path key={i} transform={`rotate(${i * 6})`} d={`M0-238V${i % 5 ? -228 : -216}`} stroke="var(--encre)" strokeWidth={i % 5 ? 2 : 5} />)}
          <g className={s.etoile} style={{ '--tour': `${av * 2.4}deg` } as CSSProperties}>{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M-8-12L0-44L8-12Z" fill="var(--minium)" stroke="none" />)}<circle r={13} fill="var(--papier)" stroke="var(--minium)" strokeWidth={8} /></g>
        </svg>
        <p className={s.fenetre} aria-hidden="true"><span className={s.heures}><Rouleaux n={Math.floor(av / 60)} chiffres={2} /></span><i>h</i><span className={s.minutes}><Rouleaux n={av % 60} chiffres={2} /></span></p>
        <p className={s.unite}>{F.compteur}</p>
      </div>
      <div className={s.calcul}>
        <h2>{F.titre}</h2>
        <p className={s.note}>{F.note}</p>
        <div className={s.bloc}><h3>{F.aujourdhui}</h3><Nombre cle="velos" lang={lang} /><Nombre cle="copies" lang={lang} /><Nombre cle="minutes" lang={lang} />
          <output className={s.egal} aria-live="polite">{c.velos} × {c.copies} × {c.minutes} min = {av} min, <strong>{duree(av, lang)}</strong></output></div>
        <div className={s.bloc}><h3>{F.apres}</h3><Nombre cle="vannes" lang={lang} /><Nombre cle="relire" lang={lang} />
          <output className={s.egal} aria-live="polite">{c.velos} × {c.vannes} × {c.relire} min = {ap} min, <strong>{duree(ap, lang)}</strong></output></div>
        <p className={s.bilan}>{gain > 0 ? F.reste(duree(ap, lang), duree(gain * 5, lang)) : F.pire(duree(ap, lang))}</p>
      </div>
    </div>
  )
}
