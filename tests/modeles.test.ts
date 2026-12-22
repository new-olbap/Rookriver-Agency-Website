import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'

test('chaque modèle 3D est entier, et rangé compressé', () => {
  const modeles = (readdirSync('public/models', { recursive: true }) as string[]).filter(f => f.endsWith('.glb'))
  assert.ok(modeles.length >= 5)
  for (const m of modeles) {
    const f = readFileSync(`public/models/${m}`)
    assert.equal(f.readUInt16BE(0), 0x1f8b, `${m} n'est pas compressé : gzip -9 -n < ${m} > sortie, puis remplacer`)
    const g = gunzipSync(f)
    assert.equal(g.toString('latin1', 0, 4), 'glTF'); assert.equal(g.readUInt32LE(8), g.length, m)
  }
})
