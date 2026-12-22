'use client'
import { create } from 'zustand'
import type { Direction } from '@/content/tarifs'
import { chiffrer, type Choix, type Devis } from '@/lib/prix'
import { basculer, depart, pose, ranger, refus, tailler, type Id, type Pose } from './pile'

/** Ce qui vient de se passer, pour l'annoncer. */
export type Geste = { quoi: 'pose' | 'retire' | 'verse' | 'vide' | 'refus' | 'regle'; id?: Id; pourquoi?: 'projet' | 'visuel' | 'compris' }
type Bassin = {
  choix: Choix; devis: Devis; pile: Pose[]
  /** change quand tout le bassin est remplacé : les anciens blocs sortent, les nouveaux tombent */
  vague: number
  geste: Geste | null
  poser: (id: Id, col?: number) => void
  deplacer: (id: Id, col: number) => void
  regler: (c: Partial<Pick<Choix, 'pages' | 'direction'>>) => void
  verser: (c: Choix | null) => void
  retasser: () => void
}
const calculer = (choix: Choix) => ({ choix, devis: chiffrer(choix) })
/** La page s'ouvre sur l'offre la plus simple : personne n'a encore rien demandé. */
const debut = depart('essentiel')
/** Au téléphone, deux colonnes de blocs larges : le nom gravé reste lisible. */
export const largeurMin = () => innerWidth <= 860 ? 3 : 2

export const useBassin = create<Bassin>()((set, get) => ({
  ...calculer(debut), pile: ranger([], tailler(debut)), vague: 0, geste: null,
  poser: (id, col) => {
    const { choix, pile } = get(), non = refus(choix, id)
    if (non) return set({ geste: { quoi: 'refus', id, pourquoi: non } })
    const n = basculer(choix, id)
    set({ ...calculer(n), pile: ranger(pile, tailler(n), col === undefined ? undefined : { id, col }, largeurMin()), geste: { quoi: !n.projets.length ? 'vide' : pose(n, id) ? 'pose' : 'retire', id } })
  },
  deplacer: (id, col) => set({ pile: ranger(get().pile, tailler(get().choix), { id, col }, largeurMin()) }),
  regler: c => { const n = { ...get().choix, ...c }; set({ ...calculer(n), pile: ranger(get().pile, tailler(n), undefined, largeurMin()), geste: { quoi: 'regle' } }) },
  verser: c => { const n = c ?? { ...get().choix, projets: [], fonctions: [], pages: 1, direction: 'minimaliste' as Direction }; set({ ...calculer(n), pile: ranger([], tailler(n), undefined, largeurMin()), vague: get().vague + 1, geste: { quoi: c ? 'verse' : 'vide' } }) },
  retasser: () => set({ pile: ranger([], tailler(get().choix), undefined, largeurMin()) }),
}))
