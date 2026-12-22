'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { lois as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import { allure, lireAllure } from './trace'
import s from './Lois.module.css'

const POSES = 15
/** Deux pièces partent ensemble. Leurs photos à intervalles réguliers montrent comment chacune accélère et s'arrête. */
export function Lois({ lang }: { lang: Lang }) {
  const [loin, setLoin] = useState(true), [parti, setParti] = useState(0), [css, setCss] = useState({ tour: 'cubic-bezier(.76, 0, .14, 1)', riviere: 'cubic-bezier(.16, 1, .3, 1)' })
  // les valeurs affichées sont celles du site, lues dans la feuille de style
  useEffect(() => { const st = getComputedStyle(document.documentElement); setCss(c => ({ tour: st.getPropertyValue('--tour').trim() || c.tour, riviere: st.getPropertyValue('--riviere').trim() || c.riviere })) }, [])
  const piste = (k: 'tour' | 'riviere') => {
    const f = allure(...lireAllure(css[k]))
    return (
      <div className={s[k]}>
        <div className={s.dit}><h3>{T[k].nom[lang]}</h3><p>{T[k].dit[lang]}</p><p className={s.code}>{css[k]}</p></div>
        <div className={s.piste} data-loin={loin || undefined} style={{ '--allure': css[k] } as CSSProperties} aria-hidden="true">
          {/* arrondi : le dernier chiffre d'une courbe diffère entre le serveur et Safari */}
          {Array.from({ length: POSES + 1 }, (_, i) => { const x = +f(i / POSES).toFixed(4); return <i key={`${i} ${parti}`} style={{ '--x': loin ? x : 1 - x, '--i': +(i / POSES).toFixed(4) } as CSSProperties} /> })}
          <b />
        </div>
      </div>
    )
  }
  return (
    <>
      <div className={s.tete}><Titre taille="geant">{T.titre[lang]}</Titre><Bouton grand onClick={() => { setLoin(!loin); setParti(parti + 1); jouer('pierre') }}>{(loin ? T.retour : T.lancer)[lang]}</Bouton></div>
      {piste('tour')}{piste('riviere')}
      <p className={s.note}>{T.note[lang]}</p>
    </>
  )
}
