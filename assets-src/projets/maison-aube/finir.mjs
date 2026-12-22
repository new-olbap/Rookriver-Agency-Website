// PNG de TRAVAIL/png -> AVIF de public/, puis la pesée. node finir.mjs [--poses] : --poses compresse les douze heures photographiées par poses.mjs
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
const T = process.env.TRAVAIL, D = join(T, 'png'), P = new URL('../../../public/img/projets/maison-aube/', import.meta.url).pathname
const Q = { est: 68, ouest: 68, lampe: 62, bougie: 66, plan: 70 }
for (const f of readdirSync(D)) {
  const n = f.slice(0, -4), s = join(D, f), [c, k] = n.split('-'), sortie = join(P, n + '.avif')
  if (existsSync(sortie) && statSync(sortie).mtimeMs > statSync(s).mtimeMs) continue
  // sous la nappe haute, le bord de la table : hors cadre
  if (/^[lhc]$/.test(c)) await sharp(c === 'h' && /^\d/.test(k) ? await sharp(s).extract({ left: 0, top: 0, width: 480, height: 752 }).toBuffer() : s).resize(c === 'c' ? 800 : k === 'plan' ? (c === 'l' ? 1000 : 600) : undefined).avif({ quality: c === 'c' ? 50 : Q[k] ?? (k[0] === 's' ? 56 : 62), effort: 5, chromaSubsampling: '4:2:0' }).toFile(sortie)
}
for (const [n, h] of [['pain', '8.6'], ['couvert', '17'], ['branche', '7.6']]) { const f = join(T, `essai_${n}_${h}.png`); if (existsSync(f)) await sharp(f).resize(1000).modulate({ saturation: 1.3 }).linear(1.16, -16).avif({ quality: 54, effort: 5 }).toFile(join(P, `d-${n}.avif`)) }
if (process.argv.includes('--poses')) for (const v of ['0390', '0540', '0780', '1050', '1185', '1290']) await sharp(join(D, `l-${v}.png`)).resize(800).avif({ quality: 50, effort: 5 }).toFile(join(P, `v-${v}.avif`))
const poids = r => { const L = readdirSync(P).filter(f => r.test(f)).map(f => statSync(join(P, f)).size); return `${L.length} fichiers, ${Math.round(L.reduce((a, b) => a + b, 0) / 1000)} ko, le plus lourd ${Math.round(Math.max(0, ...L) / 1000)} ko` }
for (const [n, r] of [['ordinateur, lumières', /^l-(est|ouest|lampe|bougie|plan)/], ['ordinateur, soleils', /^l-s/], ['téléphone, lumières', /^h-(est|ouest|lampe|bougie|plan)/], ['téléphone, soleils', /^h-s/], ['heures fixes larges', /^l-\d/], ['heures fixes hautes', /^h-\d/], ['détails', /^d-/], ['quatre lumières', /^c-/], ['vignettes', /^v-/]]) console.log(n, ':', poids(r))
