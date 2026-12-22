import assert from 'node:assert/strict'
import { test } from 'node:test'
import { autonomie } from './autonomie.ts'

test('plus vite, moins loin, et la batterie se vide exactement', () => {
  const lent = autonomie(120), vite = autonomie(500)
  assert.ok(lent.km > vite.km && vite.km > 100 && lent.km < 2000)
  assert.ok(Math.abs(vite.kw * vite.heures - 140) < 1e-9)
  assert.ok(Number.isFinite(autonomie(0).km))
})
