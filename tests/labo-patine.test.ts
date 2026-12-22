import assert from 'node:assert/strict'
import { test } from 'node:test'
import { couler, creuser, glisser, hasard, TRAIT, type Goutte, type Relief } from '../components/labo/patine/gouttes.ts'

const plaque = (f: (x: number, y: number) => number = () => 0): Relief => { const l = 200, dx = 1 / l; return { h: Float32Array.from({ length: l * l }, (_, i) => f((i % l + .5) * dx, (Math.floor(i / l) + .5) * dx)), l, ht: l, dx, dy: dx } }
const goutte = (x = .5, y = .9): Goutte => ({ x, y, vx: 0, vy: 0, m: 1, compte: 1 })
/** eau déposée entre deux hauteurs */
const eau = (d: number[], bas: number, haut: number) => { let s = 0; for (let i = 0; i < d.length; i += TRAIT) if (d[i + 1] >= bas && d[i + 1] < haut) s += d[i + 5]; return s }

test('la goutte descend, sèche en route et laisse une trace continue', () => {
  const g = goutte(), d: number[] = []; couler(g, plaque(), d)
  assert.ok(g.y < .5 && Math.abs(g.x - .5) < 1e-9 && g.m < 1)
  for (let i = TRAIT; i < d.length; i += TRAIT) assert.deepEqual(d.slice(i, i + 2), d.slice(i - TRAIT + 2, i - TRAIT + 4))
})
test('elle s’attarde au-dessus d’une bosse et s’en écarte', () => {
  const r = plaque((x, y) => .006 * Math.exp(-((x - .515) ** 2 + (y - .7) ** 2) / .0012)), g = goutte(), a: number[] = [], b: number[] = []
  couler(g, r, a); couler(goutte(), plaque(), b)
  assert.ok(eau(a, .7, .75) > eau(b, .7, .75) * 1.1, 'plus d’eau reste avant la bosse'); assert.ok(g.x < .49)
})
test('un trait gravé en biais emmène l’eau', () => {
  const r = plaque(); creuser(r, [.5, .75, .6, .55], .014, .005)
  const g = goutte(.5, .8), d: number[] = []; let loin = 0; for (let i = 0; i < 200 && glisser(g, r, .022, d); i++) loin = Math.max(loin, g.x)
  assert.ok(loin > .57)
})
test('même graine, même pluie', () => { const a = hasard(12), b = hasard(12); for (let i = 0; i < 50; i++) { const v = a(); assert.equal(v, b()); assert.ok(v >= 0 && v < 1) } })
