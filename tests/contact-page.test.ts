import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fautes, fichiersBons, parcours, phrases, prenom, resumer, suivante, texteLettre, vide, type Valeurs } from '../components/contact/lettre.ts'
import { Onde2D } from '../components/contact/onde2d.ts'
import { choixVide } from '../lib/prix.ts'

const v = (o: Partial<Valeurs>): Valeurs => ({ ...vide, ...o })
test('une question ne demande ni budget ni date, un projet oui', () => {
  const p = (sujet: string, reponse = '') => parcours({ sujet, reponse })
  assert.ok(!p('question').includes('budget')); assert.ok(p('projet').includes('budget') && p('projet').includes('date'))
  assert.deepEqual(p('toString'), p('projet')); assert.equal(p('')[0], 'sujet', 'le chemin court se choisit dès la première question')
  assert.ok(p('question', 'courriel').includes('courriel') && p('question', 'visio').includes('courriel') && !p('question', 'telephone').includes('courriel'))
})
test('la question suivante est la première sans réponse, puis la relecture', () => {
  assert.equal(suivante(v({ sujet: 'question' }), ['nom', 'sujet']), 'description')
  assert.equal(suivante(v({ sujet: 'question' }), parcours(v({ sujet: 'question' }))), 'fin')
  assert.equal(suivante(v({ sujet: 'projet' }), parcours(v({ sujet: 'question' }))), 'budget') // changer d'avis fait revenir les questions qui manquent
})
test('chaque champ donne sa faute, même quand un autre est faux', () => {
  assert.deepEqual(fautes(v({ reponse: 'telephone', telephone: '06' })), { nom: 'nom', sujet: 'sujet', description: 'description', telephone: 'telephone' })
  assert.deepEqual(fautes(v({ reponse: 'telephone', telephone: '06 11 22 33 44', courriel: 'jo@' }), ['courriel', 'telephone']), { courriel: 'courriel' }, 'un e-mail facultatif reste vérifié')
  assert.deepEqual(fautes(vide, ['courriel']), { courriel: 'courriel' })
  assert.deepEqual(fautes(v({ nom: 'Jo', sujet: 'devis', description: 'Un site pour mon atelier.', courriel: 'jo@exemple.fr' })), {})
  assert.deepEqual(fautes(vide, ['budget']), {})
})
test('la lettre ne contient que ce qui est répondu', () => {
  assert.equal(texteLettre(v({ nom: ' Camille ', sujet: 'devis' }), 'fr'), 'Bonjour, je m’appelle Camille.\nJe voudrais un devis.')
  assert.match(phrases(v({ date: '2031-03-12' }), 'fr').find(p => p.champ === 'date')!.mot, /12 mars 2031/)
  assert.equal(phrases(v({ reponse: 'telephone', telephone: '06 11' }), 'en').find(p => p.champ === 'reponse')!.mot, 'by phone, on 06 11')
  assert.equal(prenom('  Camille Martin '), 'Camille')
})
test('le résumé joint porte la mention d’estimation', () => assert.match(resumer({ ...choixVide, projets: ['site'] }, 'fr'), /Total, une fois\u00a0: de [^]*Estimation indicative/))
test('quatre fichiers ou un .exe sont refusés', () => {
  const f = (name: string, size = 10) => ({ name, size })
  assert.ok(fichiersBons([f('a.PDF')])); assert.ok(!fichiersBons([f('a.exe')])); assert.ok(!fichiersBons([1, 2, 3, 4].map(i => f(i + '.pdf')))); assert.ok(!fichiersBons([f('a.pdf', 5e6)]))
})
test('une goutte fait un rond, puis l’eau se calme', () => {
  const o = new Onde2D(81, 81), energie = () => o.h.reduce((n, x) => n + x * x, 0)
  o.toucher(40, 40, 1); for (let i = 0; i < 30; i++) o.pas()
  const e = energie(); assert.ok(e > 0 && Math.abs(o.lire(52, 40) - o.lire(40, 52)) < 1e-5 && Math.abs(o.lire(52, 40)) > 1e-3)
  for (let i = 0; i < 1500; i++) o.pas(); assert.ok(energie() < e * .01)
})
