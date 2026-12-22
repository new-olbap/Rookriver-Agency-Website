'use client'
import { useRef, useState } from 'react'
import { coin as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { borner, pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import s from './Coin.module.css'

const C = 52 // côté du coin, dans un cadre de 100
const dessiner = (u: number) => { const m = 100 - C / 2 * (1 - u), n = C / 2 * (1 - u); return `M0 0H${100 - C}Q${m} ${n} 100 ${C}V100H0Z` }

/** Le coin des boutons, vu de si près qu'il remplit l'écran. La main qui passe l'arrondit ; il se retaille quand elle part. */
export function Coin({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLButtonElement>(null), trace = useRef<SVGPathElement>(null), u = useRef(0), [garde, setGarde] = useState(false), reduit = useReduit()
  useImage(bloc, (_, dt) => {
    const r = bloc.current!.getBoundingClientRect(), d = Math.hypot((pointeur.x - r.right + r.width * .13) / r.width, (pointeur.y - r.top - r.height * .26) / r.height)
    const but = garde ? 1 : pointeur.actif ? borner(1.35 - d * 2.7) : 0
    if (Math.abs(but - u.current) < .0005) return false
    u.current = reduit ? but : suivre(u.current, but, but > u.current ? 7 : 1.8, dt)
    trace.current!.setAttribute('d', dessiner(u.current))
  })
  return <>
    <button ref={bloc} className={s.coin} aria-pressed={garde} aria-describedby="coin-geste" onClick={() => { setGarde(!garde); jouer(garde ? 'pierre' : 'goutte') }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path ref={trace} d={dessiner(0)} /></svg>
      <span><strong>{T.titre[lang]}</strong><span>{T.dit[lang]}</span></span>
    </button>
    <span id="coin-geste" hidden>{T.passer[lang]}</span>
  </>
}
