'use client'
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type PointerEvent } from 'react'
import { Icone } from '../../Icone'
import { borner, observerTaille, pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import type { PropsExperience } from '../types'
import { creerMoteur, type Moteur, type Reglages, type Vue } from './moteur'
import { EXEMPLES, type Pierre } from './plan'
import s from './Scene.module.css'

/** définition au plus, millions de points au plus */
const DEFINITION = { performance: [1, 1.2], equilibre: [1.5, 2.6], cinema: [2, 4.6] } as const
const NOMS = { calcaire: ['calcaire', 'limestone'], granit: ['granit', 'granite'], brique: ['brique', 'brick'] } as const

export default function Scene({ valeurs, lang, actif, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null)
  const palier = usePrefs(p => p.palier), webgl = usePrefs(p => p.webgl), reduit = useReduit()
  const [panne, setPanne] = useState(false), [essai, setEssai] = useState(0), [mur, setMur] = useState({ l: 0, n: 0, t: 0 })
  const e = useRef({ tour: 0, but: 0, dx: 0, dy: 0, ech: 1, lent: 0, duree: 0, vu: '', exemple: 0, doigts: new Map<number, number>(), trace: -1, tours: 0 })
  const reg: Reglages = { hauteur: Number(valeurs.hauteur), usure: Number(valeurs.ruine), heure: Number(valeurs.heure), pierre: valeurs.pierre as Pierre, palier, fixe: reduit }, dernier = useRef(reg)

  const vue = useCallback((): Vue => {
    const c = cadre.current!, m = e.current
    return { l: c.clientWidth, h: c.clientHeight, panneau: c.clientWidth > 860 && !c.closest('section')?.querySelector('[data-ferme]') ? 350 : 0, tour: m.tour, dx: m.dx, dy: m.dy }
  }, [])
  const definition = useCallback(() => { const [max, points] = DEFINITION[palier], v = vue(); return Math.max(.5, Math.min(palier === 'cinema' ? Math.max(1.5, devicePixelRatio) : devicePixelRatio, max, Math.sqrt(points * 1e6 / (v.l * v.h))) * e.current.ech) }, [palier, vue])
  const figer = useCallback(() => { const m = moteur.current; if (!m || !cadre.current?.clientWidth) return; m.pas(.016); m.pas(.016); m.dessiner(vue(), definition()) }, [vue, definition])

  useEffect(() => {
    if (!webgl) return
    const c = toile.current!, css = getComputedStyle(c), l = (n: string) => css.getPropertyValue(n).trim()
    try { moteur.current = creerMoteur(c, dernier.current, { fond: l('--fond'), encre: l('--accent') }, (l, n, t) => { setMur({ l: Math.round(l), n, t }); if (t > e.current.tours && n) jouer('pierre'); e.current.tours = t }) } catch (x) { console.warn(x); setPanne(true); return }
    moteur.current.exemple(EXEMPLES[e.current.exemple]); e.current.vu = ''
    const perdu = (x: Event) => x.preventDefault(), rendu = () => setEssai(n => n + 1)
    // maj et molette tournent la maquette ; la molette seule fait défiler la page
    const molette = (x: WheelEvent) => { if (!x.shiftKey) return; x.preventDefault(); x.stopPropagation(); e.current.but += (x.deltaX || x.deltaY) * .0022 }
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu); c.addEventListener('wheel', molette, { passive: false })
    return () => { c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); c.removeEventListener('wheel', molette); moteur.current?.detruire(); moteur.current = null }
  }, [webgl, essai])
  useEffect(() => { dernier.current = reg; e.current.ech = 1; e.current.vu = ''; moteur.current?.regler(reg); if (reduit && actif) figer() }, [reg.hauteur, reg.usure, reg.heure, reg.pierre, palier, reduit, essai]) // eslint-disable-line react-hooks/exhaustive-deps

  // mouvement réduit : une image fixe, refaite quand un réglage, un trait ou la taille change
  useEffect(() => { if (!reduit || !actif) return; const o = observerTaille(figer); o.observe(cadre.current!); return () => o.disconnect() }, [reduit, actif, figer, essai])

  useImage(cadre, (_, dt) => {
    const m = e.current, g = moteur.current; if (!g) return
    m.tour = suivre(m.tour, m.but, 7, dt); if (pointeur.actif && m.trace < 0) { m.dx = suivre(m.dx, borner(pointeur.nx, -1), 2.5, dt); m.dy = suivre(m.dy, borner(pointeur.ny, -1), 2.5, dt) }
    const vit = g.pas(dt), v = vue(), cle = [m.tour.toFixed(4), m.dx.toFixed(3), m.dy.toFixed(3), v.l, v.h, v.panneau, m.ech].join()
    if (!vit && palier === 'performance' && cle === m.vu) return // l'eau se fige, la carte graphique se repose
    m.vu = cle; g.dessiner(v, definition())
    // plus de 24 ms par image pendant deux secondes : moins de points, jamais moins de la moitié
    m.duree += dt; m.lent += (dt - m.lent) * .05
    if (m.duree > 2) { if (m.lent > .024 && m.ech > .5) m.ech = Math.max(.5, m.ech * .82); m.duree = 0 }
  }, actif && !reduit && webgl && !panne)

  const tourner = (a: number) => { e.current.but += a; if (reduit) { e.current.tour = e.current.but; figer() } }
  useImperativeHandle(ref, () => ({
    image: async () => moteur.current && cadre.current?.clientWidth ? moteur.current.image(vue(), definition()) : null,
    action: c => {
      if (c === 'effacer') moteur.current?.raser()
      if (c === 'exemple') moteur.current?.exemple(EXEMPLES[e.current.exemple = (e.current.exemple + 1) % EXEMPLES.length])
      if (reduit) figer()
    },
  }))

  const point = (p: PointerEvent) => { const b = toile.current!.getBoundingClientRect(); return moteur.current?.viser(vue(), p.clientX - b.left, p.clientY - b.top) }
  const bas = (p: PointerEvent) => {
    const m = e.current; m.doigts.set(p.pointerId, p.clientX); toile.current!.setPointerCapture(p.pointerId)
    if (m.doigts.size > 1 || p.button === 2 || p.shiftKey) { if (m.trace >= 0) moteur.current?.annuler(); m.trace = -1; return }
    const q = p.button === 0 && point(p); if (q) { m.trace = p.pointerId; moteur.current!.commencer(q) }
  }
  const bouge = (p: PointerEvent) => {
    const m = e.current, x = m.doigts.get(p.pointerId); if (x === undefined) return
    if (m.trace === p.pointerId) { for (const c of p.nativeEvent.getCoalescedEvents?.() ?? []) { const b = toile.current!.getBoundingClientRect(), q = moteur.current?.viser(vue(), c.clientX - b.left, c.clientY - b.top); if (q) moteur.current!.ajouter(q) } const q = point(p); if (q) moteur.current!.ajouter(q) }
    else if (m.trace < 0) tourner(-(p.clientX - x) * .006 / m.doigts.size)
    m.doigts.set(p.pointerId, p.clientX)
  }
  const haut = (p: PointerEvent) => { const m = e.current; m.doigts.delete(p.pointerId); if (m.trace !== p.pointerId) return; m.trace = -1; moteur.current?.finir(); if (reduit) figer() }

  const fr = lang === 'fr', n = (x: number) => x.toLocaleString(lang)
  if (!webgl || panne) return <div className={`${s.scene} ${s.repli}`}>
    <img src="/img/labo/rempart/repli.webp" width={1600} height={1000} alt={fr ? 'Maquette d’une ville fortifiée au bord d’une rivière, posée sur une carte en relief.' : 'Model of a walled town beside a river, set on a relief map.'} />
    <p>{fr ? 'Cette expérience a besoin de la carte graphique. Voici une image qu’elle a produite.' : 'This experiment needs the graphics card. Here is an image it produced.'}</p>
  </div>
  const matiere = NOMS[reg.pierre][fr ? 0 : 1]
  return <div ref={cadre} className={s.scene}>
    <canvas ref={toile} role="img" data-curseur={fr ? 'Tracer' : 'Draw'} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} onContextMenu={x => x.preventDefault()}
      aria-label={!mur.n ? fr ? 'Maquette d’une vallée vide sur une carte en relief, traversée par une rivière.' : 'Model of an empty valley on a relief map, crossed by a river.'
        : fr ? `Maquette d’un rempart en ${matiere} sur une carte en relief : ${n(mur.l)} mètres de mur, ${n(mur.t)} tours, ${n(mur.n)} pierres, à ${n(reg.heure)} heures.` : `Model of a ${matiere} rampart on a relief map: ${n(mur.l)} metres of wall, ${n(mur.t)} towers, ${n(mur.n)} stones, at ${n(reg.heure)} hours.`} />
    <i className={s.bord} /><i className={s.bord} />
    <div className={s.releve}>
      <dl><div><dt>{fr ? 'de mur' : 'of wall'}</dt><dd>{n(mur.l)} m</dd></div>
      <div><dt>{fr ? 'pierres posées' : 'stones laid'}</dt><dd>{n(mur.n)}</dd></div></dl>
      <button onClick={() => tourner(Math.PI / 4)} aria-label={fr ? 'Tourner la maquette' : 'Turn the model'}><Icone nom="rejouer" /></button>
    </div>
  </div>
}
