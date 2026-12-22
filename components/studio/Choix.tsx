'use client'
import { useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { choix as T } from '@/content/studio-page'
import { mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { chiffrer, choixVide, fourchette, versAdresse } from '@/lib/prix'
import { manque } from './cours'
import s from './Ambitions.module.css'

/** La même berge, chez le visiteur : elle dit par quoi commencer, et à quel prix. */
export function Choix({ lang }: { lang: Lang }) {
  const [v, setV] = useState(.5), r = T.reponses[manque(1 - v)], c = { ...choixVide, projets: [...r.projets], pages: 1 }, d = chiffrer(c)
  return (
    <div className={s.choix} style={{ '--v': v } as CSSProperties}>
      <h3>{T.titre[lang]}</h3>
      <p>{T.aide[lang]}</p>
      <div className={s.jauge}>
        {[T.solide[lang], T.courant[lang]].map(m => <span key={m} aria-hidden="true" style={{ '--n': m.length, '--m': Math.max(...m.split(' ').map(x => x.length)) } as CSSProperties}><b>{m}</b></span>)}
        <input type="range" min={0} max={1} step={.01} value={v} onChange={e => setV(+e.target.value)} aria-label={T.nom[lang]} aria-valuetext={r.t[lang]} data-curseur="" />
      </div>
      <div className={s.reponse}>
        <Icone nom={r.icone} taille="3.4rem" />
        <div aria-live="polite">
          <p className="chapo">{r.t[lang]}</p>
          <p className={s.cout}><strong>{fourchette(d.cuivre, lang)}</strong> {T.prixUneFois[lang]}{d.eau[1] > 0 && <>, <strong>{fourchette(d.eau, lang)}</strong> {T.prixMois[lang]}</>}</p>
          <p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
        </div>
        <Bouton vers="configurateur" suite={`?${versAdresse(c)}`} grand>{T.estimer[lang]}</Bouton>
      </div>
    </div>
  )
}
