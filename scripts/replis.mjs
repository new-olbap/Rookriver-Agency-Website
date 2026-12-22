// Rend les images de repli d'une scène de la tour, aux quatre lumières et aux deux formats, fond transparent.
// Usage, serveur lancé : node scripts/replis.mjs <chemin> <nom>   ex. node scripts/replis.mjs /automatisations automatisations
import { chromium } from 'playwright'
import sharp from 'sharp'

const [chemin, nom, seules] = process.argv.slice(2), base = process.env.BASE ?? 'http://localhost:3000'
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const taches = ['jour', 'aube', 'soir', 'nuit'].flatMap(h => [[h, '', 1600, 1000], [h, '-e', 780, 1688]]).filter(([h, e]) => !seules || seules.split(',').includes(h + e))
const une = async ([heure, e, w, h]) => {
  const etroit = e === '-e', c = await b.newContext({ viewport: { width: etroit ? 390 : w, height: etroit ? 844 : h }, deviceScaleFactor: etroit ? 2 : 1, hasTouch: etroit, isMobile: etroit }), p = await c.newPage()
  await p.addInitScript(h => localStorage.setItem('rr-prefs', JSON.stringify({ state: { heure: h, visites: 5 }, version: 0 })), heure)
  await p.goto(`${base}${chemin}${chemin.includes('?') ? '&' : '?'}qualite=cinema`, { waitUntil: 'load', timeout: 60000 })
  await p.waitForSelector('canvas', { timeout: 30000 }); await p.waitForTimeout(+(process.env.ATTENTE ?? 11000))
  // tout disparaît sauf la toile
  await p.addStyleTag({ content: '*,*::before,*::after{background:none!important;visibility:hidden!important;box-shadow:none!important}canvas{visibility:visible!important}' })
  const png = await p.locator('canvas').first().screenshot({ omitBackground: true, timeout: 60000 })
  const f = `public/img/tour/${nom}-${heure}${e}.webp`, i = await sharp(png).webp({ quality: 78, alphaQuality: 90, effort: 5 }).toFile(f)
  console.log(f, `${i.width}×${i.height}`, `${Math.round(i.size / 1024)} ko`); await c.close()
}
// deux à la fois : le rendu logiciel occupe déjà plusieurs cœurs
await Promise.all([0, 1].map(async () => { for (let t; (t = taches.shift());) await une(t).catch(e => console.log('ÉCHEC', t.join(' '), e.message.slice(0, 200))) }))
await b.close()
