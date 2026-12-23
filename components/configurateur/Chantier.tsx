'use client'
import dynamic from 'next/dynamic'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import type { Plan } from '@/components/tour/cadrage'
import { metaux, T } from '@/content/configurateur'
import type { IdFonction } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { suivre, useImage } from '@/lib/mouvement'
import { reduit, usePrefs } from '@/lib/prefs'
import type { Choix } from '@/lib/prix'
import { hauteurPrix, prixHauteur } from './calcul'
import { elever, objets, type Trace } from './elevation'
import s from './Chantier.module.css'

const Monde3D = dynamic(() => import('./Monde3D'), { ssr: false })

/** Tout ce qui bouge dans la scène, en un seul objet : la 3D et le dessin vectoriel lisent les mêmes valeurs. */
const depart = () => ({ front: .8, chaud: .3, ouv: [0, 0] as [number, number], niveau: .35, z: 25.5, sx: .5, part: .7, angle: .12, tire: 0, nu: [.95, .56, .437] as [number, number, number], brun: [.36, .135, .085] as [number, number, number], poli: 0, age: .3, lueur: '#ff9a45' })
export type Simulation = ReturnType<typeof depart>
/** hauteur coulée après 0, 1, 2… réponses : les planchers de la tour, puis la couronne */
const FRONTS = [.8, 2.2, 3.9, 5.6, 7.3, 8.46, 9.3]
const PLANS = { large: { z: 25.5, sx: .5, part: .7, fin: { z: 31, sx: .56, part: .74 } }, moyen: { z: 27, sx: .46, part: .7, fin: { z: 36, sx: .6, part: .72 } }, etroit: { z: 23.5, sx: .46, part: .87, fin: { z: 23.5, sx: .46, part: .87 } } }
const OEIL = 1.7, TAN = 2 * Math.tan(Math.PI / 12)

export function Chantier({ racine, lang, etape, choix, coules, quandBudget }: { racine: RefObject<HTMLElement | null>; lang: Lang; etape: number; choix: Choix; coules: number; quandBudget: (e: number) => void }) {
  const boite = useRef<HTMLDivElement>(null), sim = useRef<Simulation>(depart()), geste = useRef<{ x: number; a: number } | null>(null)
  const plan = useRef<Plan>({ x: 0, h: 1.35, z: 25.5, fov: 30, sx: .5, sy: -.4, tour: .12, niveau: .35 })
  const [prete, setPrete] = useState(false), { webgl, pret, palier } = usePrefs()
  // la scène repart à neuf quand la carte graphique rend son contexte ou que l'antialias change : le dessin tient la place en attendant
  useEffect(() => setPrete(false), [webgl, palier === 'performance'])
  const roue = choix.projets.includes('automatisation') || choix.fonctions.includes('automatisation'), fiches = choix.projets.includes('assistant') || choix.fonctions.includes('ia'), tourne = choix.fonctions.includes('troisd')
  const pose = useRef(false)

  useImage(boite, (_, dt) => {
    const k = sim.current, fixe = reduit() || !pose.current, L = boite.current!.clientWidth, H = boite.current!.clientHeight, v = (a: number, b: number, r: number) => fixe ? b : suivre(a, b, r, dt)
    pose.current = true
    // la coulée : le métal monte à vitesse constante, rougeoie, puis refroidit
    const but = FRONTS[coules], ecart = but - k.front; if (k.front > 50 && but < 9) k.front = 9.3
    const coule = k.front < 50 && Math.abs(ecart) > .01
    if (k.front < 50) k.front = fixe ? but : k.front + Math.sign(ecart) * Math.min(Math.abs(ecart), dt * (ecart > 0 ? 1.15 : 5))
    k.chaud = fixe ? 0 : suivre(k.chaud, coule && ecart > 0 ? 1 : coules < 6 ? .22 : 0, coule ? 7 : .8, dt)
    if (coules === 6 && !coule && k.chaud < .03) k.front = 99
    k.ouv[0] = v(k.ouv[0], roue && k.front > 3.8 ? 1.25 : 0, 2.6); k.ouv[1] = v(k.ouv[1], fiches && k.front > 5.5 ? 1.25 : 0, 2.6)
    const m = metaux[choix.direction], brut = m === metaux.minimaliste && coules < 3 && etape < 2 ? metaux.surmesure : m
    for (let i = 0; i < 3; i++) { k.nu[i] = v(k.nu[i], brut.nu[i], 3); k.brun[i] = v(k.brun[i], brut.brun[i], 3) }
    k.poli = v(k.poli, brut.poli, 3); k.age = v(k.age, choix.fonctions.includes('maintenance') ? brut.age * .35 : brut.age, 1.6); k.lueur = brut.lueur
    // cadrage : la tour ne bouge pas à l'écran quand l'eau monte, c'est l'horizon qui se déplace
    const P = L <= 860 ? PLANS.etroit : L < 1200 ? PLANS.moyen : PLANS.large, q = etape === 6 ? P.fin : P
    // téléphone : dans une scène basse, la tour recule pour que sa couronne (9,5 de haut) reste sous l'en-tête (62 px)
    const z = L <= 860 ? Math.max(q.z, 9.5 / (1.005 - 62 / H) / TAN) : q.z
    k.z = v(k.z, z + (k.ouv[0] + k.ouv[1]) * (L <= 860 ? 2.1 : 2.7), 3.2); k.sx = v(k.sx, q.sx, 3.2); k.part = v(k.part, z > q.z ? 1.005 - OEIL / z / TAN : q.part, 3.2)
    k.niveau = v(k.niveau, etape === 4 && choix.budget ? hauteurPrix(choix.budget) - .02 : .35, 2.4)
    if (tourne && !geste.current && !reduit()) k.tire += dt * .16
    k.angle = v(k.angle, .12 + etape * .05 + k.tire, geste.current ? 14 : 4)
    const K = k.z * TAN, part = k.part - (k.niveau + 1.35 - OEIL) / K, g = k.part * K + OEIL
    Object.assign(plan.current, { z: k.z, sx: k.sx, sy: 1 - 2 * part, tour: k.angle, niveau: k.niveau })
    const st = racine.current!.style, rgb = (c: number[]) => `rgb(${c.map(x => Math.round(255 * Math.min(1, x) ** .4545)).join(' ')})`
    const vars: Record<string, string | number> = { g, K, u: `${H / K}px`, cx: `${(50 + k.sx * 50)}%`, horizon: `${part * 100}%`, front: Math.min(k.front, 12), chaud: k.chaud, o0: k.ouv[0], o1: k.ouv[1], niveau: k.niveau, nu: rgb(k.nu), brun: rgb(k.brun), patine: k.age }
    for (const n in vars) { const x = vars[n], t = typeof x === 'number' ? x.toFixed(3) : x; st.setProperty('--' + n, t) }
  })

  const verse = etape === 4
  const bouger = (e: PointerEvent, debut = false) => {
    if (debut) { geste.current = { x: e.clientX, a: sim.current.tire }; e.currentTarget.setPointerCapture(e.pointerId) }
    if (!geste.current) return
    if (!verse) { sim.current.tire = geste.current.a + (e.clientX - geste.current.x) * .009; return }
    const r = boite.current!.getBoundingClientRect(), k = sim.current, K = k.z * TAN
    quandBudget(prixHauteur(k.part * K + OEIL - (e.clientY - r.top) / r.height * K))
  }
  return (
    <div ref={boite} className={s.chantier} data-verse={verse || undefined} data-curseur={verse || webgl ? T[verse ? 'verser' : 'tourner'][lang] : undefined}
      onPointerDown={e => { if (!e.button) bouger(e, true) }} onPointerMove={e => bouger(e)} onPointerUp={() => { geste.current = null }} onPointerCancel={() => { geste.current = null }}>
      <div className={s.braise} />
      <div className={s.dessin} data-cache={prete && webgl ? '' : undefined}><Dessin choix={choix} roue={roue} fiches={fiches} etiquette={T.tour[lang]} /></div>
      {pret && webgl && <div className={s.toile}><Monde3D {...{ sim, plan }} avec={choix.fonctions} etiquette={T.tour[lang]} quandPrete={() => setPrete(true)} /></div>}
    </div>
  )
}

