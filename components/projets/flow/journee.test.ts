import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gens, recopies, vannes } from './journee.ts'

const montees = (jour: 'avant' | 'apres', qui: ('ines' | 'paule' | 'sami')[]) => qui.reduce((n, q) => n + gens[jour][q].filter((e, i, E) => i && e[2] !== E[i - 1][2]).length, 0)

test('les chiffres écrits dans les textes sont ceux de la journée', () => {
  assert.equal(recopies.length, 7) // « écrite huit fois » : une écriture, sept recopies
  assert.equal(vannes.length, 4)
  assert.equal(montees('avant', ['ines', 'sami']), 7) // « sept fois dans l'escalier »
  assert.equal(montees('apres', ['ines', 'sami']), 0)
})
test('personne ne remonte le temps', () => { for (const jour of Object.values(gens)) for (const E of Object.values(jour)) E.forEach((e, i) => assert.ok(!i || e[0] > E[i - 1][0])) })
