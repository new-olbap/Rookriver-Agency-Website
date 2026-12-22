'use client'
import { createElement, useEffect, useRef } from 'react'
import { animer, lisser, observerTaille, quandPolices, pointeur, suivre } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './Titre.module.css'

type Lettre = { el: HTMLElement; x: number; y: number; e: number; vu: number }

/** Titre taillé dans la pierre. Il sort de l'eau en se précisant, et le pointeur l'use comme un courant ; il se retaille ensuite lentement. */
export function Titre({ children, niveau = 2, taille, className = '', id, base = 0, sortie = true }: {
  children: string
  niveau?: 1 | 2 | 3
  taille?: 'geant' | 1 | 2 | 3
  className?: string
  id?: string
  /** usure au repos : 0 taillé, 100 poli par l'eau */
  base?: number
  /** émerge de l'eau en entrant à l'écran */
  sortie?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const fixe = usePrefs(p => p.reduit)
  useEffect(() => {
    const el = ref.current
    if (!el || fixe) return
    let L: Lettre[] = [], rayon = 120, stop: (() => void) | null = null
    const mesurer = () => {
      const dy = scrollY; rayon = Math.max(120, (el.querySelector('i')?.offsetHeight ?? 60) * 1.35)
      L = [...el.querySelectorAll<HTMLElement>('i')].map((l, k) => { const r = l.getBoundingClientRect(); return { el: l, x: r.left + r.width / 2, y: r.top + r.height / 2 + dy, e: L[k]?.e ?? base, vu: -1 } })
    }
    const pas = (_: number, dt: number) => {
      const vh = innerHeight, sy = scrollY; let bouge = false
      for (const l of L) {
        const y = l.y - sy, dx = l.x - pointeur.x, dy = y - pointeur.y
        const courant = pointeur.actif ? 1 - lisser(rayon * .25, rayon, Math.hypot(dx, dy)) : 0
        const eau = sortie && l.y > vh * .8 ? lisser(vh * .78, vh * 1.02, y) : 0 // un titre visible dès l'arrivée n'émerge pas
        const but = base + (1 - 2 * base / 100) * 100 * Math.max(courant, eau)
        l.e = suivre(l.e, but, Math.abs(but - base) > Math.abs(l.e - base) ? 11 : 1.5, dt)
        bouge ||= Math.abs(but - l.e) > 1
        const q = Math.round(l.e / 4) * 4
        if (q !== l.vu) { l.vu = q; l.el.style.fontVariationSettings = `'EROS' ${q}` }
      }
      return bouge
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mesurer(); stop ??= animer(pas) } else { stop?.(); stop = null } }, { rootMargin: '6%' })
    io.observe(el)
    const ro = observerTaille(mesurer); ro.observe(el)
    quandPolices(el, mesurer)
    return () => { io.disconnect(); ro.disconnect(); stop?.(); L.forEach(l => { l.el.style.fontVariationSettings = '' }) } // le mouvement réduit rend aux lettres leur dessin de repos
  }, [children, base, sortie, fixe])

  return createElement(`h${niveau}`, { ref, id, className: `${s.t} ${taille ? s['t' + taille] : ''} ${className}`, style: base ? { fontVariationSettings: `'EROS' ${base}` } : undefined },
    <span className="vh">{children.replace(/\n/g, ' ')}</span>,
    <span aria-hidden="true">
      {children.split('\n').map((ligne, a) => <span key={a} className={s.ligne}>{ligne.split(' ').map((mot, b, t) => <span key={b}><span className={s.mot}>{[...mot].map((c, k) => <i key={k}>{c}</i>)}</span>{b < t.length - 1 ? ' ' : ''}</span>)}</span>)}
    </span>)
}
