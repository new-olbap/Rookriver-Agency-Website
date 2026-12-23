'use client'
import { useCallback, useEffect, useLayoutEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { reduit } from './prefs'
import { BASE } from './statique'

let liberer: (() => void) | null = null, enCours: ViewTransition | null = null, patience: ReturnType<typeof setTimeout> | undefined, passages = 0
export type Passage = 'eau' | 'projet'
/** Cette adresse est-elle celle de la page affichée ? */
export const dejaLa = (url: string) => BASE + url.split(/[?#]/)[0] === location.pathname

/** Contour d'une surface d'eau à la hauteur y (en %), partie gardée au-dessus ou en dessous. */
function surface(y: number, amp: number, phase: number, dessous: boolean) {
  const pts: string[] = []
  for (let i = 0; i <= 24; i++) {
    const x = i / 24
    const o = Math.sin(x * 7 + phase) * .62 + Math.sin(x * 15.7 - phase * 1.7) * .26 + Math.sin(x * 29 + phase * 2.3) * .12
    pts.push(`${(x * 100).toFixed(2)}% ${(y + o * amp).toFixed(2)}%`)
  }
  return `polygon(${pts.join(',')}, 100% ${dessous ? 130 : -30}%, 0% ${dessous ? 130 : -30}%)`
}

/** L'eau monte : elle emporte l'ancienne image, un filet d'eau passe, la nouvelle apparaît dessous. `nom` : la page entière, ou un cadre dans la page. */
function monter(nom = 'root', duree = 1050) {
  const N = 14, racine = document.documentElement
  const images = (retard: number, dessous: boolean) => Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, u = Math.min(1, Math.max(0, (t - retard) / (1 - .16)))
    const y = 112 - 126 * (1 - Math.pow(1 - u, 2.6))
    return surface(y, 7 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + .5, t * 5 + retard * 9, dessous)
  })
  const o = { duration: duree, easing: 'linear', fill: 'both' as const }
  racine.animate({ clipPath: images(0, false), transform: ['translateY(0)', 'translateY(-9%)'] }, { ...o, pseudoElement: `::view-transition-old(${nom})` })
  racine.animate({ clipPath: images(.16, true) }, { ...o, pseudoElement: `::view-transition-new(${nom})` })
  racine.animate({ transform: ['translateY(16%) scale(1.03)', 'none'] }, { duration: duree * 1.19, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', pseudoElement: `::view-transition-new(${nom})`, composite: 'add' })
}

export function useAller() {
  const router = useRouter()
  return useCallback((url: string, passage: Passage = 'eau') => {
    const racine = document.documentElement
    if (dejaLa(url)) return router.push(url) // déjà sur la page : rien à attendre
    clearTimeout(patience)
    // réseau lent : l'écran n'est jamais figé plus d'une seconde, puis un filet d'eau dit que la page arrive
    patience = setTimeout(() => { racine.dataset.attente = ''; liberer?.(); enCours?.skipTransition() }, 1000)
    if (reduit() || !document.startViewTransition || document.visibilityState !== 'visible') return router.push(url)
    const onde = ++passages < 3 ? 1050 : 620 // déjà vue deux fois, la vague se fait plus courte
    racine.dataset.passage = passage; racine.style.setProperty('--onde', onde + 'ms')
    const vt = enCours = document.startViewTransition(() => new Promise<void>(ok => { liberer = ok; router.push(url) }))
    vt.ready.then(() => { if (passage === 'eau') monter('root', onde) }).catch(() => {})
    vt.finished.finally(() => { if (enCours !== vt) return; enCours = null; delete racine.dataset.passage }) // une autre a pu prendre sa place
  }, [router])
}

/** L'élément qui se transforme en titre du projet suivant. Un seul à la fois : deux éléments du même nom annulent la transition. */
export function nommer(el: HTMLElement) {
  document.querySelectorAll<HTMLElement>('[style*="view-transition-name"]').forEach(e => { e.style.viewTransitionName = '' })
  el.style.viewTransitionName = 'projet'
}

/** Remplace le contenu d'un cadre, l'eau monte et emporte l'ancien. `changer` doit mettre la page à jour tout de suite (flushSync). */
export function inonder(cadre: HTMLElement, changer: () => void) {
  if (reduit() || !document.startViewTransition || document.visibilityState !== 'visible') return changer()
  cadre.style.viewTransitionName = 'cadre'; document.documentElement.dataset.passage = 'cadre'
  const vt = enCours = document.startViewTransition(changer)
  vt.ready.then(() => monter('cadre')).catch(() => {})
  vt.finished.finally(() => {
    if (enCours === vt) { enCours = null; delete document.documentElement.dataset.passage }
    if (document.documentElement.dataset.passage !== 'cadre') cadre.style.viewTransitionName = '' // un second geste a pu repartir dans le même cadre
  })
}

const arriver = () => { clearTimeout(patience); delete document.documentElement.dataset.attente; liberer?.(); liberer = null }

/** Monté une fois dans la mise en page : débloque la transition dès que la nouvelle page est en place. */
export function ArriveePage() {
  const p = usePathname()
  useLayoutEffect(arriver, [p])
  // le bouton Retour peut rendre une page telle qu'on l'a quittée, attente comprise
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (e.persisted) arriver() }; addEventListener('pageshow', f); return () => removeEventListener('pageshow', f) }, [])
  return null
}
