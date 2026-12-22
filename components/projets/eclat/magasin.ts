import { create } from 'zustand'

export type Article = { taille: number; mot: string; n: number }
/** Ce que la scène, la fiche produit et le panier de démonstration partagent. Rien n'est enregistré ni envoyé. */
export const useMaison = create<{ mot: string; panier: Article[]; ouvert: boolean; regler: (p: Partial<{ mot: string; panier: Article[]; ouvert: boolean }>) => void }>(set => ({ mot: '', panier: [], ouvert: false, regler: set }))

/** un mot que le verre sait porter : deux à sept lettres */
export const motValable = (m: string) => /^[\p{L}’'-]{2,7}$/u.test(m)
