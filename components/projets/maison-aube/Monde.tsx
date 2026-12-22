'use client'
import type { CSSProperties, ReactNode } from 'react'
import { moment, useTemps } from './temps'
import s from './monde.module.css'

/** Une seule heure pour toute la page : elle choisit les couleurs, la graisse des lettres et l'inclinaison des ombres. */
export function Monde({ className, children }: { className: string; children: ReactNode }) {
  const h = useTemps(t => t.h)
  return <div className={`${className} ${s.monde}`} data-moment={moment(h)} data-dehors={h < 5.7 || h >= 19.4 ? 'noir' : 'clair'} style={{ '--h': h } as CSSProperties}>{children}</div>
}
