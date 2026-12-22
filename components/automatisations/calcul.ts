import { calculerRoi, vases, type EntreeRoi } from '../../lib/roi.ts'
import type { F } from '../../lib/prix.ts'
import type { Lang } from '@/lib/i18n'

export type Saisie = Pick<EntreeRoi, 'repetitions' | 'minutes' | 'personnes' | 'taux' | 'part'>
export type Hypothese = 'prudente' | 'moyenne' | 'ambitieuse'
export const DUREE = 24
/** où l'on se place dans la fourchette du devis (0 bas, 1 haut), et ce qu'on retient de la part automatisable */
const H: Record<Hypothese, { prix: number; part: number }> = { prudente: { prix: 1, part: 2 / 3 }, moyenne: { prix: .5, part: 1 }, ambitieuse: { prix: 0, part: 1.15 } }

export function supposer(s: Saisie, h: Hypothese, devis: { cuivre: F; eau: F }) {
  const { prix, part } = H[h], entre = ([a, b]: F) => a + (b - a) * prix
  const e: EntreeRoi = { ...s, part: Math.min(.95, s.part * part), cuivre: entre(devis.cuivre), eau: entre(devis.eau) }, r = calculerRoi(e)
  return { e, r, points: vases(e, DUREE), avis: r.pointMort == null ? 'jamais' as const : r.pointMort > DUREE ? 'loin' as const : r.pointMort > 12 ? 'lent' as const : 'oui' as const }
}

/** 1.7 heure se lit « 1 h 42 » ; au-delà de dix heures les minutes n'aident plus. */
export function heures(h: number, lang: Lang) {
  const m = Math.round(h * 60), H = Math.floor(m / 60), r = m % 60, fr = lang === 'fr'
  if (h >= 10) return `${new Intl.NumberFormat(fr ? 'fr-FR' : 'en-GB').format(Math.round(h))}\u00a0${fr ? 'h' : 'hours'}`
  if (!H) return `${r}\u00a0min`
  return fr ? `${H}\u00a0h${r ? `\u00a0${String(r).padStart(2, '0')}` : ''}` : `${H}\u00a0hr${r ? `\u00a0${r}\u00a0min` : ''}`
}
/** Graduation haute de l'échelle, ronde. */
export function plafond(max: number) { const p = 10 ** Math.floor(Math.log10(Math.max(max, 1))); return [1, 2, 3, 4, 6, 8, 10].map(k => k * p).find(v => v >= max)! }
