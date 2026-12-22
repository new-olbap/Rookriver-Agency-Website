import type { CSSProperties } from 'react'
import s from './monde.module.css'

/** Un titre au pochoir : chaque lettre est fendue par un rayon, comme si une lampe se tenait au-dessus de la ligne. --lum (en radians) déplace la lampe. */
export function Fendu({ children, className = '', decor }: { children: string; className?: string; /** simple démonstration, muette pour les lecteurs d'écran */ decor?: boolean }) {
  const H = decor ? 'p' : 'h2', n = children.length - 1
  let k = 0
  return (
    <H className={`${s.fendu} ${className}`}>
      {!decor && <span className="vh">{children}</span>}
      <span aria-hidden="true">{children.split(' ').map((mot, m) => [m ? ' ' : '', <span key={m}>{[...mot].map((c, j) => <i key={j} style={{ '--a': `${Math.atan2(1, (k++ / n - .5) * 2.6).toFixed(3)}rad` } as CSSProperties}>{c}</i>)}</span>])}</span>
    </H>
  )
}
