'use client'
import { create } from 'zustand'
import { jouer } from '@/lib/son'
import { comparer, csv, fournisseur, type Ligne, type Resultat, type Sort } from './moteur'

type Etat = {
  lignes: Ligne[]; r: Resultat; refuses: Set<string>; urgents: boolean; choisi: number; /** dernière étiquette corrigée : ce carton repasse sous le portique */ dernier: number; tour: number; /** le fichier tel qu'il est vient d'être téléchargé */ parti: boolean
  corriger: (i: number, m: Partial<Ligne>) => void
  choisir: (i: number) => void
  basculer: (sku: string) => void
  seulementUrgents: (oui: boolean) => void
  remettre: () => void
}
const sansNature = (r: Resultat) => new Set(r.changements.filter(c => !c.nature).map(c => c.sku))
const depart = { lignes: fournisseur, r: comparer(fournisseur), refuses: new Set<string>(), urgents: false, choisi: 6, dernier: -1, parti: false }

/** Un seul état pour la douane, le registre, l'écran reconstruit et le fichier final. */
export const useDouane = create<Etat>()(set => ({
  ...depart, tour: 0,
  corriger: (i, m) => set(s => {
    const lignes = s.lignes.map((l, j) => j === i ? { ...l, ...m } : l), r = comparer(lignes)
    return { lignes, r, parti: false, choisi: i, dernier: i, tour: s.tour + 1, refuses: s.urgents ? sansNature(r) : s.refuses }
  }),
  choisir: choisi => set({ choisi }),
  basculer: sku => set(s => { const refuses = new Set(s.refuses); if (!refuses.delete(sku)) refuses.add(sku); return { refuses, parti: false, dernier: -1, tour: s.tour + 1 } }),
  seulementUrgents: urgents => set(s => ({ urgents, refuses: urgents ? sansNature(s.r) : new Set(), parti: false, dernier: -1, tour: s.tour + 1 })),
  remettre: () => set(s => ({ ...depart, tour: s.tour + 1 })),
}))

export const estRefuse = (s: Sort, refuses: Set<string>) => s.route === 'boutique' && refuses.has(s.c.sku)
export const gardes = (s: Pick<Etat, 'r' | 'refuses'>) => s.r.changements.filter(c => !s.refuses.has(c.sku))
export function telecharger() {
  const s = useDouane.getState(), url = URL.createObjectURL(new Blob([csv(s.r, s.refuses)], { type: 'text/csv;charset=utf-8' }))
  Object.assign(document.createElement('a'), { href: url, download: 'inventaire_a_importer.csv' }).click()
  useDouane.setState({ parti: true }); jouer('reussite')
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
