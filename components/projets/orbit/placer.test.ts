import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boite, placer, type Boite, type Cadre, type Goutte } from './placer.ts'

const cadre: Cadre = { x: 0, y: 0, l: 1200, h: 800, cx: 600, cy: 400, soleil: 90, textes: [], cotes: [1, -1] }
const croise = (a: Boite, b: Boite) => Math.min(a[2], b[2]) > Math.max(a[0], b[0]) && Math.min(a[3], b[3]) > Math.max(a[1], b[1])

test('onze gouttes partent du même angle : aucune étiquette n’en recouvre une autre', () => {
  // un tour complet d'écart, c'est le même angle : la répartition doit le savoir
  const G: Goutte[] = Array.from({ length: 11 }, (_, i) => ({ ro: 140 + i * 20, r: 10, l: 110, h: 24, a: (i % 2) * 2 * Math.PI }))
  const P = placer(G, cadre), B = P.map((p, i) => boite(G[i], p, cadre))
  assert.deepEqual(P.filter(p => p.muet), [])
  B.forEach((a, i) => B.slice(i + 1).forEach((b, j) => assert.ok(!croise(a, b), `${i} et ${i + j + 1}`)))
  assert.deepEqual(placer(G.map(g => ({ ...g, a: 0 })), cadre).map(p => p.cote), P.map(p => p.cote))
})

test('téléphone court : une goutte dont le nom ne tient pas ne se pose pas sur celui d’une autre', () => {
  const f: Cadre = { x: 10, y: 137, l: 370, h: 220, cx: 195, cy: 327, soleil: 70, textes: [], cotes: [1, -1, 2, -2] }
  const G: Goutte[] = Array.from({ length: 11 }, (_, i) => ({ ro: 96 + i * 6.5, r: 16 - i * .8, l: 84, h: 38, a: -Math.PI * ((i * 5 % 12) + .5) / 12 }))
  const P = placer(G, f), B = P.map((p, i) => boite(G[i], p, f)), muettes = P.flatMap((p, i) => p.muet ? [i] : []), nommees = P.flatMap((p, i) => p.muet ? [] : [i])
  assert.ok(muettes.length && !P[0].muet) // il n'y a pas la place pour tous, mais le plus fort garde toujours son nom
  for (const i of muettes) for (const j of nommees) assert.ok(!croise(B[i], B[j]), `${i} couvre ${j}`)
})
