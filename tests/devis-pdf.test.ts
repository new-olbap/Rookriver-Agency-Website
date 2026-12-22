import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { PDFDocument } from 'pdf-lib'
import { tourVide, type Tour } from '../components/configurateur/calcul.ts'
import { fonctions, projets, type IdFonction, type TypeProjet } from '../content/tarifs.ts'
import { choixVide } from '../lib/prix.ts'
import { dessinerDevis } from '../lib/devis-pdf.ts'

const p = (n: string) => readFileSync(new URL(`../public/fonts/pdf/${n}.ttf`, import.meta.url)), polices = { berge: p('berge'), texte: p('literata'), gras: p('literata-gras') }
const cas: Record<string, Tour> = {
  petit: { ...tourVide, choix: { ...choixVide, projets: ['portfolio'], pages: 1 } },
  moyen: { ...tourVide, nom: 'Camille 🦊', fait: [true, true, true, true, true, true], reportes: ['troisd'], choix: { ...choixVide, profil: 'independant', projets: ['site', 'identite'], pages: 5, direction: 'luxe', fonctions: ['reservation', 'multilingue', 'ia', 'automatisation', 'cms'], budget: 6000 } },
  tout: { ...tourVide, nom: 'La Très Longue Maison des Artisans du Bois et de la Pierre', choix: { ...choixVide, projets: Object.keys(projets) as TypeProjet[], fonctions: Object.keys(fonctions) as IdFonction[], direction: 'futuriste' } },
}
for (const [n, tour] of Object.entries(cas)) for (const lang of ['fr', 'en'] as const) test(`le plan PDF se dessine : ${n}, ${lang}`, async () => {
  const o = await dessinerDevis({ tour, lang, lien: 'https://exemple.fr/configurateur?quoi=site', date: new Date('2026-05-04T12:00:00Z'), polices })
  assert.equal((await PDFDocument.load(o)).getPageCount(), 2); assert.ok(o.length < 600e3)
  if (process.env.PDF_SORTIE) writeFileSync(`${process.env.PDF_SORTIE}/${n}-${lang}.pdf`, o)
})
