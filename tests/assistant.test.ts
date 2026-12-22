import assert from 'node:assert/strict'
import { test } from 'node:test'
import { creerLien, lireLien } from '../lib/acompte.ts'
import { repondre } from '../lib/repondre.ts'

const cas: [string, 'fr' | 'en', string | null][] = [
  ['Vous êtes ouverts le samedi ?', 'fr', 'horaires'], ['C’est combien une révision complète ?', 'fr', 'tarifs'], ['Vous réparez les vélos électriques ?', 'fr', 'electrique'], ['Je peux louer un vélo pour la semaine ?', 'fr', 'location'],
  ['Il y a une garantie sur les réparations ?', 'fr', 'conditions'], ['Où se garer en voiture ?', 'fr', 'horaires'], ['Quel est le prix d’une crevaison ?', 'fr', 'tarifs'], ['Ma batterie a gonflé, vous la réparez ?', 'fr', 'electrique'],
  ['Are you open on Saturday?', 'en', 'horaires'], ['How much is a full service?', 'en', 'tarifs'], ['Do you repair electric bikes?', 'en', 'electrique'], ['Can I hire a bike for a week?', 'en', 'location'],
  ['Vous vendez des trottinettes ?', 'fr', null], ['Quelle est la capitale du Pérou ?', 'fr', null], ['', 'fr', null], ['Do you sell coffee?', 'en', null],
]
for (const [q, l, attendu] of cas) test(`« ${q} » → ${attendu ?? 'pas dans le dossier'}`, () => assert.equal(repondre(q, l)?.piece ?? null, attendu))

test('un lien d’acompte modifié ou expiré est refusé', () => {
  const a = { reference: 'RR-1', centimes: 45000, expire: 2000 }, u = new URLSearchParams(creerLien(a, 'x')), d = u.get('d')!, s = u.get('s')!
  assert.deepEqual(lireLien(d, s, 'x', 1000), a); assert.equal(lireLien(d, s, 'x', 3000), null); assert.equal(lireLien(d, s, 'autre', 1000), null); assert.equal(lireLien(d, s, '', 1000), null)
  assert.equal(lireLien(Buffer.from(JSON.stringify({ ...a, centimes: 100 })).toString('base64url'), s, 'x', 1000), null)
})
