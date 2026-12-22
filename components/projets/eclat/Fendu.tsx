import type { CSSProperties } from 'react'
import s from './monde.module.css'

/** Un titre au pochoir : chaque lettre est fendue par un rayon, comme si une lampe se tenait au-dessus de la ligne. --lum (en radians) déplace la lampe. */
export function Fendu({ niveau = 2, children, className = '', decor, ...p }: { niveau?: 2 | 3; children: string; className?: string; id?: string; /** simple démonstration, muette pour les lecteurs d'écran */ decor?: boolean }) {
  const H = (decor ? 'p' : `h${niveau}`) as 'h2', n = children.length - 1
  let k = 0
  return (
    <H className={`${s.fendu} ${className}`} {...p}>
      {!decor && <span className="vh">{children}</span>}
      <span aria-hidden="true">{children.split(' ').map((mot, m) => [m ? ' ' : '', <span key={m}>{[...mot].map((c, j) => <i key={j} style={{ '--a': `${Math.atan2(1, (k++ / n - .5) * 2.6).toFixed(3)}rad` } as CSSProperties}>{c}</i>)}</span>])}</span>
    </H>
  )
}
