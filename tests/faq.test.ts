import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lire } from '../components/faq/lire.ts'
import { faq } from '../content/faq.ts'
import { routes } from '../content/routes.ts'

test('chaque réponse de la FAQ est complète, sans jeton oublié, et mène à une vraie page', () => {
  const Q = faq.niveaux.flatMap(n => n.questions)
  assert.equal(new Set(Q.map(q => q.id)).size, Q.length)
  for (const q of Q) {
    for (const l of ['fr', 'en'] as const) assert.doesNotMatch(lire(q.r[l], l), /[{}]|undefined|NaN/, `${q.id} ${l}`)
    if (q.vers) assert.ok(q.vers in routes, q.id)
  }
  assert.match(lire('{site}', 'fr'), /€/)
})
