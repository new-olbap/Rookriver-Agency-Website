'use client'
import { useEffect, useRef, type ComponentProps, type PointerEvent, type ReactNode } from 'react'
import type { Route } from '@/content/routes'
import { animer, borner } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Icone, type NomIcone } from './Icone'
import { Lien } from './Lien'
import s from './Bouton.module.css'

type Commun = { genre?: 'plein' | 'ligne' | 'nu'; grand?: boolean; icone?: NomIcone; children: ReactNode; className?: string }
type Props = Commun & ({ vers: Route; slug?: string; suite?: string; onClick?: () => void } | ({ vers?: undefined } & Omit<ComponentProps<'button'>, 'children' | 'className'>))

/** Le bord haut du bouton est une ligne d'eau. Quand on appuie, trois créneaux se dressent puis retombent en vagues : la marque apparaît à chaque clic. */
export function Bouton({ genre = 'plein', grand, icone, children, className = '', ...p }: Props) {
  const bord = useRef<SVGPathElement>(null)
  const eau = useRef<{ onde: Onde; presse: number; x: number; stop: (() => void) | null }>(null)
  useEffect(() => () => eau.current?.stop?.(), [])

  const vivre = (e: PointerEvent, action: 'survol' | 'presse') => {
    if (reduit() || !bord.current) return
    const w = e.currentTarget.clientWidth, k = (eau.current ??= { onde: new Onde(88, .3, .955, .02), presse: 0, x: .5, stop: null })
    const x = borner((e.clientX - e.currentTarget.getBoundingClientRect().left) / w, .12, .88)
    if (action === 'survol') k.onde.toucher(x, 1.1, .07)
    else { k.presse = performance.now() + 240; k.x = x; jouer('pierre') }
    const pas = 7.5 / w, u = (i: number) => i / (k.onde.n - 1) // un merlon fait 7,5 px
    k.stop ??= animer(() => {
      const { h, v, n } = k.onde
      if (performance.now() < k.presse) for (let i = 0; i < n; i++) {
        const c = (u(i) - k.x) / pas
        const but = Math.abs(c) < 2.5 && Math.abs(Math.round(c)) % 2 === 0 ? 10 : Math.abs(c) < 2.5 ? 3.5 : 0
        h[i] += (but - h[i]) * .4; v[i] = 0
      }
      const calme = k.onde.pas() < .015 && performance.now() > k.presse
      let d = 'M0 14'
      for (let i = 0; i < n; i++) d += `L${(u(i) * 100).toFixed(2)} ${(14 - Math.max(0, h[i] * Math.sin(Math.PI * u(i)) ** .3)).toFixed(2)}`
      bord.current?.setAttribute('d', calme ? '' : d + 'L100 14Z')
      if (calme) { k.stop?.(); k.stop = null; h.fill(0); v.fill(0) }
    })
  }
  const commun = {
    className: `${s.b} ${s[genre] ?? ''} ${grand ? s.grand : ''} ${className}`,
    onPointerEnter: (e: PointerEvent) => vivre(e, 'survol'),
    onPointerDown: (e: PointerEvent) => vivre(e, 'presse'),
  }
  const dedans = <>
    <svg className={s.bord} viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path ref={bord} /></svg>
    <span className={s.fond} aria-hidden="true" />
    <span className={s.texte}>{children}</span>
    {icone && <Icone nom={icone} taille="1.25em" />}
  </>
  if (p.vers) { const { vers, slug, suite, onClick } = p; return <Lien vers={vers} slug={slug} suite={suite} onClick={onClick} trait="nu" {...commun}>{dedans}</Lien> }
  const { vers: _, type = 'button', ...reste } = p
  return <button type={type} {...reste} {...commun}>{dedans}</button>
}
