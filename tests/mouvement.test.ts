import assert from 'node:assert/strict'
import test from 'node:test'
import { animer, reveiller } from '../lib/mouvement.ts'
import { bride, chronometrer } from '../lib/prefs.ts'

let file: ((t: number) => void)[] = []
globalThis.requestAnimationFrame = f => file.push(f)
/** joue au plus n images et dit combien la boucle en a demandé */
const images = (n: number, ms = 16) => { let vues = 0; while (vues < n && file.length) { const f = file; file = []; f.forEach(g => g(++vues * ms)) } return vues }

test('la boucle dort quand un pas redit la même chose, et repart au geste suivant', () => {
  let y = 0
  const arreter = animer(() => `${y}`)
  assert.ok(images(500) < 70)
  y = 5; assert.equal(images(500), 0) // rien ne l'a réveillée
  reveiller(); assert.ok(images(500) > 59)
  arreter()
})

test('elle continue tant qu’un seul pas bouge, qu’il rende un nouveau texte, true ou rien', () => {
  let i = 0
  for (const pas of [() => `${i++}`, () => true, () => {}]) {
    const a = animer(() => false), b = animer(pas)
    assert.equal(images(200), 200); a(); b(); assert.ok(images(200) < 3)
  }
})

test('une scène en panne ou qui s’arrête elle-même ne fige pas les autres', () => {
  const pannes: unknown[] = []; let n = 0, vues = 0
  globalThis.reportError = e => { pannes.push(e) }
  const a = animer(() => { throw new Error('panne') }), b: () => void = animer(() => { vues++; b(); return 'fini' }), c = animer(() => { n++ })
  images(10); assert.deepEqual([pannes.length, vues, n], [1, 1, 10])
  a(); c(); images(5)
})

test('un navigateur bridé à 30 images par seconde n’est pas pris pour une machine lente', () => {
  for (const [ms, attendu] of [[33, true], [16, false]] as const) {
    requestAnimationFrame(t => chronometrer(t)); assert.ok(images(500, ms) < 130)
    assert.equal(bride(), attendu)
  }
})
