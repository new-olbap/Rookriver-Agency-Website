import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { allure, contraste, demeler, lireAllure, version } from '../components/identite/trace.ts'
import * as identite from '../content/identite.ts'
import { RIVIERE, TOUR } from '../content/marque.ts'

test('la tour ne contient que des droites, la rivière que des courbes et deux bouts droits', () => {
  assert.equal(demeler(TOUR).courbes.length, 0)
  assert.equal(demeler(TOUR).droites.length, 20)
  assert.equal(demeler(RIVIERE).droites.length, 2)
})
test('les raccords S restent dans la même courbe', () => {
  const r = demeler('M3 6H21C1 2 3 4 5 6S7 8 9 10L0 0')
  assert.deepEqual(r.courbes, ['M21 6C1 2 3 4 5 6S7 8 9 10'])
  assert.deepEqual(r.droites, ['M3 6L21 6', 'M9 10L0 0'])
})
test('les deux allures partent de 0, arrivent à 1, et la rivière est toujours devant', () => {
  const t = allure(...lireAllure('cubic-bezier(.76, 0, .14, 1)')), r = allure(...lireAllure('cubic-bezier(.16, 1, .3, 1)'))
  for (const f of [t, r]) { assert.ok(f(0) < 1e-6); assert.ok(f(1) > 1 - 1e-6) }
  for (let i = 1; i < 10; i++) assert.ok(r(i / 10) > t(i / 10))
})
test('chaque couleur reçoit une version du logo lisible', () => {
  for (const c of identite.couleurs) assert.ok(contraste(c.hex, version(c.hex) === 'sombre' ? '#081714' : '#f4f8f6') > 4.5, c.nom)
  for (const f of identite.logos.fichiers) assert.ok(existsSync(new URL(`../public/marque/${f.f}.svg`, import.meta.url)), f.f)
})
