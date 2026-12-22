import assert from 'node:assert/strict'
import { test } from 'node:test'
import { barres, completer, depart, DERNIERE, dureeHeures, journal, lireMetier, manque, moment, pris, tableConvient } from '../components/professionnels/moteur.ts'
import { ids, metiers } from '../content/professionnels.ts'
import { chiffrer, choixVide } from '../lib/prix.ts'

const jouer = (m: (typeof ids)[number], lang: 'fr' | 'en', debut = depart(m)) => { let r = debut; for (let e = 0; e <= DERNIERE; e++) { r = completer(m, e, r, lang); assert.equal(manque(m, e, r), null, `${m} ${e}`) } return r }

test('les douze métiers se jouent jusqu’au bout, dans les deux langues, sans trou dans les phrases', () => {
  for (const m of ids) for (const lang of ['fr', 'en'] as const) for (const presence of ['oui', 'non'] as const) {
    const r = { ...jouer(m, lang), presence }, J = journal(m, DERNIERE, r, lang)
    assert.equal(J.length, DERNIERE + 1)
    for (const f of J.flat()) assert.ok(!/[{}]|undefined|NaN/.test(f.texte), `${m} : ${f.texte}`)
    assert.equal(new Set(J.flat().map(f => f.cle)).size, J.flat().length)
  }
})
test('un prix existe pour chaque métier', () => { for (const m of ids) assert.ok(chiffrer({ ...choixVide, ...metiers[m].prix, projets: [m === 'ecommerce' ? 'boutique' : 'site'] }).cuivre[0] > 0) })
test('chaque jour garde des créneaux libres', () => { for (const j of [0, 1, 2]) assert.ok([0, 1, 2, 3].filter(c => !pris(j, c)).length >= 2) })
test('au restaurant, la table choisie est libre et assez grande', () => {
  for (let n = 1; n <= 6; n++) for (let jour = 0; jour < 3; jour++) { const r = completer('restaurant', 1, { ...depart('restaurant'), n, jour }, 'fr'); assert.ok(tableConvient(r, r.table!), `${n} ${jour}`) }
  assert.equal(manque('restaurant', 1, { ...depart('restaurant'), creneau: 1 }), 'table')
  assert.equal(manque('hotel', 1, depart('hotel')), 'creneau')
  assert.equal(manque('hotel', 2, { ...depart('hotel'), nom: '   ' }), 'nom')
})
test('annuler rend la place et n’ajoute rien au tableau', () => {
  const r = jouer('restaurant', 'fr'), non = { ...r, presence: 'non' as const }
  assert.equal(barres('restaurant', r).reduce((a, b) => a + b.plus, 0), 2); assert.equal(barres('restaurant', non).reduce((a, b) => a + b.plus, 0), 0)
  assert.ok(journal('restaurant', DERNIERE, non, 'fr').flat().some(f => f.cle === 'annule')); assert.equal(journal('restaurant', DERNIERE, non, 'fr').flat().filter(f => f.vous).length, 0)
})
test('dates, durées et adresse', () => {
  assert.equal(moment('hotel', 4, { ...depart('hotel'), jour: 0 }, 'fr').jour, 'mercredi'); assert.equal(moment('artisan', 6, { ...depart('artisan'), jour: 2 }, 'fr').jour, 'dimanche')
  assert.equal(dureeHeures(1.575, 'fr'), '1\u00a0h\u00a035'); assert.equal(dureeHeures(.5, 'fr'), '30\u00a0min')
  assert.equal(dureeHeures(1.575, 'en'), '1\u00a0hr\u00a035\u00a0min'); assert.equal(dureeHeures(2, 'en'), '2\u00a0hr')
  assert.equal(lireMetier('?metier=hotel'), 'hotel'); assert.equal(lireMetier('?metier=<x>'), 'restaurant')
})
