import { hasard } from './hasard.ts'

/** Le jeu de la page 404. La tour avance comme aux échecs : tout droit, jusqu'à la première pierre. Une case = son rang, de gauche à droite puis de haut en bas. */
export const N = 8
export type Sens = 0 | 1 | 2 | 3 // haut, droite, bas, gauche
export const PAS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
export type Cour = { pierres: Set<number>; depart: number; source: number }

/** Case où la tour s'arrête ; la source la retient au passage. */
export function glisser(c: Cour, de: number, s: Sens) {
  let x = de % N, y = Math.floor(de / N)
  for (;;) {
    const X = x + PAS[s][0], Y = y + PAS[s][1]
    if (X < 0 || Y < 0 || X >= N || Y >= N || c.pierres.has(Y * N + X)) return y * N + x
    x = X; y = Y
    if (y * N + x === c.source) return c.source
  }
}

/** Le plus court chemin jusqu'à la source, ou null si l'eau ne peut plus passer. */
export function resoudre(c: Cour, de = c.depart): Sens[] | null {
  const vus = new Map<number, Sens[]>([[de, []]]), file = [de]
  for (const p of file) { // la file s'allonge pendant qu'on la lit
    if (p === c.source) return vus.get(p)!
    for (const s of [0, 1, 2, 3] as const) { const a = glisser(c, p, s); if (!vus.has(a)) { vus.set(a, [...vus.get(p)!, s]); file.push(a) } }
  }
  return null
}

/** Une cour au hasard, toujours faisable, entre `min` et `max` coups. */
export function fabriquer(graine: number, min = 5, max = 8): Cour {
  const r = hasard(graine), tirer = () => Math.floor(r() * N * N)
  for (;;) {
    const c: Cour = { pierres: new Set(Array.from({ length: 12 + Math.floor(r() * 5) }, tirer)), depart: tirer(), source: tirer() }
    c.pierres.delete(c.depart); c.pierres.delete(c.source)
    const k = resoudre(c)?.length ?? 0
    if (k >= min && k <= max) return c
  }
}
