'use client'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, observerTaille, pointeur, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import { c, Cadre, FIN, GENS, GRAS, Plan, Roue, suite } from './dessin'
import { articuler, Personne, reveiller, type Corps } from './gens'
import { conduites, dansLaConduite, faites, FERME, gens, moment, OUVRE, papiers, place, recit, recopies, reperes, trajets, VANNE_PAULE, VANNE_SAMI, vannes, type Mode, type Objet, type Place, type Qui } from './journee'
import { Papier, PictoGoutte } from './papiers'
import { objets, tx } from './textes'
import { avantApres, duree, useCalcul } from './compte'
import { Document } from './Document'
import s from './coupe.module.css'

const E = 'var(--encre)', W = 'var(--papier)', M = 'var(--minium)'
const QUI: Qui[] = ['livreur', 'client', 'ines', 'paule', 'sami', 'camille']
const HEURES = FERME - OUVRE
const HUB = 811 // axe des roues quand le vélo est au sol
export const heure = (t: number, lang: Lang) => { const m = Math.round(t * 12) * 5, h = Math.floor(m / 60), r = String(m % 60).padStart(2, '0'); return lang === 'fr' ? `${h} h ${r}` : `${h}:${r}` }

/** Vélo : poussé par Camille, puis par Sami, puis sur son pied, puis retour. */
function velo(t: number, camille: Place, sami: Place) {
  if (t < 8.34) return { x: camille.x - 60, y: HUB, sens: 1 }
  if (t < 8.77) return { x: 275, y: HUB, sens: 1 }
  if (t < 9.08) return { x: sami.x - 60, y: HUB, sens: 1 }
  if (t < 16.86) return { x: 1075, y: HUB - 69 * lisser(9.08, 9.16, t), sens: 1 }
  if (t < 17) { const u = lisser(16.92, 17, t), k = Math.cos(u * Math.PI); return { x: 1132 - 57 * k, y: HUB - 69 * (1 - lisser(16.86, 16.93, t)), sens: k } }
  if (t < 17.34) return { x: sami.x + 60, y: HUB, sens: -1 }
  if (t < 17.66) return { x: 389, y: HUB, sens: -1 }
  return { x: camille.x + 60, y: HUB, sens: -1 }
}

