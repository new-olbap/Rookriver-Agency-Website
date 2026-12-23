'use client'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { pointeur, useImage } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import s from './Eau.module.css'

export type Theme = 'nuit' | 'chaux' | 'vert' | 'cuivre' | 'ciel'

/** Surface d'eau entre deux sections. Le pointeur la traverse, le défilement la secoue. */
export function LigneEau({ calme }: { calme?: boolean }) {
  const boite = useRef<SVGSVGElement>(null), avant = useRef<SVGPathElement>(null), arriere = useRef<SVGPathElement>(null)
  const eau = useRef<{ o: Onde; sy: number; py: number }>(null)
  const fixe = usePrefs(p => p.reduit)
  useEffect(() => { eau.current = { o: new Onde(72, .2, .986, .004), sy: scrollY, py: 0 } }, [])
  useImage(boite, t => {
    const e = eau.current!, r = boite.current!.getBoundingClientRect(), y = pointeur.y - (r.top + r.height * .6)
    const dv = scrollY - e.sy; e.sy = scrollY
    if (Math.abs(dv) > 1) e.o.toucher(Math.random(), Math.max(-5, Math.min(5, dv * .045)), .16)
    if (e.py && Math.sign(y) !== Math.sign(e.py) && Math.abs(y - e.py) < 400) { e.o.toucher(pointeur.x / innerWidth, Math.sign(e.py - y) * Math.min(13, 3 + Math.abs(pointeur.vy) * .3), .035); jouer('goutte', pointeur.nx) }
    e.py = y
    e.o.pas()
    // la section commence à 84 : un creux s'arrête avant, sinon son fond le couperait à plat. Calme, une crête s'arrête aussi : des noms sont écrits juste au-dessus
    const trace = (k: number, amp: number, dec: number, repos: number) => {
      const n = e.o.n, P = Array.from({ length: n }, (_, i) => { const x = i / (n - 1); const y = e.o.h[i] * k + Math.sin(x * 9 + t * .7 + dec) * amp + Math.sin(x * 21 - t * 1.1 + dec) * amp * .45; return [x * 1440, repos - (y < 0 ? 11 * Math.tanh(y / 11) : calme ? 30 * Math.tanh(y / 30) : y)] })
      let d = `M-2 140L-2 ${P[0][1].toFixed(1)}`
      for (let i = 0; i < n - 1; i++) d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${((P[i][0] + P[i + 1][0]) / 2).toFixed(1)} ${((P[i][1] + P[i + 1][1]) / 2).toFixed(1)}`
      return d + `L1442 ${P[n - 1][1].toFixed(1)}L1442 140Z`
    }
    avant.current?.setAttribute('d', trace(2.2, calme ? 2 : 4.5, 0, 72))
    arriere.current?.setAttribute('d', trace(1.4, calme ? 3 : 8, 2.4, 60))
  }, !fixe)
  return (
    <svg ref={boite} className={s.ligne} viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path ref={arriere} className={s.arriere} d="M0 140V60H1440V140Z" /><path ref={avant} d="M0 140V72H1440V140Z" />
    </svg>
  )
}

/** Section de page avec son climat de couleur ; `eau` pose une surface vivante sur son bord haut. */
export function Section({ theme = 'chaux', eau, className = '', style, children, id, label }: { theme?: Theme; eau?: boolean; className?: string; style?: CSSProperties; children: ReactNode; id?: string; label?: string }) {
  return (
    <section id={id} data-theme={theme} className={`${s.section} ${className}`} style={style} aria-label={label}>
      {eau && <LigneEau />}
      {children}
    </section>
  )
}
