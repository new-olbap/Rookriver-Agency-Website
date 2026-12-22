'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { animer, pointeur, suivre } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './Curseur.module.css'

/** Une goutte suit le pointeur. Elle porte un mot quand il y a un geste à faire (data-curseur="Glisser"), s'ouvre en onde sur un lien, se dresse sur un champ. Le curseur du système reste visible. */
export function Curseur() {
  const ref = useRef<HTMLDivElement>(null), mot = useRef<HTMLSpanElement>(null)
  const reduit = usePrefs(p => p.reduit), chemin = usePathname()
  useEffect(() => {
    if (reduit || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ref.current!
    let x = -99, y = -99, vx = 0, vy = 0, presse = 0, long = 0
    const survol = (e: Event) => {
      const c = e.target as Element, m = c.closest?.<HTMLElement>('[data-curseur]')?.dataset.curseur
      if (m) { mot.current!.textContent = m; long = mot.current!.offsetWidth }
      el.dataset.sur = m ? 'mot' : c.closest?.('textarea, input:is([type=text], [type=email], [type=tel], [type=search], :not([type]))') ? 'champ' : c.closest?.('a, button, select, summary, label, input') ? 'lien' : ''
    }
    const bas = () => { presse = 1 }, haut = () => { presse = 0 }
    addEventListener('pointerover', survol, { passive: true }); addEventListener('pointerdown', bas); addEventListener('pointerup', haut)
    const stop = animer((_, dt) => {
      if (!pointeur.actif) return false
      if (x < -90) { x = pointeur.x; y = pointeur.y }
      const nx = suivre(x, pointeur.x, 16, dt), ny = suivre(y, pointeur.y, 16, dt)
      vx = suivre(vx, (nx - x) / Math.max(dt, .001), 12, dt); vy = suivre(vy, (ny - y) / Math.max(dt, .001), 12, dt); x = nx; y = ny
      const v = Math.min(.9, Math.hypot(vx, vy) / 1900), a = Math.atan2(vy, vx)
      el.style.transform = `translate(${x}px,${y}px)`
      el.style.setProperty('--etire', `rotate(${a}rad) scale(${(1 + v) * (1 - presse * .3)},${(1 - v * .55) * (1 - presse * .3)})`)
      el.style.opacity = '1'
      el.toggleAttribute('data-gauche', x + long + 36 > innerWidth) // contre le bord droit, le mot passe de l'autre côté
      return Math.abs(x - pointeur.x) + Math.abs(y - pointeur.y) + Math.hypot(vx, vy) / 60 > .1
    })
    return () => { stop(); el.style.opacity = ''; removeEventListener('pointerover', survol); removeEventListener('pointerdown', bas); removeEventListener('pointerup', haut) }
  }, [reduit])
  useEffect(() => { ref.current?.removeAttribute('data-sur') }, [chemin])
  return <div ref={ref} className={s.curseur} aria-hidden="true"><i /><span ref={mot} /></div>
}
