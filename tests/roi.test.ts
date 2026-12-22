import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculerRoi, SEMAINES, vases } from '../lib/roi.ts'

const e = { repetitions: 10, minutes: 6, personnes: 2, taux: 30, part: .5, cuivre: 900, eau: 20 }
test('10 fois 6 minutes à deux, à moitié automatisé : une heure par semaine', () => {
  const r = calculerRoi(e)
  assert.equal(r.passees, 2); assert.equal(r.semaine, 1); assert.equal(r.an, SEMAINES); assert.equal(r.valeur, SEMAINES * 30)
  assert.equal(r.coutAn, 1140); assert.equal(r.gainAn1, 210); assert.ok(Math.abs(r.pointMort! - 900 / (112.5 - 20)) < 1e-9)
})
test('rien à gagner : pas de point mort inventé', () => {
  const r = calculerRoi({ ...e, repetitions: 0 }); assert.equal(r.pointMort, null); assert.ok(r.gainAn1 < 0)
  assert.equal(calculerRoi({ ...e, cuivre: 0, eau: 0 }).roi, null)
})
test('les vases se croisent au point mort', () => {
  const p = calculerRoi(e).pointMort!, v = vases(e); const avant = v[Math.floor(p)], apres = v[Math.ceil(p)]
  assert.ok(avant.rendu <= avant.verse && apres.rendu >= apres.verse)
})