/** Coudes arrondis d'une conduite. */
const trace = (P: [number, number][], q = 13) => P.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`
  if (i === P.length - 1) return `L${x} ${y}`
  const [ax, ay] = P[i - 1], [bx, by] = P[i + 1], la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y), k = Math.min(q, la / 2, lb / 2)
  return `L${(x + (ax - x) / la * k).toFixed(1)} ${(y + (ay - y) / la * k).toFixed(1)}Q${x} ${y} ${(x + (bx - x) / lb * k).toFixed(1)} ${(y + (by - y) / lb * k).toFixed(1)}`
}).join('')
const TUYAUX = [
  trace(conduites.montee.points),
  trace(conduites.commande.points.slice(0, 7)),
  trace([[384, 246], ...conduites.devis.points.slice(1, 5)]),
  'M84 958H2300', trace([[84, 958], [84, 772]]),
  trace([[966, 330], [1380, 330], [1380, 656], [1490, 656]]),
]
/** colliers : là où une conduite traverse un sol, un mur, ou change de direction */
const COLLIERS = [[500, 752, 0], [500, 846, 0], [270, 846, 0], [270, 562, 0], [270, 486, 0], [270, 240, 0], [384, 240, 0], [292, 846, 0], [292, 562, 0], [966, 846, 0], [84, 846, 0], [384, 300, 0], [420, 246, 1], [560, 246, 1], [700, 330, 1], [820, 330, 1], [1100, 330, 1], [1240, 330, 1], [1380, 480, 0], [966, 430, 0], [966, 640, 0], [170, 958, 1], [760, 958, 1], [1200, 958, 1], [1600, 958, 1]] as const

function Reseau() {
  const d = TUYAUX.join('')
  return <>
    <path d={d} strokeWidth={17} /><path d={d} stroke="var(--eau-5)" strokeWidth={12.4} />
    <path d={d} stroke="var(--eau-3)" strokeWidth={2.6} className={s.courant} />
    <path d={COLLIERS.map(([x, y, h]) => h ? `M${x - 4} ${y - 11}h8v22h-8z` : `M${x - 11} ${y - 4}h22v8h-22z`).join('')} fill={W} strokeWidth={2} />
    <path d="M488 716H512L506 738H494Z" fill={W} strokeWidth={2.2} />
    <path d="M74 772H94L99 758H69Z" fill={W} strokeWidth={2.2} /><path d="M64 744q20-14 40 0M71 733q13-9 26 0" strokeWidth={2.2} />
    <path d="M1490 636h34v40h-34z" fill="var(--eau-5)" strokeWidth={GRAS} /><path d="M1497 648h20M1497 656h20M1497 664h11" stroke={W} strokeWidth={2.6} />
    {[VANNE_PAULE, VANNE_SAMI].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>
      <path d="M-11-10h22v20h-22z" fill={W} strokeWidth={2.2} />
      <g data-vanne={x === 384 ? 'paule' : 'sami'}><path d={c(0, 0, 14)} stroke={E} strokeWidth={8} /><path d={c(0, 0, 14) + 'M-14 0H14M0-14V14'} stroke={M} strokeWidth={4.4} /><circle r={3.6} fill={M} strokeWidth={1.6} /></g>
    </g>)}
  </>
}

const OBJETS = Object.keys(papiers) as Objet[]
/** où chaque écriture laisse sa marque numérotée */
const MARQUES: Record<Mode, [number, number, number][]> = {
  avant: [[8.58, 548, 612], [9.3, 318, 262], [10.5, 930, 612], [10.87, 1015, 612], [11.8, 354, 262], [14.35, 1520, 622], [16.3, 584, 612], [17, 390, 262]],
  apres: [[8.58, 548, 612]],
}

function Jour({ mode, lire }: { mode: Mode; lire: string }) {
  return (
    <g data-jour={mode} className={s[mode]}>
      {mode === 'apres' && <Plan z={GENS}><Reseau /></Plan>}
      <Plan z={414}>
        {mode === 'avant' ? <path data-marque={10.37} className={s.craie} pathLength={1} d="M912 672h34M912 684h48M912 696h22M912 716h40M912 728h28" stroke={M} strokeWidth={3} />
          : <><path d="M904 656h76v88h-76z" fill="var(--eau-1)" strokeWidth={2} /><g data-marque={9.3} className={s.ecran}><path d="M912 668h40M912 680h58M912 692h30" stroke="var(--eau-6)" strokeWidth={4} /><circle cx={942} cy={720} r={15} strokeWidth={2.4} /><path d="M930 720h24M942 708v24M933.5 711.5l17 17M950.5 711.5l-17 17" /></g></>}
      </Plan>
      <Plan z={GENS}>
        <g data-chaise=""><path d="M330 470V500M316 510l14-10 14 10M330 500v8" strokeWidth={GRAS} /><path d="M308 462h40v8h-40z" fill="var(--eau-6)" strokeWidth={2} /><path d="M308 466C300 450 300 430 304 414" strokeWidth={6} /></g>
        {QUI.map(q => <Personne key={q} qui={q} />)}
      </Plan>
      <Plan z={172}><g data-velo=""><g data-roue=""><g data-voile=""><Roue voile={2.2} /></g><g data-droite=""><Roue /></g></g><g transform="translate(114 0)"><g data-roue=""><Roue /></g></g><Cadre /></g></Plan>
      <Plan z={GENS}>
        <g data-colis=""><path d="M-17-13h34v26h-34z" fill={W} strokeWidth={GRAS} /><path d="M-4-13v10h8v-10M-11 7h9" /></g>
        {MARQUES[mode].map(([h, x, y], i) => <g key={h} transform={`translate(${x} ${y})`}><g data-marque={h} className={s.marque}><circle r={14.5} fill={M} strokeWidth={2.2} /><text y={6.5} textAnchor="middle" fill={W} stroke="none" className={s.chiffre}>{i + 1}</text></g></g>)}
        {OBJETS.map(o => <g key={o} data-objet={o} className={s.objet} data-curseur={lire}><circle r={30} fill="transparent" stroke="none" /><g className={s.dessinObjet}>{mode === 'avant' ? <Papier type={o} /> : <PictoGoutte type={o} />}</g></g>)}
      </Plan>
    </g>
  )
}

type Jouet = { jour: SVGGElement; corps: [Qui, Corps][]; velo: SVGGElement; roues: SVGGElement[]; voile: SVGGElement; droite: SVGGElement; colis: SVGGElement; objets: [Objet, SVGGElement][]; marques: SVGGElement[]; vannes: Partial<Record<'paule' | 'sami', SVGGElement>> }
function monter(racine: Element, mode: Mode): Jouet {
  const j = racine.querySelector<SVGGElement>(`[data-jour="${mode}"]`)!, un = (q: string) => j.querySelector<SVGGElement>(q)!, tous = (q: string) => [...j.querySelectorAll<SVGGElement>(q)]
  return { jour: j, corps: tous('[data-gens]').map(e => [e.dataset.gens as Qui, reveiller(e)]), velo: un('[data-velo]'), roues: tous('[data-roue]'), voile: un('[data-voile]'), droite: un('[data-droite]'), colis: un('[data-colis]'), objets: tous('[data-objet]').map(e => [e.dataset.objet as Objet, e]), marques: tous('[data-marque]'), vannes: { paule: un('[data-vanne=paule]') ?? undefined, sami: un('[data-vanne=sami]') ?? undefined } }
}
const poser = (e: Element, x: number, y: number, a = 0, k = 1) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${k.toFixed(3)})`)
const montrer = (e: SVGGElement, oui: boolean) => { const v = oui ? '' : 'none'; if (e.style.display !== v) e.style.display = v }

