/** Agenda d'exemple, le même pour tout le monde : fermé lundi et mardi, un créneau sur cinq déjà pris. */
export type Jour = { date: Date; ouvert: boolean }
export const jours = (debut: Date, n = 14): Jour[] => Array.from({ length: n }, (_, i) => { const date = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i); return { date, ouvert: date.getDay() !== 1 && date.getDay() !== 2 } })
const HEURES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 12, 12.5, 13, 13.5, 14, 19, 19.5, 20, 20.5, 21, 21.5]
/** les créneaux du jour ; aujourd'hui, ceux déjà passés ne sont plus proposés */
export function creneaux(date: Date, couverts: number, maintenant: Date) {
  const auj = date.toDateString() === maintenant.toDateString(), h = maintenant.getHours() + maintenant.getMinutes() / 60, j = date.getDate()
  return HEURES.map((t, i) => ({ h: t, libre: !(auj && t <= h) && (j * 7 + i * 3) % 5 !== 0 && !(couverts > 6 && t % 1 !== 0) }))
}
