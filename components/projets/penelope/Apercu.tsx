'use client'
import { useEffect, useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Corde, peindre } from './corde'
import { TEINTES as T } from './tissu'
import s from './Apercu.module.css'

const FILS = [T.client, T.article, T.quantite, T.prix, T.client]
/** Vignette sans WebGL : la toile est une image cuite, le survol la détisse jusqu'à la hauteur du doigt, les fils libérés pendent pour de bon. */
export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  const boite = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), fixe = useReduit()
  const e = useRef({ c: [] as Corde[], w: 0, h: 0, bas: .74, but: .74, doigt: null as null | { x: number; y: number; vx: number; vy: number; r: number }, t: 0, dessine: false })
  useEffect(() => { if (!actif) e.current.but = .74 }, [actif])
  useImage(boite, (_, dt) => {
    const x = e.current, b = boite.current!, k = toile.current!, w = b.clientWidth, h = b.clientHeight, dpr = Math.min(devicePixelRatio, 2)
    if (w !== x.w || h !== x.h) {
      x.w = w; x.h = h; k.width = Math.round(w * dpr); k.height = Math.round(h * dpr); x.dessine = false
      x.c = FILS.map((_, i) => { const X = w * (.2 + .15 * i), c = new Corde([X, h * x.bas], [X, h * .9], h * (.12 + .035 * ((i * 2) % 3)), 14); c.libreB = true; c.m[13] = 3; c.poser(50); return c })
    }
    if (!actif && x.dessine && Math.abs(x.bas - .74) < .001) return
    x.t += dt
    // sans pointeur, la trame respire toute seule : elle se défait un peu, puis se refait
    const but = x.doigt || !actif || fixe ? x.but : .66 + .09 * Math.cos(x.t * .9)
    x.bas = suivre(x.bas, but, 4, dt)
    b.style.setProperty('--bas', `${(x.bas * 100).toFixed(2)}%`)
    const g = k.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h)
    x.c.forEach((c, i) => {
      c.a[1] = h * x.bas - 1; c.L = h * (.12 + .035 * ((i * 2) % 3)) + (.74 - x.bas) * h * .5
      c.pas(dt, 1500, .985, x.doigt ?? undefined)
      peindre(g, c.trace(), w < 500 ? 5.5 : 8, FILS[i], { hauteur: 8 })
    })
    if (x.doigt) { x.doigt.vx *= .8; x.doigt.vy *= .8 }
    x.dessine = true
  })
  return <div ref={boite} className={s.apercu} role="img" aria-label={lang === 'fr' ? 'Le nom PÉNÉLOPE tissé, dont les derniers rangs se défont' : 'The name PÉNÉLOPE in woven letters, its last rows coming undone'}
    onPointerMove={v => { const r = v.currentTarget.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top; e.current.doigt = { x, y, vx: v.movementX, vy: v.movementY, r: 70 }; e.current.but = borner(y / r.height, .3, .8) }}
    onPointerLeave={() => { e.current.doigt = null; e.current.but = .74 }}>
    <div className={s.chaine} /><div className={s.tissu} /><canvas ref={toile} aria-hidden="true" />
  </div>
}
