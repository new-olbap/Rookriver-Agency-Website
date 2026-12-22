import assert from 'node:assert/strict'
import { test } from 'node:test'
import { directions, fonctions, offres, projets, type IdFonction, type TypeProjet } from '../content/tarifs.ts'
import { arrondir, chiffrer, choixVide, depuisAdresse, devisOffre, euros, fourchette, tenir, versAdresse, type Choix } from '../lib/prix.ts'

const c = (o: Partial<Choix>): Choix => ({ ...choixVide, ...o })
test('un site d’une page coûte sa base, rien de plus', () => {
  const d = chiffrer(c({ projets: ['site'], pages: 1 }))
  assert.deepEqual(d.cuivre, [690, 1100]); assert.deepEqual(d.eau, [5, 25]); assert.equal(d.offre, 'essentiel')
})
test('toute combinaison donne une fourchette saine, et ajouter coûte toujours au moins autant', () => {
  for (const p of Object.keys(projets) as TypeProjet[]) for (const dir of Object.keys(directions) as (keyof typeof directions)[]) {
    const base = chiffrer(c({ projets: [p], direction: dir }))
    assert.ok(base.cuivre[0] > 0 && base.cuivre[0] < base.cuivre[1] && base.semaines[0] <= base.semaines[1], `${p} ${dir}`)
    for (const f of Object.keys(fonctions) as IdFonction[]) {
      const d = chiffrer(c({ projets: [p], direction: dir, fonctions: [f] }))
      assert.ok(d.cuivre[0] >= base.cuivre[0] && d.cuivre[1] >= base.cuivre[1] && d.eau[1] >= base.eau[1], `${p} + ${f}`)
    }
  }
})
test('ce qui est déjà compris n’est pas compté deux fois', () => {
  const sans = chiffrer(c({ projets: ['boutique'] })), avec = chiffrer(c({ projets: ['boutique'], fonctions: ['paiement'] }))
  assert.deepEqual(avec.cuivre, sans.cuivre); assert.equal(avec.lignes.find(l => l.id === 'paiement')?.compris, true)
})
test('une fonction sans interface est ignorée pour une automatisation seule', () => {
  assert.deepEqual(chiffrer(c({ projets: ['automatisation'], fonctions: ['troisd', 'seo'] })).cuivre, chiffrer(c({ projets: ['automatisation'] })).cuivre)
})
test('deux projets ensemble coûtent moins que séparés, un doublon ne compte pas', () => {
  const a = chiffrer(c({ projets: ['site'] })), b = chiffrer(c({ projets: ['identite'] })), ab = chiffrer(c({ projets: ['site', 'identite'] }))
  assert.ok(ab.cuivre[1] < a.cuivre[1] + b.cuivre[1]); assert.deepEqual(chiffrer(c({ projets: ['site', 'site'] })).cuivre, a.cuivre)
})
test('l’urgence coûte plus cher et va plus vite', () => {
  const n = chiffrer(c({ projets: ['boutique'] })), r = chiffrer(c({ projets: ['boutique'], delai: 'rapide' }))
  assert.ok(r.cuivre[0] > n.cuivre[0] && r.semaines[1] < n.semaines[1])
})
test('tenir dans un budget reporte d’abord ce qui peut attendre', () => {
  const t = tenir(c({ projets: ['site'], fonctions: ['seo', 'troisd', 'cms'], budget: 1700 }))
  assert.equal(t.reportes[0], 'troisd'); assert.ok(t.tient && t.choix.fonctions.includes('seo') && chiffrer(t.choix).cuivre[0] <= 1700)
  assert.equal(tenir(c({ projets: ['application'], budget: 300 })).tient, false)
})
test('les offres montent dans l’ordre', () => {
  const [e, s, i] = (['essentiel', 'signature', 'immersion'] as const).map(o => devisOffre(o)!)
  assert.ok(e.cuivre[0] < s.cuivre[0] && s.cuivre[0] < i.cuivre[0]); assert.equal(devisOffre('surmesure'), null)
  for (const o of ['essentiel', 'signature', 'immersion'] as const) assert.equal(chiffrer(c({ ...offres[o].exemple! })).offre, o)
})
test('l’adresse de partage fait l’aller-retour et refuse le n’importe quoi', () => {
  const x = c({ profil: 'startup', projets: ['site', 'assistant'], pages: 7, direction: 'luxe', fonctions: ['seo', 'ia'], budget: 5000, delai: 'rapide' })
  assert.deepEqual(depuisAdresse(versAdresse(x)), x)
  assert.equal(depuisAdresse('quoi=nimporte.quoi'), null)
  const y = depuisAdresse('quoi=site&pages=9999&style=<b>&avec=__proto__.seo&budget=-4&rythme=x')!
  assert.deepEqual([y.pages, y.direction, y.fonctions, y.budget, y.delai], [30, 'minimaliste', ['seo'], null, 'normal'])
})
test('arrondis et écriture', () => {
  assert.deepEqual(arrondir([693, 1101]), [690, 1150]); assert.equal(fourchette([0, 0], 'fr'), euros(0, 'fr')); assert.match(fourchette([910, 1500], 'fr'), /^de 910\s€ à\s1\s500\s€$/); assert.equal(fourchette([910, 1500], 'en'), '€910 to\u00a0€1,500')
})
