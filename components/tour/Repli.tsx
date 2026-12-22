import type { CSSProperties } from 'react'
import s from './Repli.module.css'

/** Image fixe de la scène, rendue par `node scripts/replis.mjs <chemin> <nom>` : premier affichage, machines sans 3D, palier économe.
 *  part, partEtroit : hauteur de l'horizon dans la page (0 à 1), la même que celle donnée à `horizon()`. */
export const Repli = ({ nom, part = .66, partEtroit = part }: { nom: string; part?: number; partEtroit?: number }) => (
  <div className={s.r} style={{ '--p': `${part * 100}%`, '--pe': `${partEtroit * 100}%`, ...Object.fromEntries(['jour', 'aube', 'soir', 'nuit'].flatMap(h => ['', '-e'].map(e => [`--${h}${e}`, `url(/img/tour/${nom}-${h}${e}.webp)`]))) } as CSSProperties} />
)
