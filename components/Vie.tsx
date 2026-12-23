'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { flushSync } from 'react-dom'
import Lenis from 'lenis'
import { animer, reveiller } from '@/lib/mouvement'
import { ArriveePage } from '@/lib/navigation'
import { chronometrer, heureLocale, usePrefs, type Palier } from '@/lib/prefs'
import { reglerSon } from '@/lib/son'

let lenis: Lenis | null = null
/** Bloque ou libère le défilement derrière un dialogue. Le geste « retour » d'Android ferme sans toucher la page : la boucle se réveille d'ici. */
export const figer = (oui: boolean) => {
  const { style, clientWidth } = document.documentElement
  if (oui && !style.overflow) style.setProperty('--barre', `${Math.max(0, innerWidth - clientWidth)}px`) // la place de la barre de défilement reste prise : sinon toute la page s'élargit derrière le dialogue
  if (!oui) style.removeProperty('--barre')
  style.overflow = oui ? 'hidden' : ''
  if (oui) lenis?.stop(); else lenis?.start()
  usePrefs.getState().regler({ couvert: oui }); reveiller()
}
export const defilerVers = (cible: string | number | HTMLElement, o: { immediat?: boolean; decalage?: number } = {}) => {
  reveiller()
  if (o.immediat) lenis?.resize() // la page vient peut-être de grandir
  if (lenis) return lenis.scrollTo(cible, { immediate: o.immediat, force: o.immediat, offset: o.decalage }) // force : même arrêté derrière un dialogue
  const el = typeof cible === 'string' ? document.querySelector(cible) : cible
  if (el === null) return
  const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop)
  scrollTo({ top: y + (o.decalage ?? 0), behavior: o.immediat || usePrefs.getState().reduit ? 'auto' : 'smooth' })
}

/** Le texte qu'on lit : le plus proche du milieu de l'écran, parmi ceux qui se voient. Un dialogue ouvert par-dessus n'y change rien. */
const lu = () => {
  let e: Element | null = null, pres = Infinity
  for (const x of document.querySelectorAll('#contenu :is(h1, h2, h3, p, li, label, button)')) {
    const r = x.getBoundingClientRect(), d = Math.abs(r.top + r.bottom - innerHeight)
    if (d < pres && r.height && r.right > 0 && r.left < innerWidth && (x.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)) { e = x; pres = d }
  }
  return e
}

/** Change quelque chose sans que la page bouge sous les yeux : `repere`, ou le texte qu'on lit, garde sa place même si la page change de hauteur. */
export function surPlace(f: () => void, repere = lu()) {
  const places: [Element, number][] = [], ici = location.pathname
  for (let e = repere; e; e = e.parentElement) places.push([e, e.getBoundingClientRect().top])
  const caler = () => {
    if (location.pathname !== ici) return // un lien touché entre-temps : la nouvelle page s'ouvre en haut
    // le repère lui-même a pu partir avec la 3D : son plus proche parent encore là
    const reste = places.find(([e]) => e.isConnected), d = reste ? reste[0].getBoundingClientRect().top - reste[1] : 0
    if (Math.abs(d) > 1) defilerVers(scrollY + d, { immediat: true })
  }
  flushSync(f); caler() // avant la prochaine image : sinon une autre partie de la page passe comme un éclair
  requestAnimationFrame(() => requestAnimationFrame(caler)) // puis ce que les effets ont encore changé
}

/** Tout ce qui vit au niveau du document : préférences, défilement, lumière du moment, parallaxe de secours. */
export function Vie() {
  const chemin = usePathname()
  const { mouvement, heure, reduit, son } = usePrefs()
  const avant = useRef(''), retour = useRef(false)

  useEffect(() => {
    const p = usePrefs.getState(), u = new URLSearchParams(location.search).get('qualite')
    p.regler({ qualite: (u ?? p.qualite) as Palier, visites: p.visites + 1, pret: true })
    requestAnimationFrame(t => chronometrer(t))
  }, [])
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => usePrefs.getState().regler({ reduit: mouvement === 'reduit' || (mouvement !== 'complet' && mq.matches) })
    f(); mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [mouvement])
  useEffect(() => {
    // lu dans le magasin : au montage, l'effet du dessus vient de le mettre à jour, pas encore la variable du rendu
    const d = document.documentElement
    d.toggleAttribute('data-reduit', usePrefs.getState().reduit); d.dataset.heure = heure === 'auto' ? heureLocale() : heure
  }, [reduit, heure])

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
    const stop = animer(t => {
      if (!lenis) return false
      if (lenis.isScrolling !== 'smooth') lenis.time = t * 1000 - 16 // la boucle a pu dormir : le prochain départ ne saute pas à l'arrivée
      lenis.raf(t * 1000)
      return lenis.isScrolling === 'smooth'
    })
    return () => { stop(); lenis?.destroy(); lenis = null }
  }, [reduit])
  // nouvelle page : on part du haut, et le clavier repart du contenu. Au retour arrière, le navigateur rend la position lui-même.
  useEffect(() => {
    const ici = location.pathname, contenu = document.getElementById('contenu')
    if (avant.current && avant.current !== ici) {
      if (!retour.current && !location.hash) lenis?.scrollTo(0, { immediate: true, force: true })
      if (!contenu?.contains(document.activeElement)) contenu?.focus({ preventScroll: true })
    }
    avant.current = ici; retour.current = false
    const f = () => { retour.current = location.pathname !== ici }
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [chemin])

  // parallaxe : le CSS s'en charge, sauf pour les navigateurs sans animation-timeline
  useEffect(() => {
    if (reduit || CSS.supports('animation-timeline: view()')) return
    const E = [...document.querySelectorAll<HTMLElement>('.par')].map(el => ({ el, boite: el.parentElement!, p: parseFloat(getComputedStyle(el).getPropertyValue('--p')) || .2 }))
    return animer(() => { for (const { el, boite, p } of E) { const r = boite.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) el.style.translate = `0 ${(p * 100 * ((r.top + r.height / 2) / innerHeight - .5)).toFixed(2)}vh` } return false }) // le défilement réveille la boucle
  }, [chemin, reduit])

  return <ArriveePage />
}
