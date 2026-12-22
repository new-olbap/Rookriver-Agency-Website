// Fond l'ombre vers les bords de l'image, puis exporte en AVIF. Usage : node finir.mjs <dossier des PNG rendus par tours.py>
import { existsSync, statSync } from 'node:fs'
import sharp from 'sharp'
const de = process.argv[2], vers = new URL('../../public/img/particuliers/', import.meta.url).pathname
const tours = ['travail', 'emploi', 'evenement', 'activite', 'vente', 'temps', 'idee'], objets = ['tasse', 'carnet', 'bougie'], photos = tours.filter(t => t !== 'vente').map(t => 'photo-' + t)
const q = { quality: 78, effort: 6 }
for (const n of [...tours, ...objets, ...photos, 'table']) {
  if (!existsSync(`${de}/${n}.png`)) { console.log('manque', n); continue }
  let i = sharp(`${de}/${n}.png`), sorties = [[n, 0]]
  if (tours.includes(n) || objets.includes(n)) {
    const { width: w, height: h } = await i.metadata(), bord = tours.includes(n) ? [.03, .16] : [.06, .14]
    const fondu = Buffer.from(`<svg width="${w}" height="${h}"><linearGradient id="a"><stop stop-opacity="0"/><stop offset="${bord[0]}"/><stop offset="${1 - bord[1]}"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#a)"/></svg>`)
    i = sharp(await i.composite([{ input: fondu, blend: 'dest-in' }]).png().toBuffer())
    if (tours.includes(n)) sorties = [[n, 0], [n + '-e', 460]]
  }
  for (const [s, l] of sorties) { await i.clone().resize(l || null).avif(q).toFile(`${vers}${s}.avif`); console.log(s, Math.round(statSync(`${vers}${s}.avif`).size / 1024) + ' ko') }
}
