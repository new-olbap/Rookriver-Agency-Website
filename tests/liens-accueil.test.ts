import assert from 'node:assert/strict'
import { test } from 'node:test'
import { portes } from '../content/accueil.ts'
import { ids as particuliers } from '../content/particuliers.ts'
import { ids as professionnels } from '../content/professionnels.ts'

test('chaque réponse des deux portes de l’accueil ouvre un choix qui existe', () => {
  const [a, b] = portes.cotes.map(c => c.liste.map(([id]) => id).sort())
  assert.deepEqual(a, [...particuliers].sort()); assert.deepEqual(b, [...professionnels].sort())
})
