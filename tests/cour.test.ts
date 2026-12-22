import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fabriquer, glisser, resoudre } from '../lib/cour.ts'

test('deux cents cours : toutes faisables, et la solution annoncée mène à la source', () => {
  for (let g = 0; g < 200; g++) {
    const c = fabriquer(g), k = resoudre(c)!
    assert.ok(k.length >= 5 && k.length <= 8, `graine ${g} : ${k.length} coups`)
    assert.equal(k.reduce((p, s) => glisser(c, p, s), c.depart), c.source)
    assert.ok(!c.pierres.has(c.depart) && !c.pierres.has(c.source))
  }
})
test('la tour s’arrête devant une pierre, au bord et sur la source', () => {
  const c = { pierres: new Set([3]), depart: 0, source: 16 }
  assert.equal(glisser(c, 0, 1), 2); assert.equal(glisser(c, 0, 0), 0); assert.equal(glisser(c, 0, 2), 16); assert.equal(glisser(c, 16, 2), 56)
  assert.equal(resoudre({ pierres: new Set([1, 8]), depart: 0, source: 9 }), null)
})
