'use client'
import { useEffect, useState } from 'react'
import { useIci } from '@/lib/contexte'
import { Bouton } from './Bouton'
import { defilerVers, figer } from './Vie'
import s from './Demontage.module.css'

export const demonter = () => dispatchEvent(new Event('rr-demonter'))

/** Éclate la page en couches, comme une maquette qu'on soulève étage par étage. Ce que montre l'étiquette est mesuré, pas écrit à la main. */
export function Demontage() {
  const { lang } = useIci()
  const [actif, setActif] = useState(false)
  useEffect(() => { const f = () => setActif(a => !a); addEventListener('rr-demonter', f); return () => removeEventListener('rr-demonter', f) }, [])
  useEffect(() => {
    if (!actif) return
    const main = document.querySelector('main')!, y = scrollY
    const S = [...main.querySelectorAll<HTMLElement>(':scope > section, :scope > * > section')].slice(0, 9)
    if (!S.length) return setActif(false)
    defilerVers(0, { immediat: true }); figer(true)
    const boite = document.createElement('div'); boite.className = s.scene
    const pile = document.createElement('div'); pile.className = s.pile; boite.append(pile)
    const larg = innerWidth, ech = Math.min(.34, 420 / larg)
    S.forEach((el, i) => {
      const c = document.createElement('div'); c.className = s.couche; c.style.cssText = `--i:${i};--n:${S.length};width:${larg}px;height:${Math.min(el.offsetHeight, innerHeight * 1.1)}px`
      const copie = el.cloneNode(true) as HTMLElement; copie.inert = true; copie.querySelectorAll('canvas').forEach((k, j) => { const src = el.querySelectorAll('canvas')[j]; try { const im = new Image(); im.src = src.toDataURL(); im.style.cssText = `width:${src.clientWidth}px;height:${src.clientHeight}px`; k.replaceWith(im) } catch { k.remove() } })
      const e = document.createElement('p'); e.className = s.etiquette
      e.textContent = `${el.getAttribute('aria-label') || el.querySelector('h1,h2,h3')?.querySelector('.vh')?.textContent || el.querySelector('h1,h2,h3')?.textContent || '…'} : ${el.querySelectorAll('*').length} ${lang === 'fr' ? 'éléments' : 'elements'}, ${el.querySelectorAll('canvas').length} ${lang === 'fr' ? 'scène(s)' : 'scene(s)'}`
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
    return () => { boite.remove(); removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('keydown', k); figer(false); defilerVers(y, { immediat: true }) }
  }, [actif, lang])
  if (!actif) return null
  return <div className={s.barre} data-theme="nuit"><p>{lang === 'fr' ? 'Faites tourner la page. Échap pour la remonter.' : 'Turn the page around. Press Escape to put it back together.'}</p><Bouton onClick={() => setActif(false)} autoFocus>{lang === 'fr' ? 'Remonter la page' : 'Put it back together'}</Bouton></div>
}
