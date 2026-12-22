import assert from 'node:assert/strict'
import test from 'node:test'
import { creneaux, jours } from './creneaux.ts'

test('quatorze jours de suite, fermé lundi et mardi, même en changeant de mois', () => {
  const J = jours(new Date(2026, 1, 20))
  assert.equal(J.length, 14); assert.equal(J.filter(j => !j.ouvert).length, 4); assert.equal(J[9].date.getMonth(), 2)
})
test('aujourd’hui, un créneau passé n’est jamais libre', () => {
  const m = new Date(2026, 3, 16, 13, 10)
  assert.ok(creneaux(m, 2, m).every(c => c.h > 13.1 || !c.libre)); assert.ok(creneaux(m, 2, m).some(c => c.libre))
})
