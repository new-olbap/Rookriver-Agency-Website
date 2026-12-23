import { horizon, meler, type Plan } from '@/components/tour/cadrage'
import { lisser } from '@/lib/mouvement'

/** Durée de l'ouverture, en secondes après l'impact de la goutte. */
export const FIN = 5.4
/** Temps partagé entre la page et la scène. t : ouverture. s : défilement, en hauteurs d'écran. i : phrase active de « Où est-ce que ça coince ? ». */
/** pose : ROOK est à l'arrêt, on peut dessiner son reflet. */
export type Horloge = { t: number; vitesse: number; marche: boolean; s: number; i: number; pose: boolean }

/** Le récit, en hauteurs d'écran : l'ouverture, les deux mots, puis une étape par phrase. Le CSS reçoit les mêmes nombres. */
export const MOTS = 2.3, PAS = .55, PHRASES = 5, BESOIN = 1 + MOTS, SORTIE = BESOIN + PHRASES * PAS

const TAU = Math.PI * 2
type Vues = { goutte: Plan; heros: Plan; rook: Plan; river: Plan; etages: Plan[]; entiere: Plan }
const vues = (ho: number, fov: number, v: { goutte: Partial<Plan>; heros: Partial<Plan>; mots: Partial<Plan>; etage: (i: number) => Partial<Plan>; entiere: Partial<Plan> }): Vues => {
  const base: Plan = { x: 0, h: 1.35, z: 25, fov, sx: 0, sy: horizon(ho), tour: .12, niveau: .35 }
  return {
    goutte: { ...base, h: 1.15, niveau: 7.3, ...v.goutte }, heros: { ...base, ...v.heros },
    rook: { ...base, ...v.mots, tour: Math.PI + .12 }, river: { ...base, ...v.mots, tour: TAU + .12 },
    etages: [0, 1, 2, 3].map(i => ({ ...base, tour: TAU + .2, ...v.etage(i) })), entiere: { ...base, tour: TAU * 1.5 + .4, ...v.entiere },
  }
}
/** Un cadrage par format : au mobile la tour occupe le haut de l'écran et le texte le bas ; en 4/3 elle recule pour laisser sa colonne au texte. */
const large = (recul: number, sx: number) => vues(.66, 30, { goutte: { z: 9.6, sx: .34 }, heros: { z: 25.5, sx: .56 }, mots: { h: 3.1, z: 17.5 * recul }, etage: i => ({ h: 2.15 + i * 1.7, z: 11 * recul, sx }), entiere: { h: 2, z: 24, sx: .44 } })
export const LARGE = large(1, .42), MOYEN = large(1.24, .56)
export const ETROIT = vues(.645, 34, { goutte: { z: 15, sx: .22 }, heros: { h: 1.4, z: 39, sx: .42 }, mots: { h: 3, z: 33, sy: horizon(.48) }, etage: i => ({ h: 2.35 + i * 1.7, z: 16.5, sy: horizon(.36) }), entiere: { h: 2.4, z: 44, sy: horizon(.38) } })

/** Présence, de 0 à 1, du texte de chaque mot (0 : ROOK, 1 : RIVER) et, en mouvement réduit, du mot lui-même : il paraît en place au lieu de traverser l'écran. */
export const paraitre = (mot: number, s: number) => mot ? lisser(1.98, 2.12, s) * (1 - lisser(2.46, 2.6, s)) : lisser(1, 1.12, s) * (1 - lisser(1.5, 1.64, s))

export const etroit = (l: number, h: number) => l / h < .85

/** Où se tient la caméra à cet endroit du récit. */
export function planDe(V: Vues, s: number, i: number): Plan {
  if (s < 1.65) return meler(V.heros, V.rook, lisser(.05, 1.15, s))
  if (s < BESOIN - .25) return meler(V.rook, V.river, lisser(1.65, 2.3, s))
  const p = V.etages[Math.max(0, i)] ?? V.entiere
  return s > SORTIE - .1 ? { ...p, niveau: .35 + 5 * lisser(SORTIE - .1, SORTIE + .9, s) } : p // l'eau monte et emmène vers la suite
}
