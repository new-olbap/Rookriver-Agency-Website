'use client'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type PointerEvent } from 'react'
import { borner, observerTaille, suivre, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import type { PropsExperience } from '../types'
import { creerMoteur, depart, lineaire, viser, type Impact, type Moteur, type Vue } from './moteur'
import { regime, type Liquide } from './physique'
import s from './Scene.module.css'

/** définition au plus, millions de points au plus, étapes et rebonds par rayon */
const BUDGET = { performance: [1, 1.3, 56, 4], equilibre: [2, 1.6, 80, 5], cinema: [2, 3.4, 110, 6] } as const
const NOMS = { eau: ['d’eau', 'Water'], lait: ['de lait', 'Milk'], encre: ['d’encre', 'Ink'], cuivre: ['de cuivre fondu', 'Molten copper'] } as const

export default function Scene({ valeurs, lang, actif, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null)
  const palier = usePrefs(p => p.palier), webgl = usePrefs(p => p.webgl), reduit = useReduit()
  const [panne, setPanne] = useState(false), [essai, setEssai] = useState(0)
  const hauteur = Number(valeurs.hauteur), taille = Number(valeurs.taille), temps = Number(valeurs.temps), liquide = valeurs.liquide as Liquide
  const r = useMemo(() => regime(hauteur, taille, liquide), [hauteur, taille, liquide])
  // l'arrivée : la goutte est déjà au ras de l'eau
  const e = useRef({ impacts: [{ x: 0, z: 0, t: -.004, graine: 3 }] as Impact[], graine: 3, tour: 0, plongee: 0, dt: 0, dp: 0, ech: 1, lent: 0, duree: 0, vu: '', geste: null as null | { x: number; y: number; bouge: boolean } })
  const couleurs = useRef<Vue['couleurs']>(null)

  const vue = useCallback((): Vue => {
    const m = e.current, c = cadre.current!, atelier = c.closest('section')
    if (!couleurs.current) { const css = getComputedStyle(c), l = (n: string) => lineaire(css.getPropertyValue(n).trim()); couleurs.current = { fond: l('--fond'), halo: l('--vert'), accent: l('--accent') } }
    // le panneau de réglages couvre la droite tant qu'il est ouvert
    const panneau = c.clientWidth > 860 && !atelier?.querySelector('[data-ferme]') ? 360 : 0
    const [, , pas, rebonds] = BUDGET[palier]
    return { regime: r, liquide, impacts: m.impacts, tour: valeurs.tour as number + m.tour, plongee: borner(valeurs.plongee as number + m.plongee, 4, 42), panneau, pas, rebonds, couleurs: couleurs.current }
  }, [palier, r, liquide, valeurs.tour, valeurs.plongee])
  const definition = () => {
    const c = cadre.current!, [max, points] = BUDGET[palier], net = palier === 'cinema' ? Math.max(1.5, devicePixelRatio) : devicePixelRatio
    return Math.max(.5, Math.min(net, max, Math.sqrt(points * 1e6 / (c.clientWidth * c.clientHeight))) * e.current.ech)
  }
  const peindre = useCallback((v: Vue) => { if (toile.current?.clientWidth) moteur.current?.dessiner(v, definition()) }, [palier]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!webgl) return
    const c = toile.current!
    try { moteur.current = creerMoteur(c) } catch (x) { console.warn(x) }
    if (!moteur.current) { setPanne(true); return }
    const perdu = (x: Event) => x.preventDefault(), rendu = () => setEssai(n => n + 1)
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu)
    return () => { c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); moteur.current?.detruire(); moteur.current = null }
  }, [webgl, essai])
  useEffect(() => { e.current.ech = 1; e.current.vu = '' }, [palier, essai])

  // changer la chute ou la taille quand il n'y a plus rien à voir remonte le temps jusqu'à la couronne
  const premier = useRef(true)
  useEffect(() => {
    if (premier.current) { premier.current = false; return }
    const d = e.current.impacts.at(-1)
    if (d && (d.t < 0 || d.t > 1.6 * r.tMax)) d.t = .6 * r.tMax
  }, [r])

  // mouvement réduit : une photographie, refaite quand un réglage ou la taille du cadre change
  const figer = useCallback(() => { const m = e.current; m.impacts = [{ ...m.impacts.at(-1)!, t: .74 * r.tMax }]; peindre(vue()) }, [peindre, vue, r])
  useEffect(() => {
    if (!reduit || !actif) return
    const o = observerTaille(figer); o.observe(cadre.current!); return () => o.disconnect()
  }, [reduit, actif, figer, essai])

  const lacher = useCallback((x: number, z: number) => {
    const m = e.current, c = cadre.current!; m.graine++
    if (reduit) { m.impacts = [{ x, z, t: 0, graine: m.graine }]; figer(); return }
    m.impacts = [...m.impacts.slice(-2), { x, z, t: depart(vue(), c.clientWidth, c.clientHeight), graine: m.graine }]
  }, [reduit, figer, vue])

  useImage(cadre, (_, dt) => {
    const m = e.current; if (!moteur.current) return
    const v = temps / 100
    for (const p of m.impacts) { const avant = p.t; p.t += dt * v; if (avant < 0 && p.t >= 0) jouer('goutte', borner(p.x / 6, -1, 1)) }
    m.impacts = m.impacts.filter((p, i) => i === m.impacts.length - 1 || p.t < .55)
    // le jet est retombé : une autre goutte arrive toute seule
    if (m.impacts.at(-1)!.t > r.tRetour + .1) lacher((Math.random() - .5) * .5, (Math.random() - .5) * .5)
    m.tour = suivre(m.tour, m.dt, 9, dt); m.plongee = suivre(m.plongee, m.dp, 9, dt)
    const w = vue(), c = cadre.current!, cle = [w.tour.toFixed(2), w.plongee.toFixed(2), w.panneau, hauteur, taille, liquide, m.ech, m.impacts.map(p => p.t.toFixed(6)).join(), c.clientWidth, c.clientHeight].join('|')
    if (cle === m.vu) return // temps arrêté, rien n'a bougé : la carte graphique se repose
    m.vu = cle; peindre(w)
    // plus de 24 ms par image pendant deux secondes : moins de points, jamais moins de la moitié
    m.duree += dt; m.lent += (dt - m.lent) * .05
    if (m.duree > 2) { if (m.lent > .024 && m.ech > .5) m.ech = Math.max(.5, m.ech * .8); m.duree = 0 }
  }, actif && !reduit && webgl && !panne)

  useImperativeHandle(ref, () => ({
    image: async () => moteur.current && cadre.current?.clientWidth ? moteur.current.image(vue(), definition()) : null,
    action: c => { if (c === 'goutte') lacher((Math.random() - .5) * 1.6, (Math.random() - .5) * 1.2) },
  }))

  const bas = (p: PointerEvent) => { if (!p.isPrimary) return; e.current.geste = { x: p.clientX, y: p.clientY, bouge: false }; if (p.pointerType === 'mouse') toile.current!.setPointerCapture(p.pointerId) }
  const bouge = (p: PointerEvent) => {
    const m = e.current, g = m.geste; if (!g || !p.isPrimary) return
    if (!g.bouge && Math.hypot(p.clientX - g.x, p.clientY - g.y) < 7) return
    g.bouge = true; m.dt -= (p.clientX - g.x) * .35; m.dp = borner(m.dp + (p.pointerType === 'mouse' ? (p.clientY - g.y) * .12 : 0), 4 - Number(valeurs.plongee), 42 - Number(valeurs.plongee)); g.x = p.clientX; g.y = p.clientY
    if (reduit) { m.tour = m.dt; m.plongee = m.dp; figer() }
  }
  const haut = (p: PointerEvent) => {
    const m = e.current, g = m.geste; m.geste = null; if (!g || g.bouge) return
    const b = toile.current!.getBoundingClientRect(), q = viser(vue(), b.width, b.height, p.clientX - b.left, p.clientY - b.top)
    if (q) lacher(q.x, q.z)
  }

  if (!webgl || panne) return <div className={`${s.scene} ${s.repli}`}>
    <img src="/img/labo/couronne/repli.webp" width={1600} height={1000} alt={lang === 'fr' ? 'Couronne d’eau figée au-dessus d’un bassin noir, ses pointes prêtes à lâcher leurs gouttes.' : 'A crown of water frozen above a black basin, its points about to let go of their drops.'} />
    <p>{lang === 'fr' ? 'Cette expérience a besoin de la carte graphique. Voici une image qu’elle a produite.' : 'This experiment needs the graphics card. Here is an image it produced.'}</p>
  </div>
  const n = (x: number) => x.toLocaleString(lang), pointes = r.eclat < .3 ? (lang === 'fr' ? 'lèvre ronde sans pointes' : 'smooth rim, no points') : lang === 'fr' ? `${r.N} pointes` : `${r.N} points`
  return <div ref={cadre} className={s.scene}>
    <canvas ref={toile} role="img" data-curseur={lang === 'fr' ? 'Lâcher' : 'Drop'} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={() => { e.current.geste = null }}
      aria-label={lang === 'fr' ? `Éclaboussure ${NOMS[liquide][0]} dans un studio sombre : une goutte de ${n(taille)} mm tombée de ${n(hauteur)} m dresse une couronne, ${pointes}, haute de ${n(Math.round(r.hMax * 1000))} mm. ${temps && !reduit ? `Le temps passe à ${n(temps)} % du réel.` : 'Le temps est arrêté.'}` : `${NOMS[liquide][1]} splash in a dark studio: a ${n(taille)} mm drop falling from ${n(hauteur)} m raises a crown, ${pointes}, ${n(Math.round(r.hMax * 1000))} mm high. ${temps && !reduit ? `Time runs at ${n(temps)}% of real speed.` : 'Time is stopped.'}`} />
  </div>
}
