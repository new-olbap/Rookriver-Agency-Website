import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cours, manque } from '../components/studio/cours.ts'
import * as studio from '../content/studio-page.ts'

test('la rivière passe par chaque ouverture, en une seule courbe', () => {
  const d = cours([[10, 0], [90, 100], [20, 300]])
  assert.equal(d.match(/M/g)?.length, 1)
  assert.equal(d.match(/C/g)?.length, 2)
  assert.match(d, /90 100C90 204 20 196 20 300$/)
  assert.equal(cours([]), '')
})
test('la berge du visiteur donne une réponse à chaque position', () => {
  assert.deepEqual([0, .33, .34, .5, .67, 1].map(manque), [0, 0, 1, 1, 2, 2])
  assert.equal(studio.choix.reponses.length, 3)
})
test('les textes du studio existent dans les deux langues, sans tiret cadratin', () => {
  const lire = (o: unknown): void => {
    if (typeof o === 'string') return assert.doesNotMatch(o, /—/)
    if (!o || typeof o !== 'object') return
    if ('fr' in o || 'en' in o) assert.ok('fr' in o && 'en' in o && o.fr && o.en, JSON.stringify(o))
    Object.values(o).forEach(lire)
  }
  lire(studio)
})
