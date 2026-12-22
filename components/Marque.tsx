import { LIT, RIVIERE, TOUR } from '@/content/marque'
import s from './Marque.module.css'

/** Monogramme : la tour monte en droites, la rivière coule de sa couronne et s'élargit. `anime` : il se construit à l'arrivée, et la rivière recoule au survol du lien. */
export function Monogramme({ anime, className = '' }: { anime?: boolean; className?: string }) {
  return (
    <svg viewBox="4 6 96 88" className={`${s.mono} ${anime ? s.anime : ''} ${className}`} aria-hidden="true">
      <path className={s.tour} d={TOUR} />
      {anime && <mask id="lit" maskUnits="userSpaceOnUse" x="40" y="0" width="70" height="100"><path className={s.lit} d={LIT} pathLength={1} /></mask>}
      <path className={s.riviere} d={RIVIERE} mask={anime ? 'url(#lit)' : undefined} />
    </svg>
  )
}

/** Nom complet : « Rook » est taillé, « River » est usé par l'eau. Le même caractère, aux deux bouts de son axe. */
export function Nom({ className = '' }: { className?: string }) {
  return (
    <span className={`${s.nom} ${className}`} role="img" aria-label="Rook & River">
      <span aria-hidden="true" style={{ fontVariationSettings: "'EROS' 0" }}>Rook</span>
      <span aria-hidden="true" className={s.et}>&amp;</span>
      <span aria-hidden="true" style={{ fontVariationSettings: "'EROS' 100" }}>River</span>
    </span>
  )
}
