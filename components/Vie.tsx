'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { animer } from '@/lib/mouvement'
import { ArriveePage } from '@/lib/navigation'
import { detecter, heureLocale, usePrefs } from '@/lib/prefs'
import { reglerSon } from '@/lib/son'

let lenis: Lenis | null = null
/** Bloque ou libère le défilement derrière un dialogue. */
export const figer = (oui: boolean) => { if (lenis) oui ? lenis.stop() : lenis.start(); else document.documentElement.style.overflow = oui ? 'hidden' : '' }
export const defilerVers = (cible: string | number | HTMLElement, o: { immediat?: boolean; decalage?: number } = {}) => {
  if (lenis) return lenis.scrollTo(cible, { immediate: o.immediat, offset: o.decalage })
  const el = typeof cible === 'string' ? document.querySelector(cible) : cible
  typeof el === 'number' ? scrollTo(0, el) : (el as HTMLElement | null)?.scrollIntoView()
}

/** Tout ce qui vit au niveau du document : préférences, défilement, lumière du moment, parallaxe de secours. */
export function Vie() {
  const chemin = usePathname()
  const { mouvement, heure, reduit, palier, son, creatif } = usePrefs()

  useEffect(() => {
    const p = usePrefs.getState(), u = new URLSearchParams(location.search).get('qualite')
    p.regler({ ...detecter(), ...(u && { qualite: u as never }), visites: p.visites + 1, pret: true })
  }, [])
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => usePrefs.getState().regler({ reduit: mouvement === 'reduit' || (mouvement === 'auto' && mq.matches) })
    f(); mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [mouvement])
  useEffect(() => {
    // lu dans le magasin : au montage, les deux effets du dessus viennent de le mettre à jour, pas encore les variables du rendu
    const d = document.documentElement, { reduit, palier } = usePrefs.getState()
    d.toggleAttribute('data-reduit', reduit); d.dataset.palier = palier; d.dataset.heure = heure === 'auto' ? heureLocale() : heure; d.toggleAttribute('data-creatif', creatif)
  }, [reduit, palier, heure, creatif])

  // le son ne démarre qu'après un geste, comme les navigateurs l'exigent
  useEffect(() => {
    if (!son) return reglerSon(false)
    if (navigator.userActivation?.hasBeenActive) return reglerSon(true)
    const f = () => reglerSon(true)
    addEventListener('pointerdown', f, { once: true }); addEventListener('keydown', f, { once: true })
    return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) }
  }, [son])

  useEffect(() => {
    if (reduit || matchMedia('(pointer: coarse)').matches) return // au doigt, le défilement natif reste le meilleur
    lenis = new Lenis({ lerp: .115, wheelMultiplier: 1, anchors: { offset: -80 } })
    const stop = animer(t => lenis?.raf(t * 1000))
    return () => { stop(); lenis?.destroy(); lenis = null }
  }, [reduit])
  useEffect(() => { if (!location.hash) lenis?.scrollTo(0, { immediate: true, force: true }) }, [chemin])

  // parallaxe : le CSS s'en charge, sauf pour les navigateurs sans animation-timeline
  useEffect(() => {
    if (reduit || CSS.supports('animation-timeline: view()')) return
    const E = [...document.querySelectorAll<HTMLElement>('.par')].map(el => ({ el, p: parseFloat(getComputedStyle(el).getPropertyValue('--p')) || .2 }))
    return animer(() => { for (const { el, p } of E) { const r = el.parentElement!.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) el.style.translate = `0 ${(p * 100 * ((r.top + r.height / 2) / innerHeight - .5)).toFixed(2)}vh` } })
  }, [chemin, reduit])

  return <ArriveePage />
}
