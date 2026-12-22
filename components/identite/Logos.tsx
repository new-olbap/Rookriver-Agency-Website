'use client'
import { useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { Titre } from '@/components/Titre'
import { couleurs, logos as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { version } from './trace'
import s from './Logos.module.css'

/** On choisit un fond, la page dit quelle version du logo s'y lit. Les fichiers téléchargés sont exactement ceux qu'on voit. */
export function Logos({ lang }: { lang: Lang }) {
  const [fond, setFond] = useState<string>('#8fc3b1'), v = version(fond)
  return (
    <div className={s.logos} style={{ '--f': fond, '--e': v === 'sombre' ? '#081714' : '#f4f8f6' } as CSSProperties}>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <fieldset className={s.fonds}>
        <legend className="vh">{T.fond[lang]}</legend>
        {couleurs.map(c => <label key={c.nom} style={{ background: c.hex }}><input type="radio" name="fond" checked={fond === c.hex} onChange={() => setFond(c.hex)} /><span className="vh">{c.l[lang]}</span></label>)}
      </fieldset>
      {/* eslint-disable-next-line @next/next/no-img-element -- un SVG de 6 ko, déjà à la bonne taille */}
      <img className={s.apercu} src={`/marque/nom-${v}.svg`} alt="Rook & River" width={938} height={106} />
      <p className={s.conseil} aria-live="polite">{T.conseil[v][lang]}</p>
      <ul className={s.fichiers}>
        {T.fichiers.map(f => <li key={f.f} data-bon={f.f.endsWith(v) || undefined}><a href={`/marque/${f.f}.svg`} download={`rook-river-${f.f}.svg`}><span>{f.l[lang]}</span><Icone nom="telecharger" /></a></li>)}
      </ul>
      <ul className={s.regles}>{T.regles.map(r => <li key={r.fr}>{r[lang]}</li>)}</ul>
      <div className={s.suite}><p className="chapo">{T.demander[lang]}</p><Bouton vers="configurateur" suite="?quoi=identite" grand>{T.bouton[lang]}</Bouton></div>
    </div>
  )
}
