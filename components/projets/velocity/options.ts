import type { L } from '@/lib/i18n'

/** a : la voiture à l'arrêt. b : la couche que le vent pousse vers la queue. sur : texte lisible posé sur b. nom : couleur du marquage sur a. */
export type Laque = { id: string; nom: L; a: string; b: string; sur: string; marque: string }
export const laques: Laque[] = [
  { id: 'sel', nom: { fr: 'Sel et vermillon', en: 'Salt and vermilion' }, a: '#efe9e4', b: '#d8230a', sur: '#fff6ef', marque: '#17110f' },
  { id: 'soufre', nom: { fr: 'Encre et soufre', en: 'Ink and sulphur' }, a: '#16191b', b: '#f3bb06', sur: '#1c1604', marque: '#efe4c4' },
  { id: 'tilleul', nom: { fr: 'Tilleul et bouteille', en: 'Linden and bottle' }, a: '#d5dcae', b: '#0b4a3a', sur: '#f0f6df', marque: '#10201a' },
  { id: 'dragee', nom: { fr: 'Dragée et grenat', en: 'Sugar and garnet' }, a: '#f0b7bd', b: '#5c0a1d', sur: '#ffe9ea', marque: '#2a0810' },
  { id: 'glacier', nom: { fr: 'Glacier et mandarine', en: 'Glacier and tangerine' }, a: '#a7cdd2', b: '#ee5a10', sur: '#200b02', marque: '#0c1d20' },
]
export type Jante = 'lune' | 'turbine' | 'bras'
export const jantes: { id: Jante; nom: L }[] = [
  { id: 'turbine', nom: { fr: 'Turbine, vingt pales', en: 'Turbine, twenty blades' } },
  { id: 'lune', nom: { fr: 'Pleine, cinq virgules', en: 'Solid, five commas' } },
  { id: 'bras', nom: { fr: 'Huit branches', en: 'Eight spokes' } },
]
export const verres: { id: string; nom: L; teinte: string; opacite: number }[] = [
  { id: 'fume', nom: { fr: 'Fumée', en: 'Smoked' }, teinte: '#050607', opacite: .74 },
  { id: 'claire', nom: { fr: 'Claire', en: 'Clear' }, teinte: '#9fb4b0', opacite: .16 },
  { id: 'ambre', nom: { fr: 'Ambre', en: 'Amber' }, teinte: '#7a2c02', opacite: .56 },
]
export const feux: { id: string; nom: L; teinte: string }[] = [
  { id: 'blanc', nom: { fr: 'Blanc', en: 'White' }, teinte: '#fff6e6' },
  { id: 'jaune', nom: { fr: 'Jaune sélectif', en: 'Selective yellow' }, teinte: '#ffc21a' },
  { id: 'glace', nom: { fr: 'Glace', en: 'Ice' }, teinte: '#bdf6ff' },
]
/** six moments du ciel, mêmes heures que les clés de monde.ts */
export const moments: { h: number; nom: L }[] = [
  { h: 5.25, nom: { fr: 'Avant l’aube', en: 'Before dawn' } }, { h: 7.25, nom: { fr: 'Lever', en: 'Sunrise' } }, { h: 12.5, nom: { fr: 'Midi', en: 'Noon' } },
  { h: 18.5, nom: { fr: 'Coucher', en: 'Sunset' } }, { h: 20.5, nom: { fr: 'Crépuscule', en: 'Dusk' } }, { h: 23, nom: { fr: 'Nuit', en: 'Night' } },
]
export type Config = { laque: Laque; jantes: Jante; verre: (typeof verres)[number]; feux: (typeof feux)[number] }
export const depart: Config = { laque: laques[0], jantes: 'turbine', verre: verres[0], feux: feux[0] }
export const heureTexte = (h: number, lang: 'fr' | 'en') => { const m = Math.round(h * 12) * 5, a = Math.floor(m / 60), b = String(m % 60).padStart(2, '0'); return lang === 'fr' ? `${a} h ${b}` : `${a}:${b}` }
