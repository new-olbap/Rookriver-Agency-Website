'use client'
import { create } from 'zustand'
import { styles, type Metier, type Style } from '@/content/sites'
import { borner } from '@/lib/mouvement'
import { encreSur } from './outils'

/** L'essai du visiteur, partagé entre le constructeur et la fin de page. `b` : second style, en comparaison. */
type Essai = { nom: string; metier: Metier; a: Style; b: Style | null; cote: 'a' | 'b'; couleur: string | null; /** les titres dans les lettres d'un autre style */ lettres: Style | null; espace: number; anim: 0 | 1 | 2; format: 'ordinateur' | 'telephone' | null; regler: (p: Partial<Essai>) => void }
export const useEssai = create<Essai>()(set => ({ nom: '', metier: 'restaurant', a: 'editorial', b: null, cote: 'a', couleur: null, lettres: null, espace: 1, anim: 2, format: null, regler: p => set(p) }))

export const teinte = (style: Style, couleur: string | null) => { const c = couleur ?? styles[style].couleur; return { '--dom': c, '--sur': encreSur(c) } }

/** Police de titre de chaque style, et largeur moyenne d'une de ses lettres en em : la taille s'ajuste pour que les lignes gardent leur longueur. */
const TITRES: Record<Style, [police: string, largeur: number]> = { minimaliste: ["'S Instrument'", .45], corporate: ["'S Schibsted'", .46], editorial: ["'S League'", .26], organique: ["'S Sansita'", .4], creatif: ["'S Climate'", .7], luxe: ["'S Imbue'", .23], futuriste: ["'S Handjet'", .33], immersif: ["'S Unbounded'", .59] }
export const titrer = (style: Style, lettres: Style | null): Record<string, string> => lettres && lettres !== style ? { '--fl': TITRES[lettres][0], '--fk': borner(TITRES[style][1] / TITRES[lettres][1], .4, 1.2).toFixed(2) } : {}
