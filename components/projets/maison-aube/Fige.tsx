import type { Lang } from '@/lib/i18n'
import { table } from './textes'
import s from './Table.module.css'

/** Douze heures toutes faites : image d'attente, repli sans WebGL, réservation, téléphone et vignette. */
export const HEURES = [6.5, 7.5, 9, 10.5, 12, 13, 14.5, 16, 17.5, 18.75, 19.75, 21.5]
export const proche = (h: number) => HEURES.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a)
export const pose = (h: number, cadre: 'l' | 'h' = 'l') => `/img/projets/maison-aube/${cadre}-${String(proche(h) * 60).padStart(4, '0')}.avif`

/** La table à l'heure la plus proche ; l'image précédente reste dessous le temps du fondu. */
export function Fige({ h, cadre = 'l', lang, priorite }: { h: number; cadre?: 'l' | 'h' | 'auto'; lang: Lang; priorite?: boolean }) {
  const n = proche(h), [w, k] = cadre === 'h' ? [480, 752] : [1200, 750]
  return (
    <picture key={n} className={s.fige}>
      {cadre === 'auto' && <source media="(max-aspect-ratio: 1/1)" srcSet={pose(n, 'h')} width={480} height={752} />}
      <img src={pose(n, cadre === 'h' ? 'h' : 'l')} width={w} height={k} alt={table.scene[lang]} fetchPriority={priorite ? 'high' : undefined} loading={priorite ? undefined : 'lazy'} />
    </picture>
  )
}
