'use client'
import { useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { annee, IDS } from './calcul'
import { court } from './textes'
import s from './Enseigne.module.css'

const ANNEAUX = IDS.slice(1, 11)

/** Le point d'interrogation sur ses anneaux de chiffres, sans WebGL : une image tirée de la page elle-même, et du vrai texte couché en perspective. Se place sur le point, à l'échelle de `--hq`. */
export function Enseigne({ lang, actif, point }: { lang: Lang; actif: boolean; point?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), e = useRef({ x: 0, y: 0, t: 0, elan: 0 }), reduit = useReduit()
  useImage(ref, (_, dt) => {
    const q = e.current, el = ref.current!, r = el.parentElement!.getBoundingClientRect(), dedans = pointeur.actif && pointeur.x > r.left && pointeur.x < r.right && pointeur.y > r.top && pointeur.y < r.bottom
    q.x = suivre(q.x, dedans ? (pointeur.x - r.left) / r.width * 2 - 1 : 0, 5, dt); q.y = suivre(q.y, dedans ? (pointeur.y - r.top) / r.height * 2 - 1 : 0, 5, dt)
    q.elan = suivre(q.elan, dedans ? 5 : 1, 2.5, dt); q.t += dt * q.elan
    el.style.setProperty('--x', q.x.toFixed(3)); el.style.setProperty('--y', q.y.toFixed(3))
    ;[...el.firstElementChild!.firstElementChild!.children].forEach((a, k) => { (a as SVGElement).style.rotate = `${(k * 133 - q.t * 4.3 * (1 - k * .055)).toFixed(2)}deg` })
  }, actif && !reduit)
  return (
    <div ref={ref} className={s.enseigne} aria-hidden="true">
      <div className={s.sol}><div className={s.plan}>
        {ANNEAUX.map((id, k) => (
          <svg key={id} viewBox="-50 -50 100 100" style={{ '--k': k, rotate: `${k * 133}deg` } as React.CSSProperties}>
            <path id={`orbit-${id}`} d="M-43 0A43 43 0 0 0 43 0A43 43 0 0 0 -43 0" fill="none" />
            <text><textPath href={`#orbit-${id}`} textLength="266">{annee(id).map(v => court(id, v, lang)).reduce((t, v) => t.length + v.length < 106 ? `${t}\u2002${v}` : t)}</textPath></text>
          </svg>))}
      </div></div>
      <img src="/img/projets/orbit/question.webp" alt="" width={720} height={792} draggable={false} />
      {point && <i />}
    </div>
  )
}
