// Photographie la vraie scène de la page à douze heures, dans les deux cadrages -> TRAVAIL/png. Le serveur doit tourner sur :3000 ; NODE_PATH doit contenir playwright.
import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(process.env.OUTILS ?? import.meta.url)('playwright')
const H = [6.5, 7.5, 9, 10.5, 12, 13, 14.5, 16, 17.5, 18.75, 19.75, 21.5]
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
for (const [c, w, h] of [['l', 1280, 800], ['h', 480, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  await p.goto('http://localhost:3000/creations/maison-aube?qualite=performance'); await p.waitForSelector('canvas[data-vue]', { timeout: 60000 })
  await p.addStyleTag({ content: `header, nextjs-portal, [class*=ourlet], h1, [class*=scene] > p, [class*=plan] > button, [class*=curseur], [class*=Curseur] { display: none !important } section:has(h1) { padding: 0 !important } [class*=scene] { height: 800px !important } [class*=plan] { --l: ${w}px !important; bottom: 0 !important }` })
  await p.waitForTimeout(4000)
  for (const t of H) {
    await p.evaluate(v => { const i = document.querySelector('section input[type=range]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, String(v)); i.dispatchEvent(new Event('input', { bubbles: true })) }, t)
    await p.waitForTimeout(900); await p.locator('canvas[data-vue]').screenshot({ path: join(process.env.TRAVAIL, 'png', `${c}-${String(t * 60).padStart(4, '0')}.png`) })
  }
  await p.close()
}
await b.close()
