import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ajuster, au, batir, compter, decouper, EXEMPLES, GENRE, nombre, PAS, peupler, touche, tracer, douglasPeucker, rive, type P } from '../components/labo/rempart/plan.ts'

const ligne = (...p: number[][]): P[] => p.map(([x, z]) => ({ x, z }))
const o = { front: 1e9, fini: true, rangs: 8, cap: 8, h: .88, l: 1.9, pierre: 'calcaire' } as const

test('le tremblement de la main disparaît, l’angle reste', () => {
  const p: P[] = []; for (let i = 0; i <= 60; i++) p.push({ x: i, z: -60 + Math.sin(i * 7) * .5 }); for (let i = 1; i <= 50; i++) p.push({ x: 60 + Math.sin(i * 5) * .5, z: -60 + i })
  assert.ok(douglasPeucker(p, 1.1).length <= 4)
  const d = decouper(tracer(p, true), true)
  assert.equal(d.tours.length, 3) // départ, angle, bout : à 60 m, pas la place d'un relais
  assert.ok(d.tours.some(s => Math.abs(s - 60) < 3))
})
test('un cercle n’a pas d’angle : une tour tous les 45 m', () => {
  const c = tracer(Array.from({ length: 80 }, (_, i) => ({ x: -20 + 40 * Math.cos(i / 79 * 6.2), z: -30 + 40 * Math.sin(i / 79 * 6.2) })), true), t = decouper(c, true).tours
  assert.ok(c.ferme); assert.ok(Math.abs(c.L - 251) < 8); assert.ok(t.length >= 5 && t.length <= 6, String(t.length))
  for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] <= 63.1)
})
test('une boucle qui se recoupe perd ses bouts et le dit', () => {
  const c = tracer(ligne([-80, -80], [40, -70], [40, 0], [-50, 0], [-50, -90]), true)
  assert.ok(c.ferme); assert.ok(c.depart > 25 && c.depart < 35, String(c.depart))
})
test('les rangs montent sans déplacer les pierres déjà posées', () => {
  const c = tracer(EXEMPLES[2], true), d = decouper(c, true), cle = (n: number) => batir(c, d, { ...o, rangs: n, cap: n }).pierres.flatMap(p => { const r: string[] = []; for (let i = 0; i < p.length; i += PAS) if (p[i + 14] === GENRE.corps && p[i + 9] < 4 && p[i + 8] < 1e5) r.push(p.slice(i, i + 7).map(v => v.toFixed(3)).join()); return r }).sort()
  assert.deepEqual(cle(6), cle(9))
})
test('le pont laisse passer l’eau, la porte laisse passer les gens', () => {
  const c = tracer(EXEMPLES[2], true), d = decouper(c, true), l = batir(c, d, o)
  assert.ok(d.arches.length >= 2); assert.notEqual(d.porte, null)
  for (const v of d.arches) { const a = au(c, v.s); for (const p of l.pierres) for (let i = 0; i < p.length; i += PAS) if (p[i + 14] === GENRE.corps) assert.ok(Math.hypot(p[i] - a.x, p[i + 2] - a.z) > v.r * .6 || p[i + 1] > v.y + v.r * .7) }
})
test('le nombre de pierres tient dans le budget et baisse avec l’usure', () => {
  for (const e of EXEMPLES) for (const hauteur of [3, 14]) for (const budget of [4000, 12000]) {
    const c = tracer(e, true), r = ajuster(c, decouper(c, true), { front: 1e9, fini: true, pierre: 'brique', hauteur }, budget, 1)
    assert.ok(nombre(r.lots) <= budget && nombre(r.lots) > budget * .1, `${nombre(r.lots)} ${budget}`)
    const n = [0, .3, 1].map(u => compter(r.lots, r.rangs, u)); assert.ok(n[0] > n[1] && n[1] > n[2] && n[2] > 0, n.join())
  }
})
test('la ville tient dans ses murs, sans maison sur une autre ni dans l’eau', () => {
  for (const e of EXEMPLES.slice(0, 2)) {
    const c = tracer(e, true), v = peupler(c, decouper(c, true).porte), m = v.maisons
    assert.ok(m.length > 40, String(m.length)); assert.ok(v.place)
    m.forEach((a, i) => { assert.ok(rive(a.x, a.z) > 13); for (let j = 0; j < i; j++) assert.ok(!touche(a, m[j])) })
  }
  assert.equal(peupler(tracer(EXEMPLES[2], true), null).maisons.length, 0)
})
test('sans usure, il ne manque aucune pierre ; rien ne tient sur du vide', () => {
  const c = tracer(EXEMPLES[0], true), d = decouper(c, true), l = batir(c, d, { ...o, rangs: 7.1, cap: 8 })
  assert.equal(compter(l, 7.1, 0), l.pierres.flat().filter((v, i) => i % PAS === 14 && v !== GENRE.eboulis).length)
  const merlons = new Map<string, number[][]>()
  for (const p of l.pierres) for (let i = 0; i < p.length; i += PAS) if (p[i + 14] === GENRE.crete) { const k = `${p[i].toFixed(2)} ${p[i + 2].toFixed(2)}`; merlons.set(k, [...merlons.get(k) ?? [], [p[i + 1], p[i + 11]]]) }
  for (const m of merlons.values()) { m.sort((a, b) => a[0] - b[0]); for (let i = 1; i < m.length; i++) assert.ok(m[i][1] <= m[i - 1][1]) }
})
