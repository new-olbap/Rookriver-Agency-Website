import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adresseTour, bornes, brief, ecrire, hauteurPrix, mini, prixHauteur, relire, reportesDe, resumer, saute, styleConseille, suggerer, tourVide, trou, type Tour } from '../components/configurateur/calcul.ts'
import { directions, fonctions, projets, type Direction, type IdFonction, type TypeProjet } from '../content/tarifs.ts'
import { chiffrer, choixVide, depuisAdresse, type Choix } from '../lib/prix.ts'

const F = [false, false, false, false, false, false]
test('le repère du bas ne ment jamais, celui du haut reste plausible pour le projet choisi', () => {
  const un = (o: Partial<Choix>, n = 1) => bornes({ ...choixVide, ...o }, F.map((_, i) => i <= n))
  for (const p of Object.keys(projets) as TypeProjet[]) {
    const [bas, haut] = un({ projets: [p] }), seul = chiffrer({ ...choixVide, projets: [p], pages: 1 }).cuivre
    assert.equal(bas, chiffrer({ ...choixVide, projets: [p], pages: 1, delai: 'souple' }).cuivre[0]); assert.ok(haut >= seul[1] && haut <= seul[1] * 5, `${p} : jusqu’à ${haut} pour un projet qui commence à ${seul[1]}`)
  }
  assert.ok(un({ projets: ['portfolio'], profil: 'particulier' })[1] < 3500)
})
test('chaque réponse plausible resserre les deux repères, sans jamais les écarter', () => {
  for (const p of Object.keys(projets) as TypeProjet[]) for (const d of (Object.keys(directions) as Direction[]).filter(d => directions[d].k <= 1.2)) {
    const c: Choix = { ...choixVide, projets: [p], direction: d, pages: 5, fonctions: suggerer({ choix: { ...choixVide, projets: [p] }, reportes: [] }).flatMap(x => x.ajout.fonctions ?? []).slice(0, 1) }
    let av = bornes({ ...c, projets: [] }, F)
    for (const n of [1, 2, 3, 5]) { const b = bornes(c, F.map((_, i) => i <= n)); assert.ok(b[0] >= av[0] && b[1] <= av[1], `${p} ${d} étape ${n} : ${b} hors de ${av}`); av = b }
    assert.deepEqual(av, chiffrer(c).cuivre)
  }
})
test('sans rien à dessiner, la question du style est sautée', () => {
  assert.ok(saute(2, { ...choixVide, projets: ['assistant', 'automatisation'] }) && !saute(2, { ...choixVide, projets: ['assistant', 'site'] }) && !saute(2, choixVide))
  assert.equal(trou({ ...tourVide, choix: { ...choixVide, projets: ['assistant'] }, fait: [true, true, false, false, false, false] }), 3)
})
test('trois tâches se lisent dans le résumé, le brief et le lien', () => {
  const c: Choix = { ...choixVide, projets: ['automatisation'], taches: 3 }, t: Tour = { ...tourVide, choix: c }, lien = 'https://exemple.fr/configurateur?' + adresseTour(t)
  assert.equal(resumer(c, chiffrer(c), 'fr'), 'Nous construirions 3 automatisations.')
  assert.deepEqual(depuisAdresse(adresseTour(t)), c)
  const b = brief(t, 'fr', lien, []); assert.match(b, /- 3 automatisations/); assert.match(b, /Une automatisation, c’est une seule tâche/); assert.ok(b.endsWith(`Rouvrir cette estimation en ligne\u00a0: ${lien}`), 'le brief dit ce qu’est son lien')
  assert.ok(!/trois pages/.test(b), 'rien à dire des pages quand rien ne se compte en pages')
})
test('l’échelle des prix se lit dans les deux sens', () => {
  for (const e of [400, 900, 2400, 12000, 60000]) assert.ok(Math.abs(prixHauteur(hauteurPrix(e)) - e) / e < .06, String(e))
  assert.ok(hauteurPrix(1) >= .5 && hauteurPrix(1e6) <= 8.9)
})
test('la tour sauvegardée se relit telle quelle, une sauvegarde abîmée est ignorée', () => {
  const t: Tour = { choix: { ...choixVide, profil: 'startup', projets: ['site'], pages: 7, direction: 'luxe', fonctions: ['ia'], budget: 5000 }, fait: [true, true, true, true, true, false], atteint: 5, reportes: ['troisd'], nom: 'Camille' }
  assert.deepEqual(relire(ecrire(t)), t)
  const sans: Tour = { ...tourVide, choix: { ...choixVide, profil: 'autre' }, fait: [true, false, false, false, false, false], atteint: 1 }
  assert.deepEqual(relire(ecrire(sans)), sans)
  for (const x of [null, '', '{', '{"q":3}', '{"q":"quoi=rien"}', '[]']) assert.equal(relire(x), null)
})
test('le résumé se lit comme une phrase, dans les deux langues', () => {
  const c: Choix = { ...choixVide, profil: 'independant', projets: ['site'], direction: 'editorial', fonctions: ['ia'] }, d = chiffrer(c)
  assert.equal(resumer(c, d, 'fr'), 'Vous êtes un indépendant. Nous construirions un site web (3\u00a0pages), dans un style éditorial. En plus\u00a0: assistant IA.')
  assert.equal(resumer(c, d, 'en'), 'You are a freelancer. We would build a website (3\u00a0pages), in an editorial style. On top of that: AI assistant.')
  assert.equal(mini('3D en temps réel'), '3D en temps réel')
})
test('le brief complet tient dans le champ du formulaire', () => {
  const t: Tour = { ...tourVide, nom: 'x'.repeat(80), choix: { ...choixVide, projets: Object.keys(projets) as TypeProjet[], fonctions: Object.keys(fonctions) as IdFonction[], budget: 90000 } }
  for (const l of ['fr', 'en'] as const) assert.ok(brief(t, l, 'https://exemple.fr/' + 'a'.repeat(400), ['mention']).length < 8000)
})
test('le lien partagé garde ce qui est mis de côté, jamais le nom', () => {
  const t: Tour = { ...tourVide, choix: { ...choixVide, projets: ['site'], fonctions: ['ia'] }, reportes: ['animations', 'troisd'], nom: 'Camille' }, q = adresseTour(t), c = depuisAdresse(q)!
  assert.deepEqual([c, reportesDe(q, c)], [t.choix, t.reportes]); assert.ok(!q.includes('Camille'))
  assert.deepEqual(reportesDe('quoi=site&avec=ia&tard=ia.nimporte', c), [])
})

