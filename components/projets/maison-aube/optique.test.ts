import assert from 'node:assert/strict'
import test from 'node:test'
import { heureSous, lumieres, ORDRE, projeter } from './optique.ts'

test('l’ombre posée sur un chiffre du cadran donne l’heure de ce chiffre', () => {
  for (const n of ['l', 'h'] as const) for (let h = 6; h < 23; h++) {
    const a = (h - 13) * Math.PI / 12, [u, v] = projeter(n, -Math.sin(a) * .25, .08 - Math.cos(a) * .25)
    assert.ok(Math.abs(heureSous(n, u, v)! - h) < 1e-6)
  }
})
test('chaque soleil est chargé une fois, et les lumières existent toute la journée', () => {
  assert.deepEqual([...ORDRE].sort((a, b) => a - b), Array.from({ length: 41 }, (_, i) => i))
  for (let h = 4; h < 28; h += .25) assert.ok(Object.values(lumieres(h)).flat().every(Number.isFinite))
})
