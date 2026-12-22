import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pente } from './lentille.ts'
import { R, suivreRayon } from './tache.ts'

// node --test components/projets/eclat/tache.test.ts
test('un point taillé envoie son rayon au bon endroit, et seulement quand la lampe est à sa place', () => {
  const s = [-3, 12, -11] as const
  for (const [x, y, tx, tz] of [[0, 4, 1, 8], [-1.2, 2.6, -4.5, 5], [1.3, 6.2, 7, 11.5]]) {
    const [p, q] = pente(x, y, 2.1, s, tx, tz)
    assert.ok(suivreRayon(s, 2.1, x, y, p, q) > 0)
    assert.ok(Math.hypot(R[2] - tx, R[3] - tz) < .05, `${R[2]} ${R[3]}`)
    assert.ok(!suivreRayon([2, 9, -11], 2.1, x, y, p, q) || Math.hypot(R[2] - tx, R[3] - tz) > 1)
  }
})
