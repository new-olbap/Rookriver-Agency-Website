'use client'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Icone } from '@/components/Icone'
import { defilerVers } from '@/components/Vie'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, observerTaille, pointeur, progression, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { annee, centres, IDS, lien, mesurer, MOIS, SEUIL, type Id, type Mesure } from './calcul'
import { Enseigne } from './Enseigne'
import { ANNEAUX, GOUTTES, mercure, perles, type Mercure } from './liquide'
import { JEU, placer, type Boite, type Place } from './placer'
import { constat, court, csv, ecart, fiches, lecture, majuscule, nombre, nomsMois, question } from './textes'
import s from './Systeme.module.css'

const TAU = Math.PI * 2, UNMOIS = TAU / 12
const parId = <T,>(f: (id: Id, i: number) => T) => Object.fromEntries(IDS.map((id, i) => [id, f(id, i)])) as Record<Id, T>
/** l'aire d'une goutte suit l'ampleur du mouvement du mois */
const TAILLES = MOIS.map((_, m) => { const M = mesurer('ventes', m); return parId(id => 9 + 13 * Math.sqrt(Math.min(4, M.find(x => x.id === id)!.ampleur))) })
/** chaque courbe va de son minimum à son maximum de l'année : deux unités différentes, une seule échelle */
const COURBES = parId(id => { const T = annee(id), a = Math.min(...T), b = Math.max(...T); return T.map(v => (v - a) / (b - a)) })
/** valeur entre deux semaines, sans angle au passage de chacune (Catmull-Rom) */
const entre = (T: number[], x: number) => {
  const k = borner(x, 0, T.length - 1), i = Math.min(T.length - 2, Math.floor(k)), t = k - i, b = T[i], c = T[i + 1], a = T[i - 1] ?? b, d = T[i + 2] ?? c
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}
const moisDe = (semaine: number) => Math.max(0, MOIS.findLastIndex(([debut]) => debut <= semaine))
const lundi = (semaine: number, lang: Lang) => new Date(Date.UTC(2024, 11, 30 + 7 * semaine)).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
/** une étiquette tient sur deux lignes, ou sur une pour les liens faibles d'un petit écran */
const hauteur = (etroit: boolean, r: number) => etroit ? (Math.abs(r) < SEUIL ? 20 : 41) : 46
/** largeur d'une étiquette ce mois-là : son nom, mesuré, ou son chiffre, estimé d'après sa longueur et sa chasse */
const largeur = (G: Geo, m: Mesure, lang: Lang) => Math.max(64, G.noms[m.id], G.etroit && Math.abs(m.r) < SEUIL ? 0 : ecart(m, lang).length * (G.etroit ? 15 : 17.3) * (.64 + .36 * borner(m.ampleur / 3)))
const polaire = (x: number, y: number, r: number, a: number) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`

type Rect = { x: number; y: number; l: number; h: number }
type Geo = { W: number; H: number; etroit: boolean; zone: Rect; bande: Rect; cx: number; cy: number; Rs: number; R0: number; R1: number; e: number; noms: Record<Id, number> }
type Corps = { a: number; ro: number; va: number; vro: number; r: number; rouge: number; lx: number; ly: number; o: number; x: number; y: number }

/** « a-t-il » ne se coupe pas en fin de ligne */
export const insecable = (t: string) => t.split(/(\S+-\S+)/).map((m, i) => i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{m}</span> : m)

/** Forme effilée qui suit une suite de points : large à la goutte, nulle au bout. */
function effiler(P: [number, number][], e: number) {
  const bord = P.map(([x, y], i) => {
    const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, w = e * (1 - i / (P.length - 1)) / 2
    return [x - (by - ay) / l * w, y + (bx - ax) / l * w, x + (by - ay) / l * w, y - (bx - ax) / l * w]
  })
  return 'M' + bord.map(b => `${b[0].toFixed(1)} ${b[1].toFixed(1)}`).join('L') + 'L' + bord.reverse().map(b => `${b[2].toFixed(1)} ${b[3].toFixed(1)}`).join('L') + 'Z'
}

/** ORBIT : une question au centre, onze indicateurs autour, à une distance qui se calcule. `children` est le premier écran, d'où la caméra plonge vers l'outil. */
export function Systeme({ lang, famille, children, mini = false }: { lang: Lang; famille: string; children?: ReactNode; mini?: boolean }) {
  const racine = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), toile = useRef<HTMLDivElement>(null), zone = useRef<HTMLDivElement>(null), bande = useRef<HTMLDivElement>(null)
  const boutons = useRef({} as Record<Id, HTMLButtonElement | null>), traces = useRef({} as Record<Id, SVGPathElement | null>), fenetre = useRef<SVGGElement>(null)
  const { reduit, palier, webgl, pret } = usePrefs(), fr = lang === 'fr', uid = useId()
  const [vivant, setVivant] = useState(false)
  const [G, setG] = useState<Geo | null>(null)
  const [sujet, setSujet] = useState<Id>('ventes'), [mois, setMois] = useState(mini ? 5 : 2)
  const [choisi, setChoisi] = useState<Id | null>(null), [vise, setVise] = useState<Id | null>(null)
  const [tableau, setTableau] = useState(false), [lit, setLit] = useState(false), [vu, setVu] = useState<number | null>(null)

  const M = useMemo(() => mesurer(sujet, mois), [sujet, mois]), le = M[0], premier = M[1]
  const actif = M.find(m => m.id === choisi && m.id !== sujet) ?? premier
  const liens = useMemo(() => parId(id => Array.from({ length: 52 }, (_, i) => id === sujet ? 1 : Math.abs(lien(sujet, id, i)))), [sujet])

  const sim = useRef({
    p: 0, arrivee: 0, sens: 1, sem: centres[mini ? 5 : 2], tire: null as number | null, veille: 0, temps: 0, mort: 0, etait: false,
    prise: null as null | { id: Id; x: number; y: number; dx: number; dy: number; loin: boolean },
    doigt: { x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0 }, puces: null as Record<Id, { x: number; y: number }> | null,
    corps: null as Record<Id, Corps> | null, g: new Float32Array(GOUTTES * 4), fx: null as Mercure | null,
  })
  useEffect(() => { sim.current.veille = 0 })

  // ---- mesures de la page
  useEffect(() => {
    const boiteDe = (el: HTMLElement): Rect => { const S = scene.current!.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.x - S.x, y: r.y - S.y, l: r.width, h: r.height } }
    const mesure = () => {
      if (!scene.current?.clientWidth) return
      const W = scene.current.clientWidth, H = scene.current.clientHeight, etroit = W < 900, z = boiteDe(zone.current!)
      const Rs = etroit ? borner(z.h * .18, 70, 80) : borner(z.h * .165, 88, 116), cx = z.x + z.l / 2, cy = etroit ? z.y + z.h - Rs - 4 : z.y + z.h / 2
      const pinceau = document.createElement('canvas').getContext('2d')!, police = getComputedStyle(boutons.current.ventes!); pinceau.font = `${police.fontSize} ${police.fontFamily}`
      setG({ W, H, etroit, zone: z, bande: boiteDe(bande.current!), cx, cy, Rs, R0: Rs + (etroit ? 26 : 40), R1: Math.max(Rs + 90, etroit ? cy - z.y - 24 : Math.min(z.l / 2 - 40, z.h / 2 - 18)), e: etroit ? .62 : 1, noms: parId(id => pinceau.measureText(nomDe(id)).width) })
    }
    const ro = observerTaille(mesure); for (const el of [scene, zone, bande]) ro.observe(el.current!)
    document.fonts.ready.then(mesure)
    return () => ro.disconnect()
  }, [lang])

  const rho = (r: number) => G!.R0 + (1 - r) * (G!.R1 - G!.R0)
  const textes = G && (G.etroit ? [] : [[fr ? 'au-delà, c’est peut-être le hasard' : 'beyond this, it may be chance', rho(SEUIL)], [fr ? 'aucun lien' : 'no link', G.R1]]) as [string, number][]
  /** pour chaque mois, l'angle et le côté de chaque étiquette */
  const plans = useMemo(() => {
    if (!G) return null
    const { cx, cy, zone: z, etroit, e, Rs, R0, R1 } = G
    const cadre = { x: z.x - 8, y: z.y, l: z.l + (etroit ? 16 : 32), h: etroit ? cy - z.y + 30 : z.h, cx, cy, soleil: Rs, cotes: etroit ? [1, -1, 2, -2] : [1, -1], textes: textes!.map(([t, r]): Boite => { const d = t.length * 3.7 / r, l = r * Math.sin(d); return [cx - l, cy + r * Math.cos(d), cx + l, cy + r + 18] }) }
    const A = parId((_, i) => etroit ? -Math.PI * (i + .5) / 12 : i * UNMOIS)
    return MOIS.map((_, m) => {
      const L = mesurer(sujet, m).slice(1), P = {} as Record<Id, Place>
      placer(L.map(x => ({ ro: R0 + (1 - Math.abs(x.r)) * (R1 - R0), r: TAILLES[m][x.id] * e, l: largeur(G, x, lang), h: hauteur(etroit, x.r), a: A[x.id] + (etroit ? 0 : UNMOIS) })), cadre).forEach((p, i) => { P[L[i].id] = p; A[L[i].id] = p.a })
      return P
    })
  }, [sujet, G]) // eslint-disable-line react-hooks/exhaustive-deps
  /** où se trouve une goutte à une semaine donnée, semaines décimales comprises */
  const place = (id: Id, sem: number) => {
    const m = centres.findLastIndex(c => c <= sem), a = Math.max(0, m), b = Math.min(11, m + 1), t = a === b ? 0 : borner((sem - centres[a]) / (centres[b] - centres[a])), A = plans![a][id], B = plans![b][id]
    const hors = G!.etroit ? 0 : Math.min(0, sem - centres[0]) + Math.max(0, sem - centres[11])
    return { a: melanger(A.a, B.a, t) + hors * TAU / 52, ro: rho(borner(entre(liens[id], sem))), r: melanger(TAILLES[a][id], TAILLES[b][id], t) * G!.e, ...(({ cote, muet }) => ({ cote, muet }))(t < .5 ? A : B) }
  }
  // ---- la surface de mercure
  useEffect(() => {
    if (mini || !pret || !webgl || palier === 'performance') return
    const m = mercure(toile.current!, IDS.slice(1).map(id => annee(id).map(v => court(id, v, lang))), famille)
    sim.current.fx = m; sim.current.veille = 0; setVivant(!!m)
    return () => { m?.detruire(); sim.current.fx = null; setVivant(false) }
  }, [pret, webgl, palier, mini, lang, famille])

  useLayoutEffect(() => { // en tableau, chaque goutte devient la puce de sa ligne
    const S = scene.current!.getBoundingClientRect()
    const t = zone.current!.firstElementChild!, tient = tableau && t.scrollHeight <= t.clientHeight + 1 // un tableau qui défile garde des puces ordinaires
    scene.current!.toggleAttribute('data-puces', tient)
    sim.current.puces = tient ? parId(id => { const r = zone.current!.querySelector(`[data-puce="${id}"]`)!.getBoundingClientRect(); return { x: r.x + r.width / 2 - S.x, y: r.y + r.height / 2 - S.y } }) : null
  }, [tableau, M, G])

  // ---- une image
  useImage(racine, (_, dt) => {
    const S = sim.current
    if (!G || !plans) return
    const but = mini ? 1 : borner(progression(racine.current!, 'collant') / .72), direct = mini || reduit
    S.p = direct ? +(but > .5) : Math.abs(S.p - but) < .0004 ? but : suivre(S.p, but, 10, dt)
    S.arrivee = Math.min(1, S.arrivee + dt / 2.2)
    const p = direct || !S.fx ? S.p : Math.max(S.p, .62 * (1 - S.arrivee) ** 3)
    const hier = S.sem
    if (lit) { S.sem = Math.min(51, S.sem + dt * 2.6); if (S.sem === 51) setLit(false); if (moisDe(S.sem) !== mois) setMois(moisDe(S.sem)) }
    else { const c = S.tire ?? centres[mois]; S.sem = direct && S.tire === null ? c : Math.abs(S.sem - c) < .002 ? c : suivre(S.sem, c, S.tire === null ? 6 : 14, dt); if (S.sem !== c) S.veille = 0 }
    if (p < 1 || S.prise || lit || S.puces) S.veille = Math.min(S.veille, .5)
    if ((S.veille += dt) > 1.2) return // tout est posé : plus rien à calculer ni à dessiner
    S.temps += dt; S.sens = suivre(S.sens, S.sem === hier ? Math.sign(S.sens) : Math.sign(S.sem - hier), 5, dt)

    // du premier écran à l'outil : la caméra se redresse, le point d'interrogation se rompt en perles, les perles prennent leur orbite
    const { W, H, cx, cy, etroit } = G, hq = etroit ? Math.min(H - 410, W * .95) : Math.min(H * .66, W * .44)
    const vue = lisser(0, .55, p), fil = 1 - lisser(.05, .34, p), e = lisser(.27, .92, p), outil = lisser(.88, 1, p)
    const sx = melanger(W * (etroit ? .55 : .78), cx, vue), sy = melanger(etroit ? (H + 220 + hq * .81) / 2 : H * .765, cy, vue)
    const neuf = !S.corps, C = S.corps ??= parId((_, i) => ({ a: i * UNMOIS, ro: 0, va: 0, vro: 0, r: 0, rouge: 0, lx: 0, ly: 0, o: 0, x: 0, y: 0 }))
    let j = 0, vite = 0
    for (const id of IDS) {
      const c = C[id], centre = id === sujet, but = S.puces ? { a: Math.atan2(S.puces[id].y - cy, S.puces[id].x - cx), ro: Math.hypot(S.puces[id].x - cx, S.puces[id].y - cy), r: 8, cote: 1, muet: true } : centre ? { a: c.a, ro: 0, r: G.Rs, cote: 1, muet: true } : place(id, S.sem)
      if (tableau && !S.puces) but.r = 0
      const pris = S.prise?.loin && S.prise.id === id ? S.prise : null
      if (pris) { const x = pris.x - cx, y = pris.y - cy, a = Math.atan2(y, x); c.a = a + TAU * Math.round((c.a - a) / TAU); c.ro = Math.hypot(x, y); c.va = c.vro = 0 }
      else {
        c.a += TAU * Math.round((but.a - c.a) / TAU) // on prend toujours l'arc le plus court
        if (neuf || reduit) { c.a = but.a; c.ro = but.ro }
        else for (let n = 0; n < 3; n++) { const h = dt / 3; c.va += ((but.a - c.a) * 60 - c.va * 13) * h; c.a += c.va * h; c.vro += ((but.ro - c.ro) * 70 - c.vro * 13) * h; c.ro += c.vro * h }
      }
      const v = neuf || reduit ? 1e3 : 7
      c.r = suivre(c.r, but.r, v, dt); c.rouge = suivre(c.rouge, +centre, v * .8, dt); const k = Math.sign(but.cote), dessus = Math.abs(but.cote) > 1, m = M.find(x => x.id === id)!, l = largeur(G, m, lang)
      c.lx = suivre(c.lx, dessus ? -l / 2 : k > 0 ? c.r + JEU : -c.r - JEU - l, v * 1.6, dt); c.ly = suivre(c.ly, dessus ? -k * (c.r + 3 + hauteur(etroit, m.r) / 2) : 0, v * 1.6, dt)
      c.o = suivre(c.o, (but.muet && choisi !== id) || vise === id ? 0 : 1, v, dt)
      vite = Math.max(vite, Math.abs(c.va) * c.ro, Math.abs(c.vro), Math.abs(c.r - but.r) * 9, Math.abs(c.rouge - +centre) * 200)
      let a = c.a, ro = c.ro, r = c.r
      if (centre) r = melanger(hq * .094, r, lisser(.1, .6, p))
      else if (e < 1) {
        const [px, py] = perles[j++ % ANNEAUX], pa = Math.atan2(py, px)
        a = pa + ((((c.a - pa - Math.PI) % TAU) + TAU) % TAU + Math.PI) * e; ro = melanger(Math.hypot(px, py) * hq, ro, e); r = melanger(hq * (.036 + .022 * ((j * 7) % 5) / 4) * (1 - fil), r, e)
      }
      c.x = sx + ro * Math.cos(a); c.y = sy + ro * Math.sin(a)
      S.g.set([c.x, c.y, r, c.rouge], IDS.indexOf(id) * 4)
      const b = boutons.current[id]!, [goutte, texte] = b.children as unknown as HTMLElement[]
      b.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`; goutte.style.setProperty('--e', (r / 50).toFixed(3))
      if (!centre) { texte.style.transform = `translate(${c.lx.toFixed(1)}px,calc(${c.ly.toFixed(1)}px - 50%))`; texte.style.opacity = c.o.toFixed(2); texte.style.textAlign = dessus ? 'center' : k < 0 ? 'right' : 'left' }
      const q = traces.current[id]
      if (q) {
        const n = 14, L = S.sens * Math.min(1.5, .3 + Math.abs(c.va) * .35)
        q.setAttribute('d', centre || S.puces || p < .8 ? '' : effiler(Array.from({ length: n + 1 }, (_, k) => [sx + ro * Math.cos(a - L * k / n), sy + ro * Math.sin(a - L * k / n)]), Math.min(7, r * .5)))
      }
    }
    if (vite > 2) S.veille = 0
    const B = G.bande, xs = B.x + (S.sem + .5) / 52 * B.l
    S.g.set([xs, B.y + B.h * (.88 - .76 * entre(COURBES[sujet], S.sem)), (etroit ? 9 : 11) * outil, 0], 12 * 4)
    fenetre.current?.setAttribute('transform', `translate(${(xs - B.x).toFixed(1)} 0)`)
    const css = scene.current!.style
    css.setProperty('--p', S.p.toFixed(4)); css.setProperty('--outil', outil.toFixed(3)); css.setProperty('--hq', `${hq.toFixed(1)}px`); css.setProperty('--sx', `${sx.toFixed(1)}px`); css.setProperty('--sy', `${sy.toFixed(1)}px`)
    scene.current!.toggleAttribute('data-ouvert', outil > .5)

    if (!S.fx) return
    // le doigt pousse le liquide, qui revient en oscillant
    const d = S.doigt, cadre = scene.current!.getBoundingClientRect(), x = pointeur.x - cadre.x, y = pointeur.y - cadre.y, g = p < 1 ? 26 : 5
    const ux = borner((x - d.x) * 1.4, -g, g), uy = borner((y - d.y) * 1.4, -g, g); d.x = x; d.y = y
    for (let n = 0; n < 2; n++) { const h = dt / 2; d.vx += ((ux - d.dx) * 190 - d.vx * 9) * h; d.dx += d.vx * h; d.vy += ((uy - d.dy) * 190 - d.vy * 9) * h; d.dy += d.vy * h }
    S.fx.dessiner({
      temps: S.temps, encre: 1 - lisser(.5, .82, p), g: S.g, soleil: [sx, sy, S.g[IDS.indexOf(sujet) * 4 + 2], 0], pousse: [x, y, d.dx, d.dy], fil: [sx, sy, hq, fil],
      plan: [sx, sy, (1.22 - (direct ? 0 : pointeur.ny) * .05) * (1 - vue), (-.13 + (direct ? 0 : pointeur.nx) * .05) * (1 - vue)], ann: [hq * .39, lisser(.42, .8, p), 2 + 15 * lisser(.1, 1, S.arrivee), 0],
      ph: Array.from({ length: ANNEAUX }, (_, k) => k * .37 + S.temps * .012 * (1 - k * .055) + p * (.5 + k * .05)),
    }, Math.min(devicePixelRatio, palier === 'cinema' ? 2 : 1.5))
  })

  // ---- gestes
  const S = sim.current
  const centrer = (id: Id) => { if (id === sujet) return; setSujet(id); setChoisi(null); setVise(null); jouer('goutte') }
  const dansLaScene = (e: PointerEvent) => { const r = scene.current!.getBoundingClientRect(); return [e.clientX - r.x, e.clientY - r.y] }
  const saisir = (id: Id) => (e: PointerEvent<HTMLButtonElement>) => {
    S.etait = choisi === id
    if (id === sujet || e.button || tableau) return
    const c = S.corps![id], [x, y] = dansLaScene(e)
    S.prise = { id, x: c.x, y: c.y, dx: c.x - x, dy: c.y - y, loin: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const tirer = (e: PointerEvent) => {
    const P = S.prise; if (!P) return
    const [px, py] = dansLaScene(e), x = px + P.dx, y = py + P.dy
    if (!P.loin && Math.hypot(x - P.x, y - P.y) < 6) return
    P.loin = true; P.x = x; P.y = y; setChoisi(P.id)
    setVise(Math.hypot(x - G!.cx, y - G!.cy) < G!.Rs + S.corps![P.id].r * .3 ? P.id : null)
  }
  const lacher = (e: PointerEvent) => {
    const P = S.prise; S.prise = null
    if (!P?.loin) return
    S.mort = e.timeStamp
    if (vise === P.id && e.type === 'pointerup') centrer(P.id); else setVise(null)
  }
  // un seul geste pour tous : ce qui est déjà choisi (survolé, ou atteint au clavier) passe au centre, le reste est d'abord choisi
  const cliquer = (id: Id) => (e: MouseEvent) => { if (e.timeStamp - S.mort < 90) return; if (e.detail === 0 || S.etait) centrer(id); else setChoisi(id) }
  const semaineA = (e: PointerEvent) => borner((dansLaScene(e)[0] - G!.bande.x) / G!.bande.l * 52 - .5, 0, 51)
  const glisser = (e: PointerEvent) => { if (!G) return; const w = semaineA(e); if (e.type === 'pointerdown') { setLit(false); S.tire = w } if (S.tire !== null) { S.tire = w; setMois(moisDe(Math.round(w))) } setVu(e.pointerType === 'mouse' && S.tire === null ? Math.round(w) : null) }
  const finir = () => { S.tire = null; S.veille = 0 }
  const jouerLAnnee = () => { if (!lit && S.sem > 50) S.sem = 0; setLit(!lit) }
  const telecharger = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv(lang)], { type: 'text/csv' })); a.download = lang === 'fr' ? 'orbit-exemple.csv' : 'orbit-example.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4) }
  const bas = () => racine.current!.getBoundingClientRect().bottom + scrollY - innerHeight // en pixels : au doigt et en mouvement réduit, `decalage` n'est pas suivi
  const montrer = () => { if (!mini && S.p < .95) defilerVers(bas(), { immediat: true }) }
  useEffect(() => { // « Douze mois, douze réponses » renvoie ici
    if (mini) return
    const f = (e: Event) => { setSujet('ventes'); setChoisi(null); setTableau(false); setMois((e as CustomEvent<number>).detail); defilerVers(bas()); scene.current!.querySelector('input')!.focus({ preventScroll: true }) }
    addEventListener('orbit:mois', f); return () => removeEventListener('orbit:mois', f)
  }, [mini])

  const lu = M.find(m => m.id === vise) ?? le, titre = question(lu, mois, lang), B = G?.bande
  const courbe = (id: Id) => 'M' + COURBES[id].map((z, i) => `${((i + .5) / 52 * B!.l).toFixed(1)} ${(B!.h * (.88 - .76 * z)).toFixed(1)}`).join('L')
  const nomDe = (id: Id) => G?.etroit ? fiches[id].bref[lang] : fiches[id].nom[lang]
  const phrase = Math.abs(actif.r) < SEUIL && actif === premier && !choisi
    ? fr ? `Aucun chiffre ne l’explique vraiment. Le plus proche est ${fiches[actif.id].sujet.fr}, encore dans la zone du hasard.` : `No figure really explains it. The closest is ${fiches[actif.id].sujet.en}, still within the range of chance.`
    : `${constat(actif, lang)} ${lecture(actif, sujet, lang)}`

  return (
    <section ref={racine} id={mini ? undefined : 'outil'} className={`${s.racine} ${mini ? s.mini : ''}`} data-theme="chaux" aria-label={mini ? (fr ? 'ORBIT sur téléphone' : 'ORBIT on a phone') : 'ORBIT'}>
      <div ref={scene} className={s.scene} data-repli={(pret && !vivant) || undefined} data-tableau={tableau || undefined} onPointerMove={() => { S.veille = 0 }}>
        {children}
        {!mini && <div className={s.enseigne}><Enseigne lang={lang} actif={pret && !vivant} /></div>}
        <svg className={s.traits} aria-hidden="true">
          {G && B && <>
            <clipPath id={`${uid}c`}><rect x={2 * G.cx - G.W} width={2 * (G.W - G.cx)} height={G.zone.y + G.zone.h} /></clipPath>
            <g className={s.echelle} clipPath={G.etroit ? `url(#${uid}c)` : undefined}>
              <circle cx={G.cx} cy={G.cy} r={G.R1} /><circle className={s.seuil} cx={G.cx} cy={G.cy} r={rho(SEUIL)} />
              {textes!.map(([t, r], i) => <g key={i}>
                <path id={`${uid}${i}`} d={G.etroit ? `M${polaire(G.cx, G.cy, r + 5, Math.PI * 1.1)}A${r + 5} ${r + 5} 0 0 1 ${polaire(G.cx, G.cy, r + 5, Math.PI * 1.9)}` : `M${polaire(G.cx, G.cy, r + 16, Math.PI * .9)}A${r + 16} ${r + 16} 0 0 0 ${polaire(G.cx, G.cy, r + 16, Math.PI * .1)}`} />
                <text><textPath href={`#${uid}${i}`} startOffset="50%">{t}</textPath></text>
              </g>)}
            </g>
            {actif.id !== sujet && <circle className={s.orbite} clipPath={G.etroit ? `url(#${uid}c)` : undefined} cx={G.cx} cy={G.cy} r={rho(Math.abs(actif.r))} />}
            {IDS.map(id => <path key={id} ref={el => { traces.current[id] = el }} className={s.trainee} data-actif={id === actif.id || undefined} />)}
            <g className={s.temps} transform={`translate(${B.x} ${B.y})`}>
              {MOIS.map(([debut], m) => <path key={m} d={`M${(debut / 52 * B.l).toFixed(1)} 0V${B.h}`} />)}
              <svg width={B.l} height={B.h}><g ref={fenetre}><rect x={-4.5 / 52 * B.l} width={9 / 52 * B.l} height={B.h} /><path className={s.maintenant} d={`M0 0V${B.h}`} /></g></svg>
              <path className={s.courbe} d={courbe(actif.id)} /><path className={`${s.courbe} ${s.courbeSujet}`} d={courbe(sujet)} />
              {vu !== null && <path className={s.viseur} d={`M${((vu + .5) / 52 * B.l).toFixed(1)} 0V${B.h}`} />}
            </g>
          </>}
        </svg>
        <div ref={toile} className={s.toile} aria-hidden="true" />

        <div className={s.outil} onFocus={montrer}>
          <div className={s.texte}>
            <h2 className={s.consigne}>{fr ? 'Tirez un chiffre au centre' : 'Pull a number to the centre'}</h2>
            <p className={s.legende}>{fr ? 'Plus une goutte est proche, plus elle explique. ' : 'The closer a drop, the more it explains. '}{G?.etroit ? (fr ? 'Au‑delà du pointillé, peut-être le hasard. Touchez une goutte pour la nommer.' : 'Beyond the dashes, maybe chance. Tap a drop to name it.') : fr ? 'Plus elle est grosse, plus elle a bougé.' : 'The bigger it is, the more it moved.'}</p>
            <div className={s.lecture} aria-live="polite">
              <p className={s.sujet}><span className="vh">{titre} </span>{constat(le, lang)}</p>
              <p>{phrase}</p>
              <p className={s.r}>{fr ? 'Corrélation' : 'Correlation'} <b>{nombre(actif.r, lang, 2)}</b>. {fr ? 'Elle montre où regarder, elle ne prouve rien.' : 'It shows where to look; it proves nothing.'}</p>
            </div>
            <div className={s.actions}>
              <button className={s.plein} onClick={() => centrer(actif.id)}>{fr ? 'En faire la question' : 'Make it the question'}</button>
              <button className={s.nu} onClick={() => setTableau(!tableau)}>{G?.etroit && sujet !== 'ventes' ? (tableau ? (fr ? 'Orbites' : 'Orbits') : (fr ? 'Tableau' : 'Table')) : tableau ? (fr ? 'Voir en orbite' : 'See the orbits') : (fr ? 'Voir en tableau' : 'See as a table')}</button>
              {sujet !== 'ventes' && <button className={s.nu} onClick={() => centrer('ventes')} aria-label={fr ? 'Revenir aux ventes' : 'Back to sales'}>{G?.etroit ? fiches.ventes.nom[lang] : fr ? 'Revenir aux ventes' : 'Back to sales'}</button>}
            </div>
          </div>

          <div ref={zone} className={s.zone}>
            <div className={s.tableau}>
              <table>
                <caption>{titre}</caption>
                <thead><tr>
                  <th scope="col">{fr ? 'Indicateur' : 'Measure'}</th><th scope="col" className={s.large}>{mois ? majuscule(nomsMois[lang][mois - 1]) : nomsMois[lang][11] + ' 2024'}</th><th scope="col">{majuscule(nomsMois[lang][mois])}</th><th scope="col">{fr ? 'Écart' : 'Change'}</th><th scope="col">{fr ? 'Corrélation' : 'Correlation'}</th>
                </tr></thead>
                <tbody>{M.map(m => <tr key={m.id} data-sujet={m.id === sujet || undefined}>
                  <th scope="row"><i data-puce={m.id} />{m.id === sujet ? nomDe(m.id) : <button onClick={() => centrer(m.id)} title={fr ? 'En faire la question' : 'Make it the question'}>{nomDe(m.id)}</button>}</th>
                  <td className={s.large}>{court(m.id, m.avant, lang)}</td><td>{court(m.id, m.apres, lang)}</td><td>{ecart(m, lang)}</td><td>{m.id === sujet ? (fr ? 'le sujet' : 'the subject') : nombre(m.r, lang, 2)}</td>
                </tr>)}</tbody>
              </table>
              <button className={s.nu} onClick={telecharger}><Icone nom="telecharger" />{fr ? 'Télécharger les 70 semaines (CSV)' : 'Download all 70 weeks (CSV)'}</button>
            </div>
          </div>

          <div className={s.pied}>
            <p className={s.cle}><i data-de="sujet" />{nomDe(sujet)}<i />{nomDe(actif.id)}</p>
            {!reduit && <button className={s.nu} onClick={jouerLAnnee}><svg viewBox="0 0 12 12" width="13" height="13" fill="currentColor" aria-hidden="true"><path d={lit ? 'M1 0h3.500v12H1zM7.500 0H11v12H7.500z' : 'M1 0l11 6-11 6z'} /></svg>{lit ? 'Pause' : fr ? 'Lire l’année' : 'Play the year'}</button>}
            <p className={s.exemple}>{fr ? 'Données d’exemple, boutique fictive. Chaque courbe va de son plus bas à son plus haut de l’année.' : 'Sample data from a made-up shop. Each line runs from its lowest to its highest of the year.'}</p>
            <div ref={bande} className={s.bande}>
              <input type="range" min={0} max={11} value={mois} aria-label={fr ? 'Mois' : 'Month'} aria-valuetext={`${nomsMois[lang][mois]}. ${titre}`}
                onChange={e => { if (S.tire === null) { setLit(false); setMois(+e.target.value) } }} onPointerDown={glisser} onPointerMove={glisser} onPointerUp={finir} onPointerCancel={finir} onPointerLeave={() => setVu(null)} />
              {vu !== null && <p className={s.bulle} data-bord={vu > 40 || undefined} style={{ left: `${(vu + .5) / .52}%` }}>{fr ? 'Semaine du ' : 'Week of '}{lundi(vu, lang)}<br /><b>{court(sujet, annee(sujet)[vu], lang)}</b> {fiches[sujet].nom[lang].toLowerCase()}<br /><b>{court(actif.id, annee(actif.id)[vu], lang)}</b> {fiches[actif.id].nom[lang].toLowerCase()}</p>}
            </div>
            <ol className={s.mois} aria-hidden="true">{MOIS.map(([, n], m) => <li key={m} data-ici={m === mois || undefined} style={{ gridColumn: `span ${n}` }}><span data-court={new Date(2025, m).toLocaleDateString(lang, { month: 'short' })}>{nomsMois[lang][m]}</span></li>)}</ol>
          </div>
        </div>

        <div className={s.corps} role="group" aria-label={fr ? 'Indicateurs. Entrée met un indicateur au centre.' : 'Measures. Enter moves a measure to the centre.'}>
          {IDS.map(id => { const m = M.find(x => x.id === id)!, f = Math.abs(m.r), c = id === sujet; return (
            <button key={id} ref={el => { boutons.current[id] = el }} data-sujet={c || undefined} data-fort={f >= SEUIL || undefined} data-actif={(id === actif.id && !!choisi) || undefined}
              style={{ '--f': f, '--w': borner(m.ampleur / 3) } as CSSProperties} aria-label={c ? titre : `${ecart(m, lang)} ${nomDe(id)}, ${fr ? 'corrélation' : 'correlation'} ${nombre(m.r, lang, 2)}`}
              onPointerEnter={e => { if (e.pointerType === 'mouse' && !S.prise && !c) setChoisi(id) }} onFocus={e => { if (!e.currentTarget.matches(':focus-visible')) return; montrer(); if (!c) setChoisi(id) }}
              onPointerDown={saisir(id)} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher} onClick={cliquer(id)}>
              <i />{c ? <span key="q" className={s.question} style={{ width: G ? G.Rs * 1.7 : 180, fontSize: G ? Math.max(15, G.Rs * (titre.length < 34 ? .235 : titre.length < 52 ? .185 : .155)) : 24 }}>{insecable(titre)}</span> : <span key="e" className={s.etiquette}><b>{ecart(m, lang)}</b> {nomDe(id)}</span>}
            </button>) })}
        </div>
      </div>
    </section>
  )
}
