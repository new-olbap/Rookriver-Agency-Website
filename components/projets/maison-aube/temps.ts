import { create } from 'zustand'

/** La journée va de 4 h à 28 h : minuit n'est jamais une coupure. */
export const DEBUT = 4, FIN = 28
export type Moment = 'aube' | 'matin' | 'midi' | 'soir' | 'nuit'
export type Service = 'matin' | 'midi' | 'soir'
export const moment = (h: number): Moment => h < 5 || h >= 21.75 ? 'nuit' : h < 7.5 ? 'aube' : h < 11.5 ? 'matin' : h < 17 ? 'midi' : 'soir'
export const service = (h: number): Service => h < 11.5 ? 'matin' : h < 17 ? 'midi' : h < 27 ? 'soir' : 'matin'
/** 25,5 -> « 1 h 30 » ou « 1:30 » */
export function dire(h: number, lang: 'fr' | 'en') {
  const m = Math.round(h * 60) % 1440, a = Math.floor(m / 60), b = String(m % 60).padStart(2, '0')
  return lang === 'en' ? `${a}:${b}` : m % 60 ? `${a}\u00a0h\u00a0${b}` : `${a}\u00a0h`
}
export const maintenant = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < DEBUT ? h + 24 : h }

type Temps = {
  h: number
  /** le site est à l'heure du visiteur */
  direct: boolean
  /** choix du visiteur ; sinon la maison allume quand le jour baisse */
  lampe: boolean | null
  bougie: boolean | null
  aller: (h: number, direct?: boolean) => void
}
export const useTemps = create<Temps>()(set => ({
  h: 8.5, direct: false, lampe: null, bougie: null,
  aller: (h, direct = false) => set(s => { const n = Math.min(FIN - 1 / 60, Math.max(DEBUT, h)); return { h: n, direct, ...(moment(n) !== moment(s.h) && { lampe: null, bougie: null }) } }),
}))
export const lampeOn = (s: { h: number; lampe: boolean | null }) => s.lampe ?? (s.h >= 18.75 && s.h < 26 || s.h < 5.8)
export const bougieOn = (s: { h: number; bougie: boolean | null }) => s.bougie ?? (s.h >= 19.4 && s.h < 26)
