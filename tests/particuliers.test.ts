import assert from 'node:assert/strict'
import { test } from 'node:test'
import { choixDe, lireAdresse, places, ranger, retrouver, SOIR } from '../components/particuliers/calcul.ts'
import { ids, projets } from '../content/particuliers.ts'
import { chiffrer, depuisAdresse, versAdresse } from '../lib/prix.ts'

const cas: [string, string | null][] = [
  ['un site pour notre mariage', 'evenement/mariage'], ['a website for our wedding', 'evenement/mariage'], ['Je suis photographe, je veux montrer mes photos', 'travail/photo'], ['mon CV pour trouver un emploi', 'emploi/cv'],
  ['une page pour mon projet étudiant', 'travail/etudiant'], ['un blog de recettes', 'travail/blog'], ['Un CADEAU pour ma grand-mère', 'idee/cadeau'], ['je veux un assistant personnel', 'temps/assistant'], ['organiser ma semaine', 'temps/organisation'],
  ['vendre mes savons faits main', 'vente/quelques'], ['je donne des cours de yoga', 'activite/cours'], ['I am a painter, my artwork needs a home', 'travail/oeuvres'], ['an invitation for a birthday party', 'evenement/fete'], ['ma chaîne YouTube', 'travail/createur'],
  ['bzzz', null], ['', null], ['j’ai mal au dos', null],
]
for (const [q, attendu] of cas) test(`« ${q} » → ${attendu ?? 'inconnu'}`, () => { const v = retrouver(q); assert.equal(v && `${v.projet}/${v.cas}`, attendu) })

test('chaque variante a un prix, et le configurateur la relit à l’identique', () => {
  for (const projet of ids) for (const c of projets[projet].cas) {
    const choix = choixDe({ projet, cas: c.id }), d = chiffrer(choix)
    assert.ok(d.cuivre[0] > 0 && d.semaines[0] > 0, c.id); assert.deepEqual(depuisAdresse(versAdresse(choix)), choix)
  }
})
test('une adresse fausse ramène au départ', () => {
  assert.deepEqual(lireAdresse({ projet: 'toString', cas: 'x' }), { projet: 'travail', cas: 'photo' }); assert.deepEqual(lireAdresse({ projet: 'temps', cas: 'photo' }), { projet: 'temps', cas: 'organisation' })
  assert.deepEqual(lireAdresse({ mots: 'mon mariage' }), { projet: 'evenement', cas: 'mariage' })
})
test('la semaine respecte les échéances et les soirées', () => {
  const T = [[60, 2], [20, 1], [45, 4], [30, 3], [45, 4], [15, 0], [90, 0], [200, 4]].map(([m, j], id) => ({ id, t: '', m, j })), { jours, reste } = ranger(T)
  jours.forEach((J, d) => { assert.ok(J.reduce((a, x) => a + x.m, 0) <= SOIR); assert.ok(J.every(x => d <= x.j)) })
  assert.equal(jours.flat().length + reste.length, T.length); assert.ok(reste.some(x => x.m === 200))
})
test('la tour choisie pousse ses voisines sans sortir de la table', () => {
  for (let i = 0; i < 7; i++) { const P = places(i); assert.ok(P[0] > 0 && P[6] < 100); assert.ok(P.every((x, k) => !k || x > P[k - 1])) }
})
