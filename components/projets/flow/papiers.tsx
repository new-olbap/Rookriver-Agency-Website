import type { ReactNode } from 'react'
import type { Objet } from './journee'

const W = 'var(--papier)', E = 'var(--encre)', M = 'var(--minium)', e4 = 'var(--eau-4)', e6 = 'var(--eau-6)'

/** Avant : cinq papiers. Trait d'encre, ce qui est écrit pour la première fois ; rouge, ce qui est recopié. */
const feuilles: Record<Objet, ReactNode> = {
  demande: <><path d="M-15-19H15V19H-15Z" fill={W} strokeWidth={2.2} /><path d="M-9-11H9M-9-4H5M-9 3H8M-9 10H1" stroke={E} strokeWidth={2.4} /></>,
  devis: <><path d="M-15-19H15V19H-15Z" fill={W} strokeWidth={2.2} /><path d="M-9-12H9M-9-6H9M-9 0H4" stroke={M} strokeWidth={2.4} /><path d="M0 6H10V14H0Z" stroke={M} strokeWidth={2} /></>,
  commande: <><path d="M-14-14L14-16L13 9L8 13L3 9L-3 14L-8 10L-14 13Z" fill={W} strokeWidth={2.2} /><path d="M-8-7H8M-8 0H4" stroke={M} strokeWidth={2.4} /></>,
  rappel: <><path d="M-14-14H14V7L7 14H-14Z" fill={e4} strokeWidth={2.2} /><path d="M14 7H7V14" strokeWidth={1.6} /><path d="M-8-6H8M-8 1H3" stroke={M} strokeWidth={2.6} /></>,
  facture: <><path d="M-15-19H15V19L10 14L5 19L0 14L-5 19L-10 14L-15 19Z" fill={W} strokeWidth={2.2} /><path d="M-9-12H9M-9-6H9M-9 0H9M1 7H9" stroke={M} strokeWidth={2.4} /></>,
}
export const Papier = ({ type }: { type: Objet }) => feuilles[type]

const pictos: Record<Objet, string> = {
  demande: 'M-7 13L-5 7L4-3L9 2L-1 12ZM1 0L6 5',
  devis: 'M-7-4H7V14H-7ZM-3.5 5L-.5 8.5L4 1.5',
  commande: 'M-9 1L0-3.5L9 1V10L0 14.5L-9 10ZM-9 1L0 5.5L9 1M0 5.5V14.5',
  rappel: 'M-8 10C-4 7-7-4 0-4S4 7 8 10ZM-2 13.5H2M0-4V-7',
  facture: 'M-7-4H7V14L3.5 11.5L0 14L-3.5 11.5L-7 14ZM-3.5 1H3.5M-3.5 5.5H3.5',
}
/** Après : la même chose, portée par l'eau. */
export const PictoGoutte = ({ type }: { type: Objet }) => <><path d="M0-24C10-12 18-5 18 6A18 18 0 0 1-18 6C-18-5-10-12 0-24Z" fill={W} strokeWidth={2.4} /><path d={pictos[type]} stroke={e6} strokeWidth={2.2} /></>
