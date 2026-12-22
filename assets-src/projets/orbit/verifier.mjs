// node assets-src/projets/orbit/verifier.mjs : le calcul est juste, et aucune étiquette n'en recouvre une autre
import assert from 'node:assert/strict'
import { CAUSES, centres, IDS, lien, mesurer, MOIS, pearson, SEUIL } from '../../../components/projets/orbit/calcul.ts'
import { boite, placer } from '../../../components/projets/orbit/placer.ts'

const proche = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`)
proche(pearson([1, 2, 3], [2, 4, 6]), 1); proche(pearson([1, 2, 3], [3, 2, 1]), -1); proche(pearson([1, 2, 3], [5, 5, 5]), 0)
proche(pearson([1, 2, 3, 4], [1, 3, 2, 4]), .8)
const mars = mesurer('ventes', 2)
assert.equal(mars[0].id, 'ventes'); assert.equal(mars[1].id, 'livraison'); assert.equal(mars[1].r.toFixed(2), '-0.92')
assert.equal(MOIS.filter((_, m) => mesurer('ventes', m)[1].id === CAUSES[m]).length, 10)

// largeurs relevées à l'écran, en pixels
const L = { ventes: 60, livraison: 132, support: 154, retours: 116, visites: 104, panier: 102, publicite: 120, ruptures: 128, remise: 126, temperature: 94, note: 118, chargement: 162 }
for (const [nom, l, h, etroit] of [['1440x900', 940, 660, 0], ['1280x720', 800, 480, 0], ['1024x768', 620, 520, 0], ['390x844', 390, 470, 1], ['390x664', 390, 320, 1]]) {
  const soleil = etroit ? Math.min(78, Math.max(58, h * .17)) : Math.min(112, Math.max(80, h * .16)), cy = etroit ? h - soleil - 4 : h / 2, R0 = soleil + (etroit ? 24 : 40), R1 = etroit ? cy - 24 : Math.min(l / 2 - 50, h / 2 - 16)
  const f = { x: 0, y: 0, l, h, cx: l / 2, cy, soleil, textes: [], cotes: etroit ? [1, -1, 2, -2] : [1, -1] }; let m0 = 0, n = 0; const t0 = performance.now()
  for (const sujet of IDS) {
    let A = Object.fromEntries(IDS.map((id, i) => [id, etroit ? -Math.PI * (i + .5) / 12 : i * Math.PI / 6]))
    for (let m = 0; m < 12; m++) {
      const M = mesurer(sujet, m).slice(1), G = M.map(x => ({ ro: R0 + (1 - Math.abs(x.r)) * (R1 - R0), r: (etroit ? .62 : 1) * (9 + 13 * Math.sqrt(Math.min(4, x.ampleur))), l: L[x.id] * (etroit ? .55 : 1), h: etroit ? (Math.abs(x.r) < SEUIL ? 20 : 41) : 46, a: A[x.id] + (etroit ? 0 : Math.PI / 6) }))
      const P = placer(G, f), B = P.map((p, i) => boite(G[i], p, f)); P.forEach((p, i) => { A[M[i].id] = p.a }); n += 11; m0 += P.filter(p => p.muet).length
      for (let i = 0; i < 11; i++) for (let j = 0; j < i; j++) { const a = B[i], b = B[j]; if (!P[i].muet && !P[j].muet) assert.ok(Math.min(a[2], b[2]) <= Math.max(a[0], b[0]) || Math.min(a[3], b[3]) <= Math.max(a[1], b[1]), `${nom} ${sujet} ${m} : ${M[i].id} sur ${M[j].id}`) }
      proche(lien(sujet, M[0].id, centres[m]), M[0].r)
    }
  }
  console.log(nom, `${m0} étiquettes masquées sur ${n}`, `${((performance.now() - t0) / 12).toFixed(1)} ms par sujet`)
}
console.log('tout est juste')
