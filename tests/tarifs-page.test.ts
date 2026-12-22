import assert from 'node:assert/strict'
import { test } from 'node:test'
import { directions, fonctions, offres, projets, type Direction, type IdFonction, type IdOffre, type TypeProjet } from '../content/tarifs.ts'
import { chiffrer, choixVide, conseiller, type Choix } from '../lib/prix.ts'
import { basculer, besoins, COLS, depart, echelle, envies, profondeur, ranger, REPOS, tailler, trouver, type Id, type Pose } from '../components/tarifs/pile.ts'

const saine = (p: Pose[], nom: string) => {
  for (const a of p) {
    assert.ok(a.col >= 0 && a.col + a.l <= COLS && a.y >= 0, `${nom} : ${a.id} hors du bassin`)
    assert.ok(Math.abs(a.l / COLS * a.h - a.prix[1]) < 1e-6, `${nom} : volume de ${a.id}`)
    for (const b of p) if (a !== b) assert.ok(a.col + a.l <= b.col || b.col + b.l <= a.col || a.y + a.h <= b.y + 1e-6 || b.y + b.h <= a.y + 1e-6, `${nom} : ${a.id} traverse ${b.id}`)
  }
}
test('les blocs valent exactement les lignes de chiffrer()', () => {
  for (const p of Object.keys(projets) as TypeProjet[]) for (const direction of Object.keys(directions) as Direction[]) {
    const c: Choix = { ...choixVide, projets: [p, 'site'], pages: 9, direction, fonctions: ['seo', 'cms'] }
    const lignes = chiffrer(c).lignes, blocs = tailler(c)
    for (const k of [0, 1]) assert.ok(Math.abs(blocs.reduce((s, b) => s + b.prix[k], 0) - lignes.reduce((s, l) => s + l.cuivre[k], 0)) < 1e-6)
    assert.ok(blocs.every(b => b.prix[0] >= 0 && b.prix[1] >= b.prix[0]))
  }
})
test('les offres tiennent sous l’eau, sur la même échelle', () => {
  for (const o of Object.keys(offres) as IdOffre[]) {
    const b = tailler(depart(o)), p = ranger([], b), haut = b.reduce((s, x) => s + x.prix[1], 0)
    saine(p, o)
    assert.ok(Math.max(...p.map(x => x.y + x.h)) <= haut + REPOS * echelle(haut), `${o} dépasse de l’eau`)
    if (offres[o].exemple) assert.equal(echelle(haut), 12000)
  }
})
test('poser puis retirer dans le désordre garde une pile saine, et une option ne survit pas à son projet', () => {
  const ids: Id[] = [...Object.keys(projets).map(p => `p:${p}` as Id), ...Object.keys(fonctions).map(f => `f:${f}` as Id), 'pages']
  for (const min of [2, 3]) {
  let c: Choix = depart('signature'), p = ranger([], tailler(c), undefined, min), g = 7
  for (let i = 0; i < 400; i++) {
    g = g * 16807 % 2147483647
    const id = ids[g % ids.length]
    c = basculer(c, id); p = ranger(p, tailler(c), g % 3 ? undefined : { id, col: g % COLS }, min); saine(p, `tour ${i}`)
    if (p.length) assert.ok(Math.max(...p.map(x => x.y + x.h)) <= profondeur(p) + 1e-6, `tour ${i} : une pile dépasse de l’eau`)
    assert.deepEqual(new Set(p.map(x => x.id)), new Set(tailler(c).map(x => x.id)))
  }
  }
  assert.deepEqual(basculer({ ...choixVide, projets: ['site'], fonctions: ['seo'] as IdFonction[] }, 'p:site').fonctions, [])
})
test('la recommandation suit conseiller(), et un bloc seul n’est pas déguisé en offre', () => {
  for (const b of Object.keys(besoins) as (keyof typeof besoins)[]) for (const n of [1, 3, 6, 12]) for (const e of Object.keys(envies) as (keyof typeof envies)[]) {
    const r = trouver(b, n, e)
    if (['assistant', 'automatisation', 'identite'].includes(b)) assert.equal(r.offre, null); else assert.equal(r.offre, conseiller(r.choix))
  }
})