test('les ajouts conseillés sont utiles, chiffrés, et ne dépassent jamais le budget', () => {
  const pour = (c: Partial<Choix>, reportes: IdFonction[] = []) => suggerer({ choix: { ...choixVide, ...c }, reportes })
  for (const p of Object.keys(projets) as TypeProjet[]) for (const profil of [null, 'particulier', 'entreprise', 'association'] as const) {
    const c: Choix = { ...choixVide, projets: [p], profil, direction: 'luxe' }, avant = chiffrer(c)
    for (const x of pour(c)) {
      assert.ok(!c.projets.includes(x.id as TypeProjet) && !x.ligne.compris, `${p} : ${x.id} déjà là`)
      const apres = chiffrer({ ...c, ...x.ajout })
      assert.ok(apres.lignes.length === avant.lignes.length + 1 || p === 'identite', `${p} : ${x.id} ajoute une ligne`)
      assert.ok(x.ligne.cuivre[1] + x.ligne.eau[1] > 0, `${p} : ${x.id} a un prix`)
    }
    assert.ok(pour(c).length <= 3)
  }
  const ids = (l: ReturnType<typeof suggerer>) => l.map(x => x.id)
  assert.deepEqual(ids(pour({ projets: ['boutique'], profil: 'entreprise' })), ['maintenance', 'seo', 'identite'])
  assert.ok(!ids(pour({ projets: ['site'] }, ['seo'])).includes('seo'), 'mis de côté : on n’insiste pas')
  assert.ok(!ids(pour({ projets: ['assistant'] })).some(x => x === 'seo' || x === 'cms'), 'rien de visuel pour un projet sans interface')
  const serre = chiffrer({ ...choixVide, projets: ['site'] }).cuivre[0]
  assert.ok(pour({ projets: ['site'], budget: serre }).every(x => x.ligne.cuivre[1] === 0), 'budget atteint : seulement ce qui ne coûte rien au départ')
})

test('un style est toujours proposé, et jamais « rien de tout ça »', () => {
  for (const p of Object.keys(projets) as TypeProjet[]) assert.notEqual(styleConseille({ ...choixVide, projets: [p] }), 'surmesure')
  assert.equal(styleConseille({ ...choixVide, projets: ['site'], profil: 'entreprise' }), 'corporate')
})
