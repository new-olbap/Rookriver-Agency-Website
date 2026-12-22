import type { CSSProperties } from 'react'
import s from './Repli.module.css'

/** Image fixe de la scène, rendue par `node scripts/replis.mjs <chemin> <nom>` : premier affichage, machines sans 3D, palier économe.
 *  part, partEtroit : hauteur de l'horizon dans la page (0 à 1), la même que celle donnée à `horizon()`.
 *  sx, sxEtroit : le décentrement du plan de caméra. L'image se recadre alors comme elle, et rien ne bouge quand la 3D prend le relais. */
export const Repli = ({ nom, part = .66, partEtroit = part, sx = 0, sxEtroit = 0 }: { nom: string; part?: number; partEtroit?: number; sx?: number; sxEtroit?: number }) => (
  <div className={s.r} style={{ '--p': `${part * 100}%`, '--pe': `${partEtroit * 100}%`, '--x': `${50 + sx * 50}%`, '--xe': `${50 + sxEtroit * 50}%`, ...Object.fromEntries(['jour', 'aube', 'soir', 'nuit'].flatMap(h => ['', '-e'].map(e => [`--${h}${e}`, `url(/img/tour/${nom}-${h}${e}.webp)`]))) } as CSSProperties} />
)