/** Dessine un instant de la journée. Tout ne dépend que de l'heure ; T, le temps réel, n'anime que les petits gestes. */
function peindre(g: Jouet, mode: Mode, t: number, T: number, dt: number) {
  const P = {} as Record<Qui, Place>, mains = {} as Record<Qui, [number, number]>
  for (const [q, b] of g.corps) {
    P[q] = place(gens[mode][q], t)
    const vu = P[q].x > -240 && P[q].x < 1950
    montrer(b.el, vu)
    if (vu) articuler(b, q, P[q], T, dt)
    mains[q] = vu ? b.main : [P[q].x, P[q].y - 100]
  }
  const v = velo(t, P.camille, P.sami), repare = P.sami.geste === 'reparer' && !P.sami.allure
  montrer(g.velo, v.x > -260); g.velo.setAttribute('transform', `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) scale(${v.sens.toFixed(3)} 1)`)
  g.roues.forEach((r, i) => r.setAttribute('transform', `rotate(${(v.y > HUB - 60 ? v.x * v.sens / 39 * 57.3 : repare && !i ? T * 70 : 0).toFixed(1)})`))
  montrer(g.voile, t < 15.7); montrer(g.droite, t >= 15.7)
  const chezLui = t < 14.04 ? mains.livreur : t < 14.17 ? mains.sami : null
  montrer(g.colis, t > 13.6 && t < 14.6); poser(g.colis, chezLui ? chezLui[0] : 1548, chezLui ? chezLui[1] - 8 : 837)

  for (const [o, e] of g.objets) {
    if (mode === 'apres') {
      const E = trajets[o].etapes, u = Math.min(lisser(E[0][0] - .03, E[0][0] + .02, t), 1 - lisser(E[E.length - 1][0] + .02, E[E.length - 1][0] + .12, t))
      montrer(e, u > .01); if (u > .01) { const [x, y] = dansLaConduite(o, t); poser(e, x, y, 0, u) }
      continue
    }
    const L = papiers[o]; let i = 0
    while (i + 1 < L.length && L[i + 1][0] <= t) i++
    const ou = (l: (typeof L)[number][1]): [number, number, number] | null => !l ? null : typeof l === 'string' ? [mains[l][0] + P[l].sens * 9, mains[l][1] - 13, P[l].sens * 7 + (P[l].allure ? 6 * Math.sin(P[l].d / 14) : 0)] : [l[0], l[1] - 17, l[2]]
    const ici = ou(L[i][1]), avant = i ? ou(L[i - 1][1]) : null, u = lisser(L[i][0], L[i][0] + .06, t)
    montrer(e, !!ici)
    if (ici) avant ? poser(e, avant[0] + (ici[0] - avant[0]) * u, avant[1] + (ici[1] - avant[1]) * u - 26 * Math.sin(Math.PI * u), avant[2] + (ici[2] - avant[2]) * u) : poser(e, ici[0], ici[1], ici[2], .3 + .7 * u)
  }
  g.marques.forEach(m => m.toggleAttribute('data-la', t >= +m.dataset.marque!))
  if (mode === 'apres') {
    const tour = (i: number[]) => i.reduce((a, k) => a + 270 * lisser(vannes[k][0], vannes[k][1], t), 0)
    g.vannes.paule?.setAttribute('transform', `rotate(${tour([0, 3]).toFixed(1)})`); g.vannes.sami?.setAttribute('transform', `rotate(${tour([1, 2]).toFixed(1)})`)
  }
}

