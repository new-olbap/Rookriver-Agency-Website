// Photographie la vraie scène de la page (serveur de développement ouvert) : images de repli, flacons détourés, partage.
// node assets-src/projets/eclat/photos.mjs [adresse] [partage | -m, pour n'en refaire qu'une partie] ; attend que le mot soit taillé puis masque tout sauf la toile.
import { chromium } from 'playwright'
import sharp from 'sharp'
const BASE = process.argv[2] ?? 'http://localhost:3000', D = new URL('../../../public/img/projets/eclat/', import.meta.url).pathname
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const NU = `html,body,main,main *{background:none!important} body *{visibility:hidden!important} canvas{visibility:visible!important} nextjs-portal{display:none!important}`
async function ouvrir(lang, heure, w, h, dpr) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, reducedMotion: 'reduce' }), p = await c.newPage()
  await p.addInitScript(x => localStorage.setItem('rr-prefs', JSON.stringify({ state: { heure: x }, version: 0 })), heure)
  await p.goto(`${BASE}${lang === 'fr' ? '/creations' : '/en/work'}/eclat?qualite=cinema`, { waitUntil: 'load' })
  await p.waitForFunction(() => window.eclat?.etat.version >= 3, null, { timeout: 90000 }); await p.waitForTimeout(2500)
  return p
}
const photo = async (p, f) => { await p.evaluate(() => window.eclat.reveiller()); await p.waitForTimeout(1500); return p.screenshot({ omitBackground: true }) }

if (!process.argv[3] || process.argv[3] === 'partage') { // partage : la page telle qu'elle est, sans ses commandes, dans chaque langue
  for (const [lang, f] of [['fr', 'partage'], ['en', 'partage-en']]) {
    const p = await ouvrir(lang, 'nuit', 1200, 630, 1)
    await p.addStyleTag({ content: 'header, main section:first-of-type > div:last-child, input, [data-curseur=""] svg, nextjs-portal, body > *:not(:has(main)):not(main) { visibility: hidden !important }' })
    await p.waitForTimeout(800); console.log(f, (await sharp(await p.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile(`${D}${f}.jpg`)).size); await p.context().close()
  }
  if (process.argv[3] === 'partage') { await b.close(); process.exit() }
}
for (const heure of ['nuit', 'jour']) for (const lang of ['fr', 'en']) {
  for (const [w, h, dpr, suite] of [[2400, 1000, 1, ''], [390, 844, 2, '-m']].filter(x => !process.argv[3] || x[3] === process.argv[3])) {
    const p = await ouvrir(lang, heure, w, h, dpr); await p.addStyleTag({ content: NU })
    let i = sharp(await photo(p)); if (suite) i = i.extract({ left: 0, top: 248, width: 780, height: 1440 })
    console.log(heure, lang, suite, (await i.webp({ quality: 74, alphaQuality: 80 }).toFile(`${D}repli-${heure}-${lang}${suite}.webp`)).size); await p.context().close()
  }
}
// flacons seuls, détourés ; x, y, l, h sont donnés par rapport au pied du flacon, en fraction de la focale : optique.ts s'en sert pour les reposer juste
if (!process.argv[3]) for (const [heure, notes] of [['nuit', [0, 1, 2]], ['jour', [0]]]) {
  const p = await ouvrir('fr', heure, 1200, 1000, 2); await p.addStyleTag({ content: NU })
  await p.evaluate(() => { const { M } = window.eclat; M.table.visible = M.lampe.visible = false })
  for (const n of notes) {
    if (n) { await p.evaluate(i => document.querySelectorAll('input[name=note]')[i].click(), n); await p.waitForTimeout(800) }
    const k = await p.evaluate(() => { const k = window.eclat.cadrer(1200, 1000, window.eclat.etat.cx); return { x: k.w / 2 + k.cx, y: k.h / 2 - k.cy + k.y * k.f / k.z, f: k.f } })
    const { data, info } = await sharp(await photo(p)).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).webp({ quality: 80, alphaQuality: 90 }).toBuffer({ resolveWithObject: true })
    await sharp(data).toFile(`${D}flacon-${heure}-${n}.webp`)
    console.log('flacon', heure, n, data.length, { x: (-info.trimOffsetLeft / 2 - k.x) / k.f, y: (-info.trimOffsetTop / 2 - k.y) / k.f, l: info.width / 2 / k.f, h: info.height / 2 / k.f }, info.width, info.height)
  }
  await p.context().close()
}
await b.close()
