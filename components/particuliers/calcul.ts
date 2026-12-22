import { ids, page, projets, type Cas, type IdProjet } from '../../content/particuliers.ts'
import type { Lang } from '../../lib/i18n.ts'
import { aDesPages, choixVide, type Choix } from '../../lib/prix.ts'

/** Le projet affiché : une des sept réponses, et une variante. */
export type Vise = { projet: IdProjet; cas: string }
export const leCas = (v: Vise): Cas => projets[v.projet].cas.find(c => c.id === v.cas) ?? projets[v.projet].cas[0]
/** « de 3 pages », collé à l'objet : un prix ne se lit jamais sans son nombre de pages. */
export const pagesDe = (c: Choix, lang: Lang) => aDesPages(c) ? page.pages[lang][+(c.pages > 1)].replace('{n}', String(c.pages)) : ''
export const choixDe = (v: Vise): Choix => ({ ...choixVide, profil: 'particulier', ...leCas(v).choix })

const mots = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').split(/[^a-z0-9]+/).filter(Boolean)
/** Retrouve la réponse la plus proche d'une phrase libre. Un mot long ou propre à une variante pèse plus. */
export function retrouver(phrase: string): Vise | null {
  const M = mots(phrase), poids = (debuts: string) => debuts.split(' ').reduce((a, d) => a + (d && M.some(m => d.length < 4 ? m === d : m.startsWith(d)) ? d.length : 0), 0)
  let mieux: Vise | null = null, max = 0
  for (const projet of ids) for (const c of projets[projet].cas) {
    const n = poids(projets[projet].mots) + poids(c.mots) * 1.5
    if (n > max) { max = n; mieux = { projet, cas: c.id } }
  }
  return mieux
}
/** Lit ?projet=…&cas=…, ou ?mots=… quand le formulaire part sans JavaScript. */
export function lireAdresse(q: Record<string, unknown>): Vise {
  const projet = ids.find(i => i === q.projet)
  if (!projet) return (typeof q.mots === 'string' && retrouver(q.mots)) || { projet: 'travail', cas: 'photo' }
  return { projet, cas: leCas({ projet, cas: String(q.cas ?? '') }).id }
}

export type Tache = { id: number; t: string; m: number; /** dernier jour possible, 0 à 4 */ j: number }
export const SOIR = 90
/** Range les tâches : la plus pressée d'abord, dans la soirée la moins chargée avant son échéance, sans dépasser SOIR minutes. */
export function ranger(taches: Tache[]): { jours: Tache[][]; reste: Tache[] } {
  const jours: Tache[][] = [[], [], [], [], []], reste: Tache[] = [], charge = jours.map(() => 0)
  for (const x of [...taches].sort((a, b) => a.j - b.j || b.m - a.m)) {
    let ou = -1
    for (let d = 0; d <= x.j; d++) if (charge[d] + x.m <= SOIR && (ou < 0 || charge[d] < charge[ou])) ou = d
    if (ou < 0) reste.push(x); else { jours[ou].push(x); charge[ou] += x.m }
  }
  return { jours, reste }
}

/** Places sur la table, en % de la largeur : la tour choisie prend plus de place, ses voisines s'écartent. */
export function places(i: number, n = ids.length, large = 2.3) {
  const total = n - 1 + large
  return Array.from({ length: n }, (_, k) => (k < i ? k + .5 : k === i ? k + large / 2 : k - .5 + large) / total * 100)
}
