import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_POINTES, POINTS_ONDE, decrire, j0, liquides, onde, regime, type Liquide } from '../components/labo/couronne/physique.ts'

test('J0 suit les valeurs tabulées', () => { for (const [x, y] of [[0, 1], [1, .7651977], [2.404826, 0], [5, -.1775968], [20, .1670247]]) assert.ok(Math.abs(j0(x) - y) < 1e-5, String(x)) })
test('la couronne dure environ un vingtième de seconde, et compte plus de pointes quand la tension de surface baisse', () => {
  const eau = regime(.55, 4.5, 'eau'), lait = regime(.55, 4.5, 'lait')
  assert.ok(Math.abs(2 * eau.tMax - .05) < .012); assert.ok(lait.N > eau.N)
  assert.ok(Math.abs(eau.R(.02) / eau.R(.005) - 2) < 1e-9, 'rayon en racine de t')
  assert.equal(regime(.1, 2, 'eau').eclat, 0, 'une petite goutte lente ne fait pas de pointes')
})
test('la cavité atteint sa profondeur, se referme, et les ondes ne créent pas d’eau', () => {
  const r = regime(.55, 4.5, 'eau'), a = new Float32Array(POINTS_ONDE * 4)
  assert.ok(Math.abs(r.centre(r.tFond) + r.creux) < 1e-6); assert.ok(Math.abs(r.centre(r.tRetour)) < r.creux * .1)
  onde(r, r.tFond, a); let v = 0, brut = 0; for (let i = 0; i < POINTS_ONDE; i++) { v += a[i * 4] * i; brut += Math.abs(a[i * 4]) * i }
  assert.ok(Math.abs(v) < brut * .02)
})
test('déterministe et sans valeur folle dans tous les réglages', () => {
  const u = new Float32Array(24), d = new Float32Array(MAX_POINTES * 16), u2 = new Float32Array(24), d2 = new Float32Array(MAX_POINTES * 16)
  for (const l of Object.keys(liquides) as Liquide[]) for (const h of [.1, .55, 1.2]) for (const D of [2, 4.5, 8]) { const r = regime(h, D, l); for (const t of [-.01, 0, .001, .01, .03, .08, .2, .5]) {
    decrire(r, t, 7, u, 0, d, 0); decrire(r, t, 7, u2, 0, d2, 0)
    assert.deepEqual(u, u2); assert.deepEqual(d, d2); assert.ok([...u, ...d].every(Number.isFinite), `${l} ${h} ${D} ${t}`); assert.ok(u[2] < 45 && u[3] < 45, `volume ${l} ${h} ${D} ${t}`)
  } }
})
