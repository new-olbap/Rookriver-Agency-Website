// Images de partage, une par langue : l'ouverture de la page, telle quelle, en 1200 x 630. Serveur de développement ouvert, Playwright et ImageMagick disponibles.
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright')
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
for (const [chemin, f] of [['/creations/individual', 'partage'], ['/en/work/individual', 'partage-en']]) {
  await p.goto((process.env.BASE ?? 'http://localhost:3000') + chemin, { waitUntil: 'load' })
  await p.addStyleTag({ content: 'body > *:not(:has(h1)), header, nav { display: none !important } section:has(h1) { padding-top: 3rem !important }' })
  await p.waitForTimeout(2500)
  await p.screenshot({ path: '/tmp/individual-partage.png' })
  execFileSync('convert', ['/tmp/individual-partage.png', '-resize', '1200x630', '-quality', '88', `public/img/projets/individual/${f}.jpg`])
}
await b.close()
