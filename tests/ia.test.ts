import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classer, heure, trier } from '../components/ia/calcul.ts'
import { dossier } from '../content/assistant.ts'
import { conversation, demandes, longTexte, questions } from '../content/ia.ts'
import { repondre } from '../lib/repondre.ts'

for (const l of ['fr', 'en'] as const) {
  test(`les questions prêtes trouvent le bon tiroir (${l})`, () => {
    assert.deepEqual(questions.map(q => repondre(q.dit[l], l)?.piece ?? null), ['horaires', 'electrique', 'conditions', null])
    assert.deepEqual(questions.slice(0, 3).map((q, i) => repondre(q.dit[l], l)!.phrases.includes([0, 2, 2][i])), [true, true, true])
  })
  test(`le résumé garde les décisions, pas le café (${l})`, () => {
    const r = classer(longTexte.phrases[l]), garde = r.flatMap((x, i) => x < 5 ? [i] : [])
    assert.deepEqual(garde, [2, 4, 6, 8, 10])
    assert.equal(new Set(r).size, r.length)
  })
}
test('le tri suit les critères', () => {
  const p = { urgence: 0, montant: 0, fidele: 0, attente: 0 }, premier = (x: object) => trier(demandes, { ...p, ...x })[0].d.id
  assert.equal(premier({ urgence: 1 }), 'chauffage'); assert.equal(premier({ montant: 2, urgence: 1 }), 'bains'); assert.equal(premier({ fidele: 1 }), 'entretien'); assert.equal(premier({ attente: 2, montant: 1 }), 'facture')
  assert.deepEqual(trier(demandes, p).map(x => x.d.id), demandes.map(d => d.id)); assert.equal(trier(demandes, p)[0].raison, null)
})
test('chaque source citée existe, et l’heure passe minuit', () => {
  for (const c of conversation) if (c.piece) assert.ok(dossier.find(d => d.id === c.piece)?.phrases[c.phrase!])
  assert.equal(heure(25.5, 'fr'), '1\u00a0h\u00a030'); assert.equal(heure(25.5, 'en'), '1:30\u00a0am'); assert.equal(heure(23.2, 'en'), '11:12\u00a0pm')
})
