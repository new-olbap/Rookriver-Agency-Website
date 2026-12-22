'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { pointeur, useImage, useReduit } from '@/lib/mouvement'
import { Corde, peindre } from './corde'
import { TEINTES, type Fil } from './tissu'
import s from './Bobines.module.css'

const FILS: [Fil, number, [string, string], [string, string]][] = [
  ['client', .1, ['Client', 'Customer'], ['Pour qui ? S’il y a deux Vidal, Pénélope demande lequel.', 'Who is it for? If there are two Vidals, Penelope asks which one.']],
  ['article', -.06, ['Article', 'Item'], ['Quoi ? Le mot est rapproché du catalogue de l’entreprise.', 'What is it? The word is matched with the company’s catalogue.']],
  ['quantite', .16, ['Quantité', 'Quantity'], ['Combien ? Si la phrase ne le dit pas, la case reste vide.', 'How many? If the sentence does not say, the box stays empty.']],
  ['prix', .02, ['Prix', 'Price'], ['À quel prix ? Il vient du catalogue, jamais de la phrase.', 'At what price? It comes from the catalogue, never from the sentence.']],
]

/** Quatre bobines : le fil de chacune descend souligner sa question. */
export function Bobines({ lang }: { lang: Lang }) {
  const boite = useRef<HTMLOListElement>(null), toile = useRef<HTMLCanvasElement>(null), cordes = useRef<Corde[]>([]), fixe = useReduit(), dernier = useRef('')
  useImage(boite, (_, dt) => {
    const b = boite.current!, k = toile.current!, r = k.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2), g = k.getContext('2d')!
    const P = [...b.children].map(li => [li.querySelector('img')!.getBoundingClientRect(), li.querySelector('h3')!.getBoundingClientRect()])
    const etat = P.map(p => Math.round(p[0].top - p[1].top)).join() + r.width, dg = { x: pointeur.x - r.left, y: pointeur.y - r.top, vx: pointeur.vx, vy: pointeur.vy, r: 60 }
    let agite = 0; const etroit = r.width < 700
    P.forEach(([i, t], n) => {
      const A: [number, number] = [i.left - r.left + i.width * .735, i.top - r.top + i.height * .5], B: [number, number] = [etroit ? t.left - r.left : t.right - r.left + 10, t.bottom - r.top + 2]
      const c = cordes.current[n] ??= new Corde(A, B, 60)
      c.a = A; c.b = B; c.L = Math.hypot(A[0] - B[0], A[1] - B[1]) * 1.02 + (etroit ? 12 : 10)
      if (fixe) c.poser(120); else agite = Math.max(agite, c.pas(dt, 1500, .975, dg))
    })
    pointeur.vx *= .8; pointeur.vy *= .8
    if (agite < .03 && etat === dernier.current) return
    dernier.current = etat
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr)
    if (k.width !== W || k.height !== H) { k.width = W; k.height = H }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height)
    const l = etroit ? 6 : 8.5
    P.forEach(([, t], n) => { const c = cordes.current[n], y = t.bottom - r.top + 2, teinte = TEINTES[FILS[n][0]]; peindre(g, [...c.trace(), [(t.left + t.right) / 2 - r.left, y], [(etroit ? t.right : t.left) - r.left, y]], l, teinte, { hauteur: 9 }) })
  })
  const k = lang === 'fr' ? 0 : 1
  return <div className={s.table}>
    <ol ref={boite} className={s.bobines}>{FILS.map(([f, p, nom, texte]) => <li key={f}>
      <div className="par" style={{ '--p': p } as React.CSSProperties}><Image src={`/img/projets/penelope/${f}.webp`} alt="" width={760} height={760} sizes="(max-width: 860px) 46vw, 26vw" /></div>
      <h3>{nom[k]}</h3><p>{texte[k]}</p>
    </li>)}</ol>
    <canvas ref={toile} aria-hidden="true" />
  </div>
}
