import D from './donnees.json' with { type: 'json' }

export type Id = keyof typeof D.series
export const SERIES: Record<Id, number[]> = D.series
export const IDS = Object.keys(SERIES) as Id[]
/** cause cachée dans chaque mois par le programme qui a fabriqué les données ; l'outil ne s'en sert jamais */
export const CAUSES = D.causes as Id[]
export const MOIS = D.mois as [debut: number, semaines: number][]
/** semaine centrale de chaque mois ; le calcul prend quatre semaines avant et quatre après */
export const centres = MOIS.map(([debut, n]) => debut + (n >> 1))
const DEMI = 4
/** en dessous, avec neuf points, un lien aussi fort arrive par hasard plus d'une fois sur vingt (test de Pearson, bilatéral) */
export const SEUIL = .67

export function pearson(x: number[], y: number[]) {
  const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n
  let xy = 0, xx = 0, yy = 0
  for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; xy += a * b; xx += a * a; yy += b * b }
  return xx && yy ? xy / Math.sqrt(xx * yy) : 0
}
const tranche = (id: Id, semaine: number) => SERIES[id].slice(D.marge + semaine - DEMI, D.marge + semaine + DEMI + 1)
/** corrélation entre deux indicateurs autour d'une semaine ; `retard` décale le second */
export const lien = (a: Id, b: Id, semaine: number, retard = 0) => pearson(tranche(a, semaine), tranche(b, semaine + retard))
/** les 52 semaines de l'année, sans les marges */
export const annee = (id: Id) => SERIES[id].slice(D.marge, D.marge + 52)

export function moyenne(id: Id, mois: number) {
  const [debut, n] = mois < 0 ? [-4, 4] : MOIS[mois]
  return SERIES[id].slice(D.marge + debut, D.marge + debut + n).reduce((a, b) => a + b) / n
}
const ecartType = (T: number[]) => { const m = T.reduce((a, b) => a + b) / T.length; return Math.sqrt(T.reduce((a, b) => a + (b - m) ** 2, 0) / T.length) }

/** semaines d'avance (négatif) ou de retard (positif) de b sur a, quand décaler b rend le lien nettement plus fort */
export function decalage(a: Id, b: Id, semaine: number) {
  let mieux = 0, force = Math.abs(lien(a, b, semaine)) + .05
  for (const d of [-1, 1, -2, 2]) { const r = Math.abs(lien(a, b, semaine, d)); if (r > force) { force = r; mieux = d } }
  return mieux
}

export type Mesure = { id: Id; avant: number; apres: number; ecart: number; ampleur: number; r: number; decalage: number }
/** tout ce qu'ORBIT sait d'un mois, vu depuis un sujet ; après le sujet lui-même, le premier est celui qui explique le mieux */
export const mesurer = (sujet: Id, mois: number): Mesure[] => IDS.map(id => {
  const avant = moyenne(id, mois - 1), apres = moyenne(id, mois), s = centres[mois]
  return { id, avant, apres, ecart: apres / avant - 1, ampleur: Math.abs(apres - avant) / ecartType(SERIES[id]), r: id === sujet ? 1 : lien(sujet, id, s), decalage: id === sujet ? 0 : decalage(sujet, id, s) }
}).sort((a, b) => +(b.id === sujet) - +(a.id === sujet) || Math.abs(b.r) - Math.abs(a.r))
