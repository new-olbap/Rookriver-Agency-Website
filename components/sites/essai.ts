'use client'
import { create } from 'zustand'
import { styles, type Metier, type Style } from '@/content/sites'
import { encreSur } from './outils'

/** L'essai du visiteur, partagé entre le constructeur et la fin de page. `b` : second style, en comparaison. */
type Essai = { nom: string; metier: Metier; a: Style; b: Style | null; cote: 'a' | 'b'; couleur: string | null; espace: number; anim: 0 | 1 | 2; format: 'ordinateur' | 'telephone' | null; regler: (p: Partial<Essai>) => void }
export const useEssai = create<Essai>()(set => ({ nom: '', metier: 'restaurant', a: 'editorial', b: null, cote: 'a', couleur: null, espace: 1, anim: 2, format: null, regler: p => set(p) }))

export const teinte = (style: Style, couleur: string | null) => { const c = couleur ?? styles[style].couleur; return { '--dom': c, '--sur': encreSur(c) } }