export default function Atelier({ lang, fond, devant }: { lang: Lang; fond: ReactNode; devant: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), camera = useRef<HTMLDivElement>(null), curseur = useRef<HTMLInputElement>(null), bulle = useRef<HTMLOutputElement>(null)
  const total = useRef<HTMLSpanElement>(null)
  const reduit = useReduit()
  const [mode, setMode] = useState<Mode>('avant'), [ligne, setLigne] = useState(0), [objet, setObjet] = useState<Objet | null>(null), [lecture, setLecture] = useState(false)
  // h : 0 à 10, la journée avant ; 10 à 20, la même après. Le défilement, le curseur et la lecture poussent tous la même aiguille.
  const e = useRef({ h: 0, but: 0, p: -1, t: { avant: 8, apres: 8 }, eau: 0, mode: 'avant' as Mode, ligne: 0, lecture: false, cam: 0, regard: 0, dx: 0, dy: 0, glisse: null as null | { x: number; r: number }, jouets: null as null | Record<Mode, Jouet>, soir: -1 })
  const calc = useCalcul()

  const aller = (but: number, net = false) => { const k = e.current; k.but = borner(but, 0, 2 * HEURES - .001); if (net) k.h = k.but }
  const basculer = (m: Mode) => { const k = e.current; if (m === k.mode) return; const d = m === 'apres' ? HEURES : -HEURES; aller(Math.min(k.but, m === 'apres' ? HEURES - .01 : 2 * HEURES) + d); k.h = borner(k.h + d, m === 'apres' ? HEURES : 0, m === 'apres' ? 2 * HEURES : HEURES - .01); setObjet(null) }
  const choisir = (o: Objet) => { const k = e.current; aller(reperes[k.mode][o] - OUVRE + (k.mode === 'apres' ? HEURES : 0)); setObjet(o); setLecture(false); jouer(k.mode === 'apres' ? 'goutte' : 'pierre') }
  /** referme le document et rend le clavier à l'étiquette qui l'a ouvert */
  const fermer = () => { scene.current!.querySelector<HTMLElement>('ul [aria-pressed=true]')?.focus({ preventScroll: true }); setObjet(null) }
  useEffect(() => { e.current.lecture = lecture }, [lecture])
  // où tombe la citerne à l'écran : le tuyau de l'enseigne s'y raccorde
  useEffect(() => {
    const mesurer = () => { const cam = camera.current!, ech = cam.offsetWidth / 1776, vue = scene.current!.clientWidth, marge = Math.max(0, (cam.offsetWidth - vue) / 2 + 60 * ech); piste.current!.parentElement!.style.setProperty('--citerne', `${(vue / 2 + (cam.offsetWidth > vue + 4 ? borner((948 - recit.avant[0][1]) * ech, -marge, marge) : 0) + (419.3 - 888) * ech).toFixed(1)}px`) }
    mesurer(); const ro = observerTaille(mesurer); ro.observe(camera.current!)
    return () => ro.disconnect()
  }, [])

  useImage(scene, (T, dt) => {
    const k = e.current, cam = camera.current!, sc = scene.current!
    k.jouets ??= { avant: monter(cam, 'avant'), apres: monter(cam, 'apres') }
    const p = progression(piste.current!, 'collant')
    if (k.p < 0 && !reduit) k.h = k.but = Math.min(p * 2 * HEURES, 2 * HEURES - .001) // page rouverte en plein milieu de la journée
    else if (!reduit && p !== k.p) k.but = borner(k.but + (p - k.p) * 2 * HEURES, 0, 2 * HEURES - .001)
    k.p = p
    if (k.lecture) { k.but += dt / 4.2; if (k.but >= 2 * HEURES - .01) setLecture(false); k.but = Math.min(k.but, 2 * HEURES - .001) }
    k.h = reduit || Math.abs(k.but - k.h) < .002 ? k.but : suivre(k.h, k.but, 8, dt)
    const m: Mode = k.h >= HEURES ? 'apres' : 'avant', t = OUVRE + k.h - (m === 'apres' ? HEURES : 0)
    if (m !== k.mode) { if (Math.abs(k.t[k.mode] - t) < 1.2 || k.t[k.mode] < 17.5) k.t[k.mode] = Math.min(k.t[k.mode], FERME); k.mode = m; setMode(m); jouer(m === 'apres' ? 'vague' : 'pierre') }
    k.t[m] = t

    // l'eau monte ou se retire : elle découpe les deux journées
    const cible = m === 'apres' ? 1 : 0
    if (k.eau !== cible) k.eau = reduit ? cible : borner(k.eau + Math.sign(cible - k.eau) * dt / 1.7)
    const passe = k.eau > 0 && k.eau < 1
    if (passe) {
      const u = lisser(0, 1, k.eau), y0 = 960 - 1040 * u, amp = 22 * Math.sin(Math.PI * u) + 4
      let vague = ''
      for (let x = -900; x <= 2800; x += 50) vague += `${vague ? 'L' : 'M'}${x} ${(y0 + Math.sin(x / 150 + T * 3.4) * amp + Math.sin(x / 61 - T * 5) * amp * .35).toFixed(1)}`
      cam.querySelectorAll('[data-eau]').forEach(q => q.setAttribute('d', (q as SVGElement).dataset.eau === 'sur' ? vague + 'L2800-900L-900-900z' : (q as SVGElement).dataset.eau === 'crete' ? vague : vague + `L2800 ${(q as SVGElement).dataset.eau === 'fond' ? 850 : 2000}L-900 ${(q as SVGElement).dataset.eau === 'fond' ? 850 : 2000}z`))
    }
    sc.toggleAttribute('data-passe', passe); if (passe) sc.style.setProperty('--fond-eau', (.62 * (1 - k.eau)).toFixed(3)); sc.dataset.mode = passe ? 'deux' : m

    // sous-titre, curseur, compteur
    const i = moment(m, t); if (i !== k.ligne) { k.ligne = i; setLigne(i) }
    const r = curseur.current!; r.value = String(document.activeElement === r || r.matches(':active') ? OUVRE + k.but - (k.but >= HEURES ? HEURES : 0) : t) // tenu, il garde la valeur visée : l'aiguille le rattrape
    r.style.setProperty('--v', ((t - OUVRE) / HEURES).toFixed(4)); r.setAttribute('aria-valuetext', heure(t, lang)); bulle.current!.value = heure(t, lang)
    const [av, ap] = avantApres(calc), min = m === 'avant' ? faites(recopies, t) / recopies.length * av : faites(vannes, t) / vannes.length * ap
    total.current!.textContent = duree(min, lang)

    // lumière : le soleil traverse, les lampes s'allument
    const soir = Math.round(lisser(15.8, 18, t) * 14) / 14
    if (soir !== k.soir) { k.soir = soir; const x = sc.style; x.setProperty('--ciel', `color-mix(in oklab, #cfe9f1, #5f9fc4 ${soir * 70}%)`); x.setProperty('--soir', String(soir)); x.setProperty('--lampe', soir > .3 ? '#fffdf0' : '#fbfefe'); x.setProperty('--fenetres', `color-mix(in oklab, #b9dbe8, #ffffff ${soir * 100}%)`) }
    const j = (t - OUVRE) / HEURES
    sc.style.setProperty('--soleil', `translate(${(8 + 84 * j).toFixed(2)}cqw, ${(34 - 26 * Math.sin(Math.PI * j)).toFixed(2)}cqh)`)
    cam.querySelector('[data-rayons]')!.setAttribute('d', rayons(t))
    const [aiguille1, aiguille2] = cam.querySelectorAll('[data-aiguille]'); aiguille1.setAttribute('transform', `rotate(${(t % 12) * 30})`); aiguille2.setAttribute('transform', `rotate(${(t % 1) * 360})`)

    // caméra : si la coupe est plus large que l'écran, elle suit ce qui se passe
    const R = recit[m], f = R[i][1], large = cam.offsetWidth, vue = sc.clientWidth, ech = large / 1776, marge = Math.max(0, (large - vue) / 2 + 60 * ech)
    if (large > vue + 4) { if (Math.abs(k.but - k.h) > .01 && !k.glisse) k.regard = suivre(k.regard, 0, 3, dt); k.cam = suivre(k.cam, borner(-(f - 948) * ech + k.regard, -marge, marge), reduit ? 99 : 3.2, dt) } else k.cam = 0
    cam.style.transform = `translateX(${k.cam.toFixed(1)}px)`
    // point de fuite : le pointeur, la caméra, et l'arrivée par le haut comme à la grue
    const haut = piste.current!.getBoundingClientRect().top / innerHeight, px = pointeur.actif && matchMedia('(hover: hover)').matches
    k.dx = suivre(k.dx, reduit || haut > 0 ? 0 : borner((px ? pointeur.nx * 150 : 0) - k.cam / ech * .22, -170, 170), 4, dt)
    k.dy = suivre(k.dy, reduit ? 0 : (px ? -pointeur.ny * 46 : 0) - borner(haut, 0, 1) * 130, 6, dt)
    cam.style.setProperty('--dx', k.dx.toFixed(1)); cam.style.setProperty('--dy', k.dy.toFixed(1))

    for (const x of ['avant', 'apres'] as const) if (x === m || passe) peindre(k.jouets[x], x, k.t[x], T, dt)
  })

  const F = tx[lang], jauge = (ev: PointerEvent) => {
    const k = e.current
    if (ev.type === 'pointerdown') k.glisse = { x: ev.clientX, r: k.regard }
    else if (ev.type === 'pointermove' && k.glisse) k.regard = k.glisse.r + (ev.clientX - k.glisse.x)
    else k.glisse = null
  }
  const calque = { viewBox: '0 0 1776 900', fill: 'none', stroke: E, strokeWidth: FIN, strokeLinejoin: 'round', strokeLinecap: 'round', 'aria-hidden': true } as const

  return (
    <div ref={piste} className={s.piste}>
      <div ref={scene} className={s.scene} data-mode="avant" onKeyDown={ev => { if (ev.key === 'Escape' && objet) fermer() }}>
        <div className={s.soleil} />
        <div className={s.fenetre} onPointerDown={jauge} onPointerMove={jauge} onPointerUp={jauge} onPointerCancel={jauge} onPointerLeave={jauge} onClick={ev => { const o = (ev.target as Element).closest<SVGElement>('[data-objet]')?.dataset.objet as Objet | undefined; setObjet(o ?? null); if (o) jouer('goutte') }}>
          <div ref={camera} className={s.camera}>
            <svg {...calque}><g transform="translate(-60 0)">{fond}</g></svg>
            <svg {...calque}>
              <defs><clipPath id="flow-sous"><path data-eau="sous" /></clipPath><clipPath id="flow-sur"><path data-eau="sur" /></clipPath></defs>
              <g transform="translate(-60 0)">
                <Plan z={418}><circle cx={1120} cy={462} r={27} fill={W} strokeWidth={GRAS} /><path d={suite(12, i => { const a = i * Math.PI / 6; return `M${(1120 + 21 * Math.cos(a)).toFixed(1)} ${(462 + 21 * Math.sin(a)).toFixed(1)}L${(1120 + 24 * Math.cos(a)).toFixed(1)} ${(462 + 24 * Math.sin(a)).toFixed(1)}` })} strokeWidth={1.6} /><g transform="translate(1120 462)"><path data-aiguille="" d="M0 3V-12" strokeWidth={4} /><path data-aiguille="" d="M0 4V-18" strokeWidth={2.4} /></g></Plan>
                <path data-rayons="" fill={W} stroke="none" className={s.rayons} />
                <Jour mode="avant" lire={F.lireObjet} /><Jour mode="apres" lire={F.lireObjet} />
              </g>
            </svg>
            <svg {...calque}><g transform="translate(-60 0)">{devant}<g className={s.onde}><path data-eau="fond" fill="var(--eau-5)" stroke="none" /><path data-eau="crete" stroke={W} strokeWidth={5} /></g></g></svg>
          </div>
        </div>

        <div className={s.objets}>
          <p className={s.titreObjets}>{F.circule[mode]}</p>
          <ul>{objets.map(o => <li key={o.id}><button className={s.etiquette} aria-pressed={objet === o.id} onClick={() => objet === o.id ? setObjet(null) : choisir(o.id)}><svg viewBox="-20 -24 40 48" aria-hidden="true" fill="none" stroke={E} strokeWidth={2}>{mode === 'avant' ? <Papier type={o.id} /> : <PictoGoutte type={o.id} />}</svg><span><i>{o.nom[lang].split(' ')[0]} </i>{o.nom[lang].split(' ')[1]}</span></button></li>)}</ul>
        </div>
        {objet && <Document lang={lang} mode={mode} objet={objet} fermer={fermer} />}

        <div className={s.terre}>
          <button className={s.levier} role="switch" aria-checked={mode === 'apres'} aria-label={F.interrupteur} onClick={() => basculer(mode === 'avant' ? 'apres' : 'avant')}>
            <span data-ici={mode === 'avant' || undefined}>{F.avant}</span>
            <svg viewBox="0 0 120 64" aria-hidden="true"><path d="M2 40H118" stroke={W} strokeWidth={20} /><path d="M0 40H120" stroke={mode === 'apres' ? 'var(--eau-5)' : E} strokeWidth={14} /><path d="M34 28h52v24H34z" fill={W} /><g className={s.manette}><path d="M60 40L22 14" stroke={M} strokeWidth={11} strokeLinecap="round" /><circle cx={60} cy={40} r={9} fill={M} /></g></svg>
            <span data-ici={mode === 'apres' || undefined}>{F.apres}</span>
          </button>
          <div className={s.temps}>
            <p className={s.recit}><output ref={bulle} className={s.heure} aria-live="off">8 h 00</output><span aria-live="polite">{recit[mode][Math.min(ligne, recit[mode].length - 1)][2][lang]}</span></p>
            <div className={s.reglette}>
              <button className={s.lire} onClick={() => { if (e.current.but >= 2 * HEURES - .05) aller(0, true); setLecture(!lecture) }} aria-label={lecture ? F.pause : F.lire}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={lecture ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 3l13 9-13 9z'} fill="currentColor" /></svg></button>
              <div className={s.tube}>
                <input ref={curseur} type="range" min={OUVRE} max={FERME} step={1 / 12} defaultValue={OUVRE} aria-label={F.curseur} onChange={ev => { setLecture(false); aller(+ev.target.value - OUVRE + (e.current.mode === 'apres' ? HEURES : 0) - (+ev.target.value === FERME ? .002 : 0)) }} />
                <span className={s.reperes} aria-hidden="true">{(mode === 'avant' ? recopies : vannes).map(([a]) => <i key={a} style={{ left: `${(a - OUVRE) / HEURES * 100}%` }} />)}</span>
                <span className={s.graduations} aria-hidden="true">{Array.from({ length: HEURES + 1 }, (_, i) => <b key={i} style={{ left: `${i * 10}%` }}>{OUVRE + i}</b>)}</span>
              </div>
            </div>
          </div>
          <p className={s.cadran}><span>{mode === 'avant' ? F.recopie : F.relecture}</span><span ref={total} className={s.rouleau} /><span className={s.exemple}>{F.pourVelos(calc.velos)}</span></p>
        </div>
      </div>
    </div>
  )
}

/** Le soleil de l'après-midi entre par les sheds et tourne avec l'heure. */
function rayons(t: number) {
  const f = lisser(11.5, 13, t) * (1 - lisser(16.6, 17.8, t))
  if (f < .02) return ''
  const d = 120 + (t - 12) * 95
  return [892, 1062, 1232, 1402].map(x => `M${x} 200L${x} ${200 + 88 * f}L${(x - d - 40 * f).toFixed(0)} 780L${(x - d - 190 * f).toFixed(0)} 780Z`).join('')
}
