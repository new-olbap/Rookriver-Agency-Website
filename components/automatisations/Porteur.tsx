'use client'
import { useRef, type RefObject } from 'react'
import { lisser, melanger as m, suivre, useImage, useReduit } from '@/lib/mouvement'
import s from './Ouverture.module.css'

type P = [number, number]
const L = (...p: P[]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
/** Coude ou genou : deux segments égaux qui relient a à b, pliés du côté `c`. */
const plier = (a: P, b: P, l: number, c: number): P => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * c; return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h] }

/** Bonhomme au trait. phase : où il en est de son pas. a : allure, 0 à 1. q : 0 porte, 1 a posé ses seaux. */
function poser(phase: number, a: number, q: number) {
  const acc = Math.sin(q * Math.PI) * .85, jambes = [0, Math.PI].map(d => { const c = Math.sin(phase + d) * .46 * a + acc * .9, g = Math.max(0, Math.cos(phase + d)) * .8 * a + acc * 1.7; return { c, g, h: Math.cos(c) * 23 + Math.cos(c - g) * 23 } })
  const hanche: P = [0, -Math.max(...jambes.map(j => j.h))], pen = .07 * a + acc * .55, cou: P = [Math.sin(pen) * 38, hanche[1] - Math.cos(pen) * 38]
  const y = m(cou[1] + 3, -21, q), corde = m(36, 3, q), cx = m(cou[0], 0, q)
  let d = L(hanche, cou), seaux = '', eau = ''
  for (const j of jambes) { const k: P = [Math.sin(j.c) * 23, hanche[1] + Math.cos(j.c) * 23], pied: P = [k[0] + Math.sin(j.c - j.g) * 23, k[1] + Math.cos(j.c - j.g) * 23]; d += L(hanche, k, pied, [pied[0] + 6, pied[1]]) }
  for (const c of [-1, 1]) {
    const main: P = [m(cx + c * 17, hanche[0] + c * 8, q), m(y, hanche[1] - 3, q)], ep: P = [cou[0], cou[1] + 5]
    d += L(ep, plier(ep, main, 16.5, main[1] < ep[1] ? -c : c), main)
    const x = cx + c * 37 + Math.sin(phase + c) * 2.4 * a, h = y + corde
    d += L([cx + c * 37, y], [x - 8, h], [x + 8, h], [cx + c * 37, y])
    seaux += L([x - 9, h], [x + 9, h], [x + 6.5, h + 18], [x - 6.5, h + 18]) + 'Z'
    eau += L([x - 8.4, h + 4 + Math.sin(phase * 2) * a], [x + 8.4, h + 4 - Math.sin(phase * 2) * a], [x + 6.5, h + 18], [x - 6.5, h + 18]) + 'Z'
  }
  return { traits: d + L([cx - 42, y + 1.5], [cx - 37, y], [cx + 37, y], [cx + 42, y + 1.5]), seaux, eau, tete: [cou[0] + 2, cou[1] - 10] as P, chute: y + corde + 18 }
}
const depart = poser(.7, 1, 0)

/** Il fait l'aller-retour tant que la vanne est fermée. Ouverte, il pose ses seaux et regarde couler l'eau. En mouvement réduit, il attend sur place. */
export function Porteur({ vanne }: { vanne: RefObject<{ v: number }> }) {
  const quai = useRef<HTMLSpanElement>(null), g = useRef<SVGSVGElement>(null), e = useRef({ x: -1, sens: 1, tourne: 1, phase: .7 }), reduit = useReduit()
  useImage(quai, (_, dt) => {
    const k = e.current, el = g.current!, v = vanne.current.v, H = el.clientHeight, larg = quai.current!.clientWidth - el.clientWidth, a = 1 - lisser(.15, .5, v), q = lisser(.45, .85, v)
    if (k.x < 0) k.x = larg * .42
    if (!reduit) { k.x += k.sens * a * H * .5 * dt; k.phase += a * 6.2 * dt }
    if (k.x > larg) k.sens = -1; else if (k.x < 4) k.sens = 1
    k.x = Math.min(k.x, larg + 1)
    k.tourne = suivre(k.tourne, k.sens, 7, dt)
    const p = poser(k.phase, a, q), [traits, seaux, eau, tete, g1, g2] = el.children
    traits.setAttribute('d', p.traits); seaux.setAttribute('d', p.seaux); eau.setAttribute('d', p.eau)
    tete.setAttribute('cx', p.tete[0].toFixed(1)); tete.setAttribute('cy', p.tete[1].toFixed(1))
    ;[g1, g2].forEach((c, i) => { const u = (k.phase / Math.PI + i * .5) % 1; c.setAttribute('cy', m(p.chute, 0, u * u).toFixed(1)); c.setAttribute('r', (2.1 * a * (1 - q)).toFixed(2)) })
    el.style.transform = `translateX(${k.x.toFixed(1)}px) scaleX(${k.tourne.toFixed(3)})`
    return p.traits + el.style.transform
  })
  return (
    <span ref={quai} className={s.quai} aria-hidden="true">
      <svg ref={g} viewBox="-52 -112 104 114"><path d={depart.traits} /><path className={s.seau} d={depart.seaux} /><path className={s.eauSeau} d={depart.eau} /><circle className={s.tete} cx={depart.tete[0]} cy={depart.tete[1]} r="7.500" /><circle className={s.fuite} cx="-36" cy="-10" r="2" /><circle className={s.fuite} cx="36" cy="-4" r="2" /></svg>
    </span>
  )
}
