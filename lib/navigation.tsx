'use client'
import { useCallback, useLayoutEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { reduit } from './prefs'

let liberer: (() => void) | null = null
export type Passage = 'eau' | 'projet'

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
function monter(nom = 'root') {
  const N = 14, racine = document.documentElement
  const images = (retard: number, dessous: boolean) => Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, u = Math.min(1, Math.max(0, (t - retard) / (1 - .16)))
    const y = 112 - 126 * (1 - Math.pow(1 - u, 2.6))
    return surface(y, 7 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + .5, t * 5 + retard * 9, dessous)
  })
  const o = { duration: 1050, easing: 'linear', fill: 'both' as const }
  racine.animate({ clipPath: images(0, false), transform: ['translateY(0)', 'translateY(-9%)'] }, { ...o, pseudoElement: `::view-transition-old(${nom})` })
  racine.animate({ clipPath: images(.16, true) }, { ...o, pseudoElement: `::view-transition-new(${nom})` })
  racine.animate({ transform: ['translateY(16%) scale(1.03)', 'none'] }, { duration: 1250, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', pseudoElement: `::view-transition-new(${nom})`, composite: 'add' })
}

export function useAller() {
  const router = useRouter()
  return useCallback((url: string, passage: Passage = 'eau') => {
    if (reduit() || !document.startViewTransition || document.visibilityState !== 'visible') return router.push(url)
    document.documentElement.dataset.passage = passage
    const vt = document.startViewTransition(() => new Promise<void>(ok => {
      liberer = ok
      router.push(url)
      setTimeout(ok, 3000) // réseau lent : on n'immobilise jamais l'écran plus longtemps
    }))
    if (passage === 'eau') vt.ready.then(() => monter()).catch(() => {})
    vt.finished.finally(() => { delete document.documentElement.dataset.passage })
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
  const vt = document.startViewTransition(changer)
  vt.ready.then(() => monter('cadre')).catch(() => {})
  vt.finished.finally(() => { cadre.style.viewTransitionName = ''; delete document.documentElement.dataset.passage })
}

/** Monté une fois dans la mise en page : débloque la transition dès que la nouvelle page est en place. */
export function ArriveePage() {
  const p = usePathname()
  useLayoutEffect(() => { liberer?.(); liberer = null }, [p])
  return null
}
