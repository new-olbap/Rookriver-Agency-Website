import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adresse, carreaux, courriel, encreSur } from '../components/sites/outils.ts'
import * as textes from '../content/sites.ts'

test('l’encre posée sur une couleur reste lisible', () => {
  assert.equal(encreSur('#ffffff'), '#101010'); assert.equal(encreSur('#000000'), '#ffffff'); assert.equal(encreSur('#ffb800'), '#101010'); assert.equal(encreSur('#12507a'), '#ffffff')
})
test('l’adresse d’exemple est propre, même avec un nom vide ou bizarre', () => {
  assert.equal(adresse('Chez Odile'), 'chez-odile.example'); assert.equal(adresse('L’Été & Co !'), 'l-ete-co.example'); assert.equal(adresse('  '), 'votre-site.example'); assert.equal(adresse('日本'), 'votre-site.example')
})
test('les carreaux couvrent la pièce, chutes comprises', () => {
  assert.equal(carreaux(3, 3), 110); assert.equal(carreaux(3.1, 3), 121); assert.ok(carreaux(1, 1) >= 16)
})
test('l’e-mail refuse ce qui ne peut pas marcher', () => {
  assert.ok(courriel(' a@b.fr ')); for (const x of ['', 'a', 'a@b', 'a b@c.fr', '@b.fr']) assert.ok(!courriel(x), x)
})
test('tous les textes existent en deux langues, avec la bonne typographie', () => {
  const voir = (o: unknown, chemin: string) => {
    if (!o || typeof o !== 'object') return
    if ('fr' in o && 'en' in o) {
      const plat = (x: unknown) => [x].flat(3) as string[]
      assert.equal(plat(o.fr).length, plat(o.en).length, chemin)
      for (const t of [...plat(o.fr), ...plat(o.en)]) assert.ok(!t.includes('\u2014') && !t.includes("'"), `${chemin} : ${t}`)
      for (const t of plat(o.fr)) assert.ok(!/ [:;?!»]|« /.test(t), `espace insécable, ${chemin} : ${t}`)
    } else for (const [k, v] of Object.entries(o)) voir(v, `${chemin}.${k}`)
  }
  voir(textes, 'sites')
})
