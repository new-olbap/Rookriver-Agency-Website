import assert from 'node:assert/strict'
import { test } from 'node:test'
import { champ, commun, flottant, mailler, profil, stl, trous } from '../components/labo/initiales/champ.ts'

const n = 128, dessiner = (f: (x: number, y: number) => boolean) => champ(Float32Array.from({ length: n * n }, (_, i) => +f((i % n + .5) * 2 / n - 1, (Math.floor(i / n) + .5) * 2 / n - .5)), n)
const plein = (x: number, y: number) => Math.abs(x) < .4 && y > 0 && y < 1
const L = (x: number, y: number) => plein(x, y) && (x < -.12 || y < .28), O = (x: number, y: number) => { const r = Math.hypot(x / .42, (y - .5) / .5); return r < 1 && r > .45 }
const i = (x: number, y: number) => Math.abs(x) < .15 && (y > 0 && y < .7 || y > .84 && y < 1)
const l = dessiner(L), o = dessiner(O)

test('la distance est signée et juste, dedans comme dehors', () => {
  const c = dessiner(plein), au = (x: number, y: number) => c.net[Math.floor((y + .5) * n / 2) * n + Math.floor((x + 1) * n / 2)]
  assert.ok(Math.abs(au(0, .5) + .4) < .03); assert.ok(Math.abs(au(.7, .5) - .3) < .03); assert.ok(Math.abs(c.demi - .4) < .02)
})
test('la matière commune est au plus celle de chaque lettre', () => { for (const [a, b] of [[-.2, -.1], [.1, -.3], [-.01, 0]]) assert.ok(commun(a, b, 0) >= Math.max(a, b)) })
test('un point sur le i laisse un vide et flotte, L et O tiennent', () => {
  assert.deepEqual(trous(l, o).map(x => +(x > .03)), [0, 0]); assert.ok(flottant(l, o) < .005)
  const p = dessiner(i), [a, b] = trous(l, p); assert.ok(a < .02 && b > .1 && b < .18); assert.ok(flottant(l, p) > .05); assert.ok(profil(p)[Math.floor(1.27 * n / 2)] > 0)
})
for (const usure of [0, .6]) test(`le maillage est fermé et se projette sur les deux lettres (usure ${usure})`, () => {
  const { sommets: s, faces: f } = mailler(l, o, usure, 90), m = new Map<string, number>()
  for (let t = 0; t < f.length; t += 3) for (let e = 0; e < 3; e++) { const c = f[t + e] + '>' + f[t + (e + 1) % 3]; m.set(c, (m.get(c) ?? 0) + 1) }
  // chaque arête deux fois, une dans chaque sens : fermé et orienté
  for (const [c, x] of m) { assert.equal(x, 1); assert.equal(m.get(c.split('>').reverse().join('>')), 1) }
  let volume = 0; for (let t = 0; t < f.length; t += 3) { const [a, b, c] = [0, 1, 2].map(e => s.slice(f[t + e] * 3, f[t + e] * 3 + 3)); volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6 }
  assert.ok(volume > .05, 'normales vers l’extérieur')
  for (const [axe, sens, lettre] of [[0, 1, L], [2, -1, O]] as [number, number, typeof L][]) {
    const g = 100, vu = new Uint8Array(g * g); let bon = 0, total = 0
    for (let t = 0; t < f.length; t += 3) {
      const p = [0, 1, 2].map(e => [(s[f[t + e] * 3 + axe] * sens + .5) * g, s[f[t + e] * 3 + 1] * g]), [a, b, c] = p, d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-9) continue
      for (let y = Math.max(0, Math.floor(Math.min(...p.map(q => q[1])))); y < Math.min(g, Math.max(...p.map(q => q[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(...p.map(q => q[0])))); x < Math.min(g, Math.max(...p.map(q => q[0]))); x++) {
        const u = ((x + .5 - a[0]) * (c[1] - a[1]) - (y + .5 - a[1]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (y + .5 - a[1]) - (b[1] - a[1]) * (x + .5 - a[0])) / d
        if (u >= -.01 && v >= -.01 && u + v <= 1.01) vu[y * g + x] = 1
      }
    }
    for (let q = g * 2; q < g * g; q++) { const x = lettre((q % g + .5) / g - .5, (Math.floor(q / g) + .5) / g), y = !!vu[q]; if (x || y) { total++; if (x && y) bon++ } }
    assert.ok(bon / total > (usure ? .75 : .94), `recouvrement ${(bon / total).toFixed(3)}`)
  }
  const b = stl({ sommets: s, faces: f }), v = new DataView(b); assert.equal(v.getUint32(80, true), f.length / 3); assert.equal(b.byteLength, 84 + f.length / 3 * 50)
})
