'use client'
import { useEffect, useRef, useState } from 'react'
import { useIci } from '@/lib/contexte'
import { deux } from '@/lib/i18n'
import { Bouton } from './Bouton'
import { defilerVers, figer } from './Vie'
import s from './Demontage.module.css'

export const demonter = () => dispatchEvent(new Event('rr-demonter'))

/** Éclate la page en couches, comme une maquette qu'on soulève étage par étage. Ce que montre l'étiquette est mesuré, pas écrit à la main. */
export function Demontage() {
  const { lang, route, slug } = useIci()
  const [actif, setActif] = useState(false), avant = useRef<HTMLElement>(null)
  useEffect(() => { const f = () => { avant.current = document.activeElement as HTMLElement; setActif(a => !a) }; addEventListener('rr-demonter', f); return () => removeEventListener('rr-demonter', f) }, [])
  useEffect(() => setActif(false), [route, slug, lang]) // le bouton « précédent » du navigateur change de page sans la remonter
  useEffect(() => {
    if (!actif) return
    const main = document.querySelector('main')!, y = scrollY, ici = location.pathname
    const S = [...main.querySelectorAll<HTMLElement>(':scope > section, :scope > * > section')].slice(0, 9)
    if (!S.length) return setActif(false)
    const page = [...document.querySelectorAll<HTMLElement>('body > :is(.evitement, header, main, footer)')]
    defilerVers(0, { immediat: true }); figer(true); page.forEach(e => { e.inert = true })
    const boite = document.createElement('div'); boite.className = s.scene
    const pile = document.createElement('div'); pile.className = s.pile; boite.append(pile)
    const larg = innerWidth, ech = Math.min(.34, 420 / larg)
    S.forEach((el, i) => {
      const c = document.createElement('div'); c.className = s.couche; c.style.cssText = `--i:${i};--n:${S.length};width:${larg}px;height:${Math.min(el.offsetHeight, innerHeight * 1.1)}px`
      const copie = el.cloneNode(true) as HTMLElement; copie.inert = true; copie.querySelectorAll('canvas').forEach((k, j) => { const src = el.querySelectorAll('canvas')[j]; try { const im = new Image(); im.src = src.toDataURL(); im.style.cssText = `width:${src.clientWidth}px;height:${src.clientHeight}px`; k.replaceWith(im) } catch { k.remove() } })
      const fr = lang === 'fr', toiles = el.querySelectorAll('canvas').length, e = document.createElement('p'); e.className = s.etiquette
      e.textContent = `${el.getAttribute('aria-label') || el.querySelector('h1,h2,h3')?.querySelector('.vh')?.textContent || el.querySelector('h1,h2,h3')?.textContent || '…'}${deux(lang)}${el.querySelectorAll('*').length} ${fr ? 'éléments' : 'elements'}, ${toiles} ${fr ? (toiles > 1 ? 'scènes' : 'scène') : toiles === 1 ? 'scene' : 'scenes'}`
      c.append(copie); pile.append(c); c.append(e)
    })
    pile.style.setProperty('--ech', String(ech))
    document.body.append(boite)
    let rx = 56, rz = -34, ox = 0, oy = 0, tenu = false
    const poser = () => { pile.style.setProperty('--rx', rx + 'deg'); pile.style.setProperty('--rz', rz + 'deg') }
    poser()
    const d = (e: PointerEvent) => { tenu = true; ox = e.clientX; oy = e.clientY }, m = (e: PointerEvent) => { if (!tenu) return; rz += (e.clientX - ox) * .25; rx = Math.max(10, Math.min(84, rx - (e.clientY - oy) * .2)); ox = e.clientX; oy = e.clientY; poser() }, u = () => { tenu = false }
    boite.addEventListener('pointerdown', d); addEventListener('pointermove', m); addEventListener('pointerup', u)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setActif(false); if (e.key === 'ArrowLeft') { rz -= 8; poser() } if (e.key === 'ArrowRight') { rz += 8; poser() } }
    addEventListener('keydown', k)
    return () => { boite.remove(); removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('keydown', k); page.forEach(e => { e.inert = false }); figer(false); if (location.pathname === ici) { defilerVers(y, { immediat: true }); avant.current?.focus({ preventScroll: true }) } }
  }, [actif, lang])
  if (!actif) return null
  return <div className={s.barre} data-theme="nuit"><p>{lang === 'fr' ? 'Faites tourner la page.' : 'Turn the page around.'}<span> {lang === 'fr' ? 'Échap pour la remonter.' : 'Press Escape to put it back together.'}</span></p><Bouton onClick={() => setActif(false)} autoFocus>{lang === 'fr' ? 'Remonter la page' : 'Put it back together'}</Bouton></div>
}
