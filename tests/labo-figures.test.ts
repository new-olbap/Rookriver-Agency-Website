import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bord, calculer, champ, COTE, HERTZ, lire, nommer, repondre, type Forme, type Modes } from '../components/labo/figures/modes.ts'

const faire = (f: Forme): Modes => { const g = calculer(f); let r = g.next(); while (!r.done) r = g.next(); return r.value }
const carree = faire('carree'), ronde = faire('ronde'), tour = faire('tour'), proche = (a: number, b: number, e: number) => assert.ok(Math.abs(a - b) < e * b, `${a} au lieu de ${b}`)

test('les fréquences sont celles de la littérature (plaque libre, coefficient de Poisson .3)', () => {
  const l = [...carree.w2].slice(3).map(w => 4 * Math.sqrt(w));
  [13.468, 19.596, 24.270, 34.801, 34.801, 61.093].forEach((v, i) => proche(l[i], v, .0005)) // carrée : valeurs de Leissa
  const r = [...ronde.w2].slice(3).map(Math.sqrt);
  [5.358, 5.358, 9.003, 12.439, 12.439, 20.475].forEach((v, i) => proche(r[i], v, .0005)) // ronde : racines de l'équation de Bessel
})
test('les modes sont orthogonaux et de moyenne quadratique 1', () => {
  for (const [f, m] of [['carree', carree], ['ronde', ronde], ['tour', tour]] as const) {
    const S: number[] = []; for (let i = 0; i < COTE * COTE; i++) if (bord(f, (2 * (i % COTE) + 1) / COTE - 1, (2 * Math.floor(i / COTE) + 1) / COTE - 1) < 0) S.push(i)
    for (let a = 0; a < 20; a++) for (let b = 0; b <= a; b++) { let s = 0; for (const i of S) s += m.table[a * COTE * COTE + i] * m.table[b * COTE * COTE + i]; assert.ok(Math.abs(s / S.length - +(a === b)) < .04, `${f} ${a} ${b} ${s / S.length}`) }
  }
})
test('la note monte avec le nombre de lignes : m, n lus dans la base cos(m)cos(n)', () => {
  const notes = new Map<string, number[]>(), cos = Array.from({ length: 9 }, (_, m) => Float64Array.from({ length: COTE }, (_, i) => Math.cos(m * Math.PI * (i + .5) / COTE)))
  for (let k = 3; k < 40; k++) {
    let mieux = 0, cle = ''
    for (let m = 0; m < 9; m++) for (let n = 0; n <= m; n++) { let s = 0; for (let j = 0; j < COTE; j++) for (let i = 0; i < COTE; i++) s += carree.table[(k * COTE + j) * COTE + i] * (cos[m][i] * cos[n][j]); if (Math.abs(s) > mieux) { mieux = Math.abs(s); cle = `${m},${n}` } }
    notes.set(cle, [...notes.get(cle) ?? [], Math.sqrt(carree.w2[k]) * HERTZ])
  }
  // cos(m)cos(n) plus et moins cos(n)cos(m) sonnent un peu différemment : on compare leur moyenne, deux lignes plus loin, à symétrie égale (4,1 est vraiment plus grave que 4,0 sur une plaque libre)
  const note = (c: string) => { const l = notes.get(c)!; return l.reduce((a, b) => a + b) / l.length }
  let vus = 0
  for (const c of notes.keys()) { const [m, n] = c.split(',').map(Number); for (const v of [`${m + 2},${n}`, [m, n + 2].sort((a, b) => b - a).join()]) if (notes.has(v)) { vus++; assert.ok(note(v) > note(c), `${v} plus grave que ${c}`) } }
  assert.ok(vus > 12, `${vus} comparaisons`)
})
test('un point tenu ne bouge plus, et tenir un point calme ne change rien', () => {
  const s = new Float32Array(2 * COTE * COTE), t = new Float32Array(2 * COTE * COTE), doigts = [{ x: .42, y: -.36, s: 1 }, { x: -.5, y: .28, s: 1 }]
  for (const [f, m] of [['carree', carree], ['ronde', ronde], ['tour', tour]] as const) for (const hz of [120, 976, 1319, 1800]) {
    const r = repondre(m, f, hz, doigts); assert.ok([...r.re, ...r.im].every(Number.isFinite))
    for (const p of [{ x: 0, y: 0 }, ...doigts]) { let a = 0, b = 0; for (let k = 0; k < m.n; k++) { const v = lire(m, k, p.x, p.y); a += r.re[k] * v; b += r.im[k] * v } assert.ok(Math.hypot(a, b) < 1e-3, `${f} ${hz}`) }
  }
  // tenir deux fois le centre, déjà tenu par la vis, laisse la figure intacte
  champ(carree, repondre(carree, 'carree', 1319, []), s); champ(carree, repondre(carree, 'carree', 1319, [{ x: 0, y: 0, s: .5 }]), t)
  let e = 0; for (let i = 0; i < s.length; i++) e = Math.max(e, Math.abs(s[i] - t[i])); assert.ok(e < 1e-3, String(e))
})
test('la plaque répond bien plus fort à la résonance qu’à côté, et la note par défaut en est une', () => {
  assert.ok(repondre(carree, 'carree', 1319, []).eclat > 1.2); assert.ok(repondre(carree, 'carree', 1150, []).eclat < .3)
})
test('noms des notes', () => { assert.equal(nommer(440, 'fr'), 'la3'); assert.equal(nommer(440, 'en'), 'A4'); assert.equal(nommer(523.25, 'fr'), 'do4'); assert.equal(nommer(80, 'en'), 'D♯2') })
