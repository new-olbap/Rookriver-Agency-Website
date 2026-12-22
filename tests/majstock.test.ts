import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alerte, code128, comparer, csv, fournisseur, nature, quantite } from '../components/projets/majstock/moteur.ts'
import { phrase } from '../components/projets/majstock/phrases.ts'

const avec = (i: number, m: Partial<(typeof fournisseur)[number]>) => comparer(fournisseur.map((l, j) => j === i ? { ...l, ...m } : l))
const r = comparer(fournisseur)
test('le jeu de démonstration donne le résultat de l’outil réel', () => {
  assert.equal(r.changements.length, 9); assert.equal(r.inchanges, 3)
  assert.deepEqual(r.exclus.map(e => e.reference), ['MN-6402-TE', 'MN-6402-SA'])
  assert.deepEqual(r.absents, ['MN-2207', 'CAR-01', 'SAV-02', 'AFF-03'])
  assert.deepEqual(r.inconnus, ['MN-1200', 'MN-1201', 'MN-4450', 'MN-4451', 'MN-8211', 'MN-8212'])
  assert.deepEqual(r.changements.filter(c => c.alerte).map(c => [c.sku, c.actuel, c.nouveau, c.alerte]), [['MN-7720-EC', '3', 35, 'hausse'], ['MN-9001', '120', 12, 'baisse']])
  assert.deepEqual(r.changements.filter(c => c.nature).map(c => [c.sku, c.nature]), [['MN-8206-RO', 'rupture'], ['MN-8206-VE', 'retour']])
})
test('les phrases sont celles de l’outil', () => {
  assert.equal(phrase(r.sorts[8], 'fr'), 'Quantité invalide «\u00a0sur commande\u00a0» (nombre entier positif attendu)')
  assert.equal(phrase(r.sorts[9], 'fr'), 'Référence en double dans le fichier fournisseur (lignes 11, 16)')
})
test('quantités, natures et alertes', () => {
  assert.deepEqual(['1 200', '1\u202f200', '6,0', '4.', '4,5', '-3', '', 'sur commande'].map(quantite), [1200, 1200, 6, 4, null, null, null, null])
  assert.equal(nature('6', 0), 'rupture'); assert.equal(nature('0', 12), 'retour'); assert.equal(alerte('0', 500), ''); assert.equal(alerte('2', 10), '')
})
test('corriger une étiquette change la route', () => {
  assert.equal(avec(0, { qte: '0' }).sorts[0].route, 'boutique'); assert.equal(avec(0, { qte: 'sur commande' }).sorts[0].route, 'cote')
  const d = avec(0, { ref: 'mn-5510' }); assert.equal(d.sorts[0].route, 'cote'); assert.equal(d.sorts[3].route, 'cote'); assert.ok(d.absents.includes('MN-8206-BL'))
  assert.equal(avec(15, { ref: 'MN-2207' }).sorts[15].route, 'boutique')
})
test('le CSV garde les 23 colonnes et n’écrit que les changements acceptés', () => {
  const l = csv(r, new Set(['MN-5510'])).trimEnd().split('\n')
  assert.equal(l.length, 9); assert.ok(l.every(x => x.split(',').length === 23))
  assert.equal(l[1], 'tasse-ewan,Tasse Ewan en grès,Couleur,Rose,,,,,MN-8206-RO,,,Boutique,,0,0,0,6,6,0,,,,')
})
test('le code-barres est un Code 128 valide', () => {
  const { d, l } = code128('MN-9001'); assert.equal(l, 11 * 9 + 13) // départ + 7 signes + contrôle, puis l'arrêt
  assert.equal(d.match(/M/g)!.length, 3 * 9 + 4)
})
