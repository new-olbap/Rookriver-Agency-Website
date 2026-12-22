import assert from 'node:assert/strict'
import { test } from 'node:test'
import { auHasard, defauts, ecrire, relire, valide } from '../components/labo/adresse.ts'
import { experiences } from '../components/labo/index.ts'

test('un lien partagé rend exactement les mêmes réglages', () => {
  for (const [i, x] of experiences.entries()) for (const r of [() => 0, () => .37, () => .999]) {
    const v = { ...defauts(x), ...auHasard(x, r) }, q = ecrire(x, v, i === 0)
    assert.deepEqual({ ...defauts(x), ...relire(x, new URLSearchParams(q)) }, v, x.slug)
  }
})
test('une adresse trafiquée ne passe pas', () => {
  const c = { cle: 'h', nom: { fr: '', en: '' }, type: 'curseur', min: 0, max: 10, pas: .5, defaut: 1 } as const
  assert.equal(valide(c, '9999'), 10); assert.equal(valide(c, 'abc'), null); assert.equal(valide(c, ''), null); assert.equal(valide(c, '3.26'), 3.5)
  const t = { cle: 'm', nom: { fr: '', en: '' }, type: 'texte', max: 5, defaut: '', idees: [] } as const
  assert.equal(valide(t, 'abcdefgh'), 'abcde'); assert.equal(valide(t, 'a\u0000b\u202ec'), 'abc')
})
