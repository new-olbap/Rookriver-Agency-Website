'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { usePrefs } from './prefs.ts'

export const borner = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lisser = (a: number, b: number, x: number) => { const t = borner((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const melanger = (a: number, b: number, t: number) => a + (b - a) * t
/** lissage indépendant de la fréquence d'images */
export const suivre = (a: number, b: number, vitesse: number, dt: number) => melanger(a, b, 1 - Math.exp(-vitesse * dt))

/** Une seule boucle d'animation pour toute la page. Un pas rend `false` quand il n'a plus rien à bouger, ou un texte qui dit ce qu'il vient de dessiner : le même deux fois de suite vaut `false`. Après 60 images où tous se taisent, la boucle dort jusqu'au prochain geste. */
type Pas = (t: number, dt: number) => unknown
const ecoute = new Map<Pas, unknown>()
let id = 0, avant = 0, calme = 0
function boucle(t: number) {
  const dt = Math.min(.05, (t - avant) / 1000); avant = t; calme++
  ecoute.forEach((vu, f) => {
    try {
      const r = f(t / 1000, dt)
      if (r !== false && (typeof r !== 'string' || r !== vu)) calme = 0
      if (ecoute.has(f)) ecoute.set(f, r) // un pas peut s'être arrêté lui-même
    } catch (e) { ecoute.delete(f); reportError(e) } // une scène en panne ne fige pas les autres
  })
  id = ecoute.size && calme < 60 ? requestAnimationFrame(boucle) : 0
}
export function reveiller() {
  calme = 0
  if (!id && ecoute.size) { avant = performance.now(); id = requestAnimationFrame(boucle) }
}
if (typeof window !== 'undefined') for (const g of ['pointermove', 'pointerdown', 'pointerup', 'click', 'wheel', 'scroll', 'keydown', 'input', 'change', 'resize']) addEventListener(g, reveiller, { passive: true, capture: true })
export function animer(f: Pas) {
  ecoute.set(f, null); reveiller()
  return () => { ecoute.delete(f) }
}

/** Appelle f à chaque image tant que l'élément est à l'écran et qu'aucun dialogue ne le couvre. */
export function useImage(ref: RefObject<Element | null>, f: Pas, actif = true) {
  const derniere = useRef(f)
  useEffect(() => { derniere.current = f; reveiller() }) // un nouvel état se dessine, même sans geste
  useEffect(() => {
    if (!actif || !ref.current) return
    let stop: (() => void) | null = null
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stop) stop = animer((t, dt) => ref.current && !usePrefs.getState().couvert ? derniere.current(t, dt) : false)
      else if (!e.isIntersecting && stop) { stop(); stop = null }
    }, { rootMargin: '10%' })
    io.observe(ref.current)
    return () => { io.disconnect(); stop?.() }
  }, [ref, actif])
}

/** Un ResizeObserver qui se tait une fois sa page partie : React la retire avant d'arrêter les observateurs, et la mesure lirait alors des éléments absents. */
export const observerTaille = (f: ResizeObserverCallback) => new ResizeObserver((l, o) => { if (l[0].target.isConnected) { f(l, o); reveiller() } })

/** Rappelle f une fois les polices là, si l'élément est encore dans la page. */
export const quandPolices = (e: Element, f: () => void) => { void document.fonts.ready.then(() => { if (e.isConnected) { f(); reveiller() } }) }

/** Avancement du défilement dans un élément, 0 à 1.
 *  'traverse' : du moment où il entre par le bas à celui où il sort par le haut.
 *  'collant' : pendant que son contenu collant est figé à l'écran. */
export function progression(el: Element, mode: 'traverse' | 'collant' = 'traverse') {
  const r = el.getBoundingClientRect(), vh = innerHeight
  return borner(mode === 'collant' ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (r.height + vh))
}
export function useProgression(ref: RefObject<Element | null>, f: (p: number, dt: number) => void, mode: 'traverse' | 'collant' = 'traverse') {
  const dernier = useRef(-1)
  useImage(ref, (_, dt) => {
    const p = progression(ref.current!, mode)
    if (p === dernier.current) return false
    dernier.current = p; f(p, dt)
  })
}

/** Pointeur partagé, en pixels d'écran et normalisé de -1 à 1 (y vers le haut). */
export const pointeur = { x: -9999, y: -9999, nx: 0, ny: 0, vx: 0, vy: 0, actif: false }
if (typeof window !== 'undefined') addEventListener('pointermove', e => {
  pointeur.vx = e.clientX - pointeur.x; pointeur.vy = e.clientY - pointeur.y
  pointeur.x = e.clientX; pointeur.y = e.clientY; pointeur.actif = true
  pointeur.nx = e.clientX / innerWidth * 2 - 1; pointeur.ny = 1 - e.clientY / innerHeight * 2
}, { passive: true })

export const useReduit = () => usePrefs(s => s.reduit)
