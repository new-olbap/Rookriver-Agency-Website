import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lire, repond } from '../components/faq/lire.ts'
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
test('la recherche ignore accents, majuscules et apostrophes, et les mots proposés en exemple trouvent une réponse', () => {
  const Q = faq.niveaux.flatMap(n => n.questions), n = (mot: string, l: 'fr' | 'en') => Q.filter(q => repond(q, mot, l)).length
  for (const l of ['fr', 'en'] as const) for (const mot of faq.exemple[l].match(/\p{L}+/gu)!) assert.ok(n(mot, l), mot)
  assert.equal(n('DONNEES', 'fr'), n('données', 'fr')); assert.equal(n("d'avis", 'fr'), n('d’avis', 'fr')); assert.ok(n("d'avis", 'fr'))
  assert.equal(n('  ', 'fr'), Q.length); assert.equal(n('zzz', 'fr'), 0)
})
