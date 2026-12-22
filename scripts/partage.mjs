// Fabrique les images de partage du site (1200×630) à partir de la vraie scène d'accueil.
// Usage, serveur lancé : node scripts/partage.mjs
import { chromium } from 'playwright'
const base = process.env.BASE ?? 'http://localhost:3000'
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
await Promise.all([['fr', '/'], ['en', '/en']].map(async ([l, chemin]) => {
  const p = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage()
  await p.addInitScript(() => localStorage.setItem('rr-prefs', JSON.stringify({ state: { heure: 'jour', visites: 5 }, version: 0 })))
  await p.goto(`${base}${chemin}?qualite=cinema`, { waitUntil: 'load', timeout: 60000 })
  await p.waitForSelector('canvas[data-engine]', { timeout: 30000 }); await p.waitForTimeout(+(process.env.ATTENTE ?? 11000))
  // on ne garde que la scène, le titre et la marque
  await p.addStyleTag({ content: 'body *{visibility:hidden}[data-etape],canvas,h1,h1 *,header > a:first-child,header > a:first-child *{visibility:visible}.vh{visibility:hidden!important}' })
  await p.waitForTimeout(600); await p.screenshot({ path: `public/img/partage-${l}.jpg`, quality: 88, type: 'jpeg' }); console.log(l)
}))
await b.close()
