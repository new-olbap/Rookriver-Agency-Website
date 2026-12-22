import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heures, plafond, supposer } from '../components/automatisations/calcul.ts'
import { creneaux, extraire, lireDate, lireMontant, traiter, trier } from '../components/automatisations/traiter.ts'
import { modeles, reglagesDepart as R } from '../content/automatisations.ts'
import { devisProjet } from '../lib/prix.ts'

const ici = new Date(2027, 2, 5, 10) // vendredi 5 mars 2027
const jma = (d: Date | null) => d && [d.getDate(), d.getMonth() + 1, d.getFullYear()].join('/')
const vide = { nom: '', message: '', budget: '', date: '' }

test('montants', () => {
  for (const [t, v] of [['3 500 €', 3500], ['3\u00a0500\u00a0€', 3500], ['€3,500', 3500], ['1.200,50 €', 1200.5], ['2k€', 2000], ['800 euros', 800], ['24 m² en bois', null], ['0 €', null], ['aucun', null]] as const) assert.equal(lireMontant(t), v, t)
})
test('dates', () => {
  for (const [t, v] of [['pour le 20 juin', '20/6/2027'], ['le 1er mars', '1/3/2028'], ['31 février', null], ['12/04/2027', '12/4/2027'], ['demain', '6/3/2027'], ['vendredi', '12/3/2027'], ['lundi prochain', '8/3/2027'], ['2027-04-01', '1/4/2027'], ['24 m²', null]] as const) assert.equal(jma(lireDate(t, 'fr', ici)), v, t)
  assert.equal(jma(lireDate('by June 20th', 'en', ici)), '20/6/2027'); assert.equal(jma(lireDate('on 3rd of May', 'en', ici)), '3/5/2027')
})
test('le téléphone n’est pas pris pour un montant', () => {
  const i = extraire({ ...vide, message: 'Rappelez le 06 39 98 12 34 € merci, a.b@example.com' }, 'fr', ici)
  assert.deepEqual([i.telephone, i.montant, i.email], ['06 39 98 12 34', null, 'a.b@example.com'])
})
test('tri : le sujet, puis la main à un humain', () => {
  assert.equal(trier('Combien coûte une visite, quel prix ?').categorie, 'prix')
  assert.equal(trier('La chaudière est en panne').categorie, 'panne')
  assert.equal(trier('Merci pour tout').categorie, 'autre')
})
test('les trois exemples, dans les deux langues', () => {
  for (const l of ['fr', 'en'] as const) {
    const [a, b, c] = modeles.map(m => traiter(m.demande[l], R, l, ici))
    assert.deepEqual([a.tri.categorie, a.infos.montant, jma(a.infos.date), a.tri.prioritaire], ['prix', 3500, '20/6/2027', true], l)
    assert.ok(a.infos.telephone && a.infos.email && a.creneaux.length === 3)
    assert.deepEqual([b.tri.categorie, b.tri.prioritaire, b.tableau.prevenu], ['panne', true, true], l)
    assert.deepEqual([c.tri.categorie, c.creneaux.length, c.tableau.prevenu, c.temps], ['autre', 0, true, 4], l)
  }
})
test('un réglage change le résultat', () => {
  const d = modeles[0].demande.fr
  assert.equal(traiter(d, { ...R, seuil: 5000 }, 'fr', ici).tri.prioritaire, false)
  assert.notEqual(traiter(d, { ...R, ton: 'direct' }, 'fr', ici).courriel, traiter(d, R, 'fr', ici).courriel)
  assert.equal(traiter(d, { ...R, alerte: 'jamais' }, 'fr', ici).tableau.prevenu, false)
  assert.equal(traiter(d, { ...R, main: 1 }, 'fr', ici).temps, 0)
})
test('créneaux : jours ouvrés, dans l’ordre, avant la date quand c’est possible', () => {
  for (const [lim, presse] of [[null, false], [new Date(2027, 2, 9, 12), true], [new Date(2027, 2, 6, 12), true]] as const) {
    const c = creneaux(ici, lim, 60, presse)
    assert.equal(c.length, 3); assert.ok(c.every((d, i) => d > ici && d.getDay() % 6 && (!i || d > c[i - 1])))
  }
})
test('hypothèses : la prudente ne fait jamais mieux que l’ambitieuse', () => {
  const d = devisProjet('automatisation'), s = { repetitions: 30, minutes: 4, personnes: 1, taux: 25, part: .85 }
  const [p, m, a] = (['prudente', 'moyenne', 'ambitieuse'] as const).map(h => supposer(s, h, d))
  assert.ok(p.r.gainAn1 < m.r.gainAn1 && m.r.gainAn1 < a.r.gainAn1); assert.equal(p.e.cuivre, d.cuivre[1]); assert.ok(a.e.part <= .95)
  assert.equal(supposer({ ...s, repetitions: 1, minutes: 1 }, 'moyenne', d).avis, 'jamais')
})
test('écriture des heures', () => {
  assert.equal(heures(1.7, 'fr'), '1\u00a0h\u00a042'); assert.equal(heures(.5, 'fr'), '30\u00a0min'); assert.equal(heures(76.5, 'en'), '77\u00a0hours'); assert.equal(heures(9.999, 'fr'), '10\u00a0h')
  assert.equal(plafond(2510), 3000); assert.equal(plafond(0), 1)
})
