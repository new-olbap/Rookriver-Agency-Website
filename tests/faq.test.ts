import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chercher, lire } from '../components/faq/lire.ts'
import { faq } from '../content/faq.ts'
import { routes } from '../content/routes.ts'
import { chiffrer, choixVide, devisProjet, fourchette } from '../lib/prix.ts'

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
  const Q = faq.niveaux.flatMap(n => n.questions), n = (mot: string, l: 'fr' | 'en') => chercher(Q, mot, l).length
  for (const l of ['fr', 'en'] as const) for (const mot of faq.exemple[l].match(/\p{L}+/gu)!) assert.ok(n(mot, l), mot)
  assert.equal(n('DONNEES', 'fr'), n('données', 'fr')); assert.equal(n("d'avis", 'fr'), n('d’avis', 'fr')); assert.ok(n("d'avis", 'fr'))
  assert.equal(n('  ', 'fr'), Q.length); assert.equal(n('zzz', 'fr'), 0)
})
test('la recherche comprend une phrase entière, le féminin et le pluriel', () => {
  const Q = faq.niveaux.flatMap(n => n.questions), ids = (mot: string, l: 'fr' | 'en') => chercher(Q, mot, l).map(q => q.id)
  for (const [l, mot, id] of [['fr', 'changer mes photos', 'modifier'], ['fr', 'étudiante', 'particuliers'], ['fr', 'langues', 'langues'], ['fr', 'à qui je parle', 'interlocuteur'], ['fr', 'comment changer les photos', 'modifier'], ['fr', 'accessibilité', 'accessibilite'], ['fr', 'sécurité', 'donnees'],
    ['en', 'change my photos', 'modifier'], ['en', 'languages', 'langues'], ['en', 'who will I talk to', 'interlocuteur'], ['en', 'accessibility', 'accessibilite'], ['en', 'security', 'donnees'], ['en', 'hosting country', 'donnees'], ['en', 'does it work with WordPress', 'modifier']] as const) assert.ok(ids(mot, l).includes(id), `${mot} : ${ids(mot, l)}`)
  assert.ok(ids('changer mes photos', 'fr').length < 3)
})
test('les prix de la FAQ sont arrondis comme sur les autres pages', () => {
  assert.equal(lire('{hebergement}', 'fr'), fourchette(devisProjet('site').eau, 'fr'))
  assert.equal(lire('{maintenance}', 'en'), fourchette(chiffrer({ ...choixVide, projets: ['site'], fonctions: ['maintenance'] }).lignes.find(l => l.id === 'maintenance')!.eau, 'en'))
})
