/** Autonomie de la voiture imaginaire. Les lois sont vraies (air au carré de la vitesse, roulement constant), les valeurs de la voiture sont fictives. */
export const fiche = { batterie: 140, masse: 1450, scx: .21, roulement: .012, air: 1.1, rendement: .9, auxiliaires: .8 }
export function autonomie(kmh: number) {
  const f = fiche, v = Math.max(kmh, 1) / 3.6, force = .5 * f.air * f.scx * v * v + f.roulement * f.masse * 9.81
  const kw = force * v / f.rendement / 1000 + f.auxiliaires, heures = f.batterie / kw
  return { kw, heures, km: heures * v * 3.6 }
}
