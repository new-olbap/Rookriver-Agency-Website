import assert from 'node:assert/strict'
import { test } from 'node:test'
import { INDICE, correlation, decalage, eclairer, flou, lentille, plier, poisson, rayon, viser } from '../components/labo/lumiere/calcul.ts'

const nx = 128, ny = 64, lx = 3.2, ly = 2, taille = { nx, ny, lx, ly }
// un « H » et un « L » larges comme des lettres du bassin
const masque = new Float64Array(nx * ny)
const pave = (x0: number, x1: number, y0: number, y1: number) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) masque[i + j * nx] = 1 }
pave(34, 41, 22, 42); pave(52, 59, 22, 42); pave(34, 59, 29, 35); pave(70, 77, 22, 42); pave(70, 92, 22, 28)
const cible = viser(flou(masque, nx, ny, 1, 1), 8, .15, nx, ny, lx, ly), h = lentille(cible, nx, ny, lx, ly, [40]), moyenne = (a: ArrayLike<number>) => Array.from(a).reduce((s, x) => s + x, 0) / a.length

test('la loi de Descartes : le rayon plié garde sa longueur et sin i = n sin r', () => {
  const r = plier(rayon(40), 0, 0); assert.ok(Math.abs(Math.hypot(...r) - 1) < 1e-12)
  assert.ok(Math.abs(Math.hypot(r[0], r[1]) * INDICE - Math.cos(40 * Math.PI / 180)) < 1e-3)
  assert.ok(Math.hypot(...decalage(90, 1)) < 1e-12, 'soleil au zénith : tout droit')
})
test('Poisson par cosinus rapide retrouve une solution connue', () => {
  const dx = lx / nx, dy = ly / ny, u = (i: number, j: number) => Math.cos(3 * Math.PI * (i + .5) / nx) * Math.cos(2 * Math.PI * (j + .5) / ny), k = (2 * Math.cos(3 * Math.PI / nx) - 2) / dx / dx + (2 * Math.cos(2 * Math.PI / ny) - 2) / dy / dy
  const f = Float64Array.from({ length: nx * ny }, (_, n) => k * u(n % nx, n / nx | 0)), r = poisson(nx, ny, dx, dy)(f)
  for (let n = 0; n < r.length; n++) assert.ok(Math.abs(r[n] - u(n % nx, n / nx | 0)) < 1e-9)
})
test('la lumière se conserve : ce qui entre par la surface arrive au fond', () => {
  assert.ok(Math.abs(moyenne(cible) - 1) < 1e-9)
  const e = moyenne(eclairer(h, taille)); assert.ok(e > .98 && e < 1.001, String(e))
})
test('le mot obtenu ressemble au mot voulu, à 1 m et sous un soleil à 72°, et nulle part ailleurs', () => {
  const net = correlation(cible, eclairer(h, taille)); assert.ok(net > .97, String(net))
  assert.ok(correlation(cible, eclairer(h, { ...taille, profondeur: .2 })) < .9 * net)
  assert.ok(correlation(cible, eclairer(h, { ...taille, soleil: 40 })) < .9 * net)
  assert.ok(correlation(cible, eclairer(new Float32Array(nx * ny), taille)) < .3, 'une eau plate n’écrit rien')
})
test('la surface reste une surface d’eau : quelques centimètres, sans valeur folle', () => { for (const z of h) assert.ok(Math.abs(z) < .08) })