const Traces = ({ t }: { t: Trace[] }) => t.map((x, i) => <path key={i} d={x.d} className={s[x.r]} />)
/** La tour au trait, celle du plan en PDF : elle monte, s'ouvre et change de métal comme la vraie. */
function Dessin({ choix, roue, fiches, etiquette }: { choix: Choix; roue: boolean; fiches: boolean; etiquette: string }) {
  const id = useId(), pieces = useMemo(() => elever({ direction: choix.direction, motifs: [roue ? 'roue' : 'fenetre', fiches ? 'fiches' : 'fenetre', 'fenetre'] }), [choix.direction, roue, fiches])
  // un étage qui s'ouvre soulève tout ce qui est au-dessus de son plancher ; sa salle, elle, ne bouge pas
  const tout = 'calc(var(--o0) + var(--o1))', decale = ['0', 'var(--o0)', tout, tout, tout], decaleSalle = ['0', '0', 'var(--o0)']
  return (
    <svg className={s.svg} viewBox="-9 -9 18 10" overflow="visible" role="img" aria-label={etiquette}>
      <clipPath id={id}><rect x="-9" y="0" width="18" height="20" className={s.coupe} /></clipPath>
      <clipPath id={id + 'v'}><rect x="-9" y="-20" width="18" height="20" className={s.coupe} /></clipPath>
      <clipPath id={id + 'f'}><rect x="-9" y="0" width="18" height=".5" className={s.coupe} /></clipPath>
      {/* le plan de ce qui reste à couler, visible même derrière la 3D */}
      <g className={`${s.monte} ${s.plan}`}>{pieces.map((p, i) => <g key={i} style={{ '--d': decale[i] } as CSSProperties} className={s.piece}><g clipPath={`url(#${id}v)`}><Traces t={p.traces.filter(x => !['hachure', 'rivets', 'riviere'].includes(x.r))} /></g></g>)}</g>
      <g className={`${s.monte} ${s.solide}`}>
        {pieces.map((p, i) => p.salle && <g key={'s' + i} style={{ '--d': decaleSalle[i] } as CSSProperties} className={s.piece}><Traces t={p.salle} /></g>)}
        {pieces.map((p, i) => <g key={i} style={{ '--d': decale[i] } as CSSProperties} className={s.piece}><g clipPath={`url(#${id})`}><Traces t={p.traces} /><g clipPath={`url(#${id}f)`} className={s.fusion}><Traces t={p.traces.filter(x => ['gauche', 'centre', 'droite'].includes(x.r))} /></g></g></g>)}
        <g className={s.lac}><rect x="-60" y="0" width="120" height="40" /><path d="M-60 0H60" /></g>
        {(Object.keys(objets) as IdFonction[]).map(f => <g key={f} className={s.pose} data-ici={choix.fonctions.includes(f) || undefined} style={f === 'animations' ? { translate: '0 calc((var(--o0) + var(--o1)) * -1px)' } : undefined}><Traces t={objets[f]!} /></g>)}
      </g>
    </svg>
  )
}
