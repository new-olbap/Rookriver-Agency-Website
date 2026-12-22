import { mots } from '../../lib/repondre.ts'
import type { Critere, demandes } from '../../content/ia'

/** Résumé extractif : rang de chaque phrase, 0 pour la plus importante. Un mot qui revient dans le texte pèse plus. */
export function classer(phrases: string[]): number[] {
  const M = phrases.map(p => [...new Set(mots(p).filter(m => m.length > 2))]), n = new Map<string, number>()
  M.flat().forEach(m => n.set(m, (n.get(m) ?? 0) + 1))
  const notes = M.map(l => l.reduce((t, m) => t + n.get(m)! - 1, 0) / Math.sqrt(l.length || 1))
  const ordre = phrases.map((_, i) => i).sort((a, b) => notes[b] - notes[a] || a - b)
  return phrases.map((_, i) => ordre.indexOf(i))
}
/** secondes de lecture, à 230 mots par minute */
export const lecture = (phrases: string[]) => Math.round(phrases.join(' ').split(/\s+/).filter(Boolean).length / 230 * 60)

export type Poids = Record<Critere, number>
/** Ordre des demandes selon ce qui compte (0 ignorer, 1 compter, 2 d'abord), et la raison qui pèse le plus. Sans critère : ordre d'arrivée. */
export function trier(liste: typeof demandes, poids: Poids) {
  const C = Object.keys(poids) as Critere[], k = (c: Critere) => poids[c] ** 2 // « d'abord » pèse quatre fois « compter »
  return liste.map(d => {
    const apport = (c: Critere) => k(c) * d.valeurs[c], raison = C.reduce((a, c) => apport(c) > apport(a) ? c : a)
    return { d, note: C.reduce((n, c) => n + apport(c), 0), raison: apport(raison) > 0 ? raison : null }
  }).sort((a, b) => b.note - a.note)
}

/** Heure décimale (25.5 = 1 h 30) écrite dans la langue. */
export function heure(x: number, lang: 'fr' | 'en') {
  const t = Math.round(x * 60) % 1440, h = Math.floor(t / 60), m = String(t % 60).padStart(2, '0')
  return lang === 'fr' ? `${h}\u00a0h\u00a0${m}` : `${h % 12 || 12}:${m}\u00a0${h < 12 ? 'am' : 'pm'}`
}
