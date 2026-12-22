import assert from 'node:assert/strict'
import { test } from 'node:test'
import { trier } from './peser.ts'

const m = (chemin: string, ko: number, recu = true, entryType = 'resource') => ({ name: chemin.includes(':') ? chemin : 'https://rr.fr' + chemin, encodedBodySize: ko * 1024, transferSize: recu ? ko * 1024 + 300 : 0, entryType })

test('la pesée range, additionne et ne cache rien', () => {
  const p = trier([m('/coulisses', 20, true, 'navigation'), m('/_next/static/a.js', 90), m('/_next/static/b.css', 10, false), m('/fonts/berge.woff2', 30), m('/models/tour.glb', 600), m('/img/tour/tour_n.webp', 100), m('/img/creations/eclat.webp', 50), m('https://ailleurs.com/pixel.gif', 1), m('blob:https://rr.fr/x', 5)], 'rr.fr', 900)
  assert.deepEqual(p.lots.map(l => [l.cle, l.ko, l.n]), [['modeles', 700, 2], ['code', 100, 2], ['images', 50, 1], ['polices', 30, 1], ['page', 20, 1]])
  assert.equal(p.total, 900); assert.equal(p.garde, 10); assert.equal(p.ailleurs, 1); assert.equal(p.elements, 900)
})
