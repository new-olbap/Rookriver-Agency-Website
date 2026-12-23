import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { PLANS } from '../components/creations/carte.ts'
import { departs } from '../content/configurateur.ts'
import { projets } from '../content/projets.ts'

// sans eux, le site se construit quand même : un prix à 0 €, une couronne absente, une page Créations qui ne défile plus
test('chaque projet présenté a son prix de départ, ses images et sa place vue du ciel', () => {
  for (const { slug } of projets) {
    assert.ok(departs[slug], `${slug} : une ligne manque dans « departs », content/configurateur.ts`)
    for (const f of [`creations/${slug}.webp`, `creations/${slug}-e.webp`, `projets/${slug}/partage.jpg`]) assert.ok(existsSync(new URL(`../public/img/${f}`, import.meta.url)), `image manquante : public/img/${f}`)
  }
  const n = projets.length + 1
  for (const [nom, { places, cotes }] of Object.entries(PLANS)) assert.deepEqual([places.length, cotes.length], [n, n], `components/creations/carte.ts, plan « ${nom} » : ${n} places et ${n} côtés, les projets puis la place libre`)
})
