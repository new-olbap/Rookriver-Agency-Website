'use client'
import { create } from 'zustand'
import type { Lang } from '@/lib/i18n'

/** Les cinq nombres du calcul, partagés par la coupe et le compteur. Des chiffres d'exemple, que le visiteur remplace. */
export type Cle = 'velos' | 'copies' | 'minutes' | 'vannes' | 'relire'
export const bornes: Record<Cle, [number, number]> = { velos: [1, 40], copies: [1, 12], minutes: [1, 15], vannes: [1, 12], relire: [1, 10] }
export const useCalcul = create<Record<Cle, number> & { regler: (c: Cle, v: number) => void }>(set => ({
  velos: 6, copies: 7, minutes: 4, vannes: 4, relire: 1,
  regler: (c, v) => set({ [c]: Math.min(bornes[c][1], Math.max(bornes[c][0], Math.round(v) || bornes[c][0])) }),
}))
export const avantApres = (c: Record<Cle, number>) => [c.velos * c.copies * c.minutes, c.velos * c.vannes * c.relire] as const

/** 168 : « 2 h 48 » ou « 2 h 48 min » ; sous une heure : « 24 min » */
export const duree = (min: number, lang: Lang) => {
  const m = Math.round(min), h = Math.floor(m / 60), r = m % 60
  if (!h) return `${r} min`
  return lang === 'fr' ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h ${r} min`
}
