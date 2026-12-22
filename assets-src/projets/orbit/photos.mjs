// Photographie la surface de mercure de la page : node assets-src/projets/orbit/photos.mjs (serveur de développement ouvert, puis ImageMagick)
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const D = 'public/img/projets/orbit/', T = (process.env.TMPDIR ?? '/tmp') + '/orbit-', seul = process.argv[2]
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = async (w, h, echelle, sansChiffres, chemin = '/creations/orbit') => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: echelle, locale: 'fr-FR' })).newPage()
  if (sansChiffres) await p.route(/_next\/static\/.*\.js/, async r => { const q = await r.fetch(), t = await q.text(); await r.fulfill({ response: q, body: t.replace('encre > .001', 'encre > 9.') }) })
  await p.goto(`http://localhost:3000${chemin}?qualite=cinema`, { waitUntil: 'load' }); await p.waitForTimeout(4000); await pose(p)
  return p
}
// attend que le liquide se pose, puis rend le point de la question et la hauteur du signe
const pose = async p => { for (let avant = ''; ;) { await p.waitForTimeout(1500); const v = await p.evaluate(() => { const c = document.querySelector('#outil > div').style; return ['--sx', '--sy', '--hq', '--p'].map(v => parseFloat(c.getPropertyValue(v))) }); if (v[0] && v + '' === avant) return v; avant = v + '' } }
if (seul !== 'partage') {
  let p = await page(1440, 900, 2, true)
  const nu = { content: 'html,body,body *{background:none!important;box-shadow:none!important}body *{visibility:hidden}canvas{visibility:visible!important}' }
  await p.addStyleTag(nu)
  const cliche = (n, clip) => p.screenshot({ path: `${T}${n}.png`, omitBackground: true, clip })
  let [x, y, hq] = await pose(p)
  await cliche('question', { x: x - .4 * hq, y: y - hq, width: .8 * hq, height: .88 * hq })
  execFileSync('convert', [`${T}question.png`, '-resize', '720x', '-quality', '84', `${D}question.webp`])
  p = await page(2400, 1500, 1, true); await p.addStyleTag(nu)
  for (const [i, k, l] of [[0, .25, 700], [1, .2, 420]]) { // le fil se rompt en perles
    await p.evaluate(k => { const r = document.getElementById('outil'); scrollTo(0, r.offsetTop + k * .72 * (r.offsetHeight - innerHeight)) }, k); [x, y, hq] = await pose(p)
    await cliche('gouttes', { x: x - .34 * hq, y: y - .97 * hq, width: .7 * hq, height: .86 * hq })
    execFileSync('convert', [`${T}gouttes.png`, '-resize', `${l}x`, '-quality', '82', `${D}gouttes-${i}.webp`])
  }
}
if (!seul || seul === 'partage') for (const [chemin, f] of [['/creations/orbit', 'partage'], ['/en/work/orbit', 'partage-en']]) {
  const p = await page(1200, 630, 1, false, chemin)
  await p.addStyleTag({ content: 'body header:not(main header),body>div>nav,nextjs-portal{display:none!important}' })
  await p.screenshot({ path: `${T}partage.png` })
  execFileSync('convert', [`${T}partage.png`, '-quality', '88', `${D}${f}.jpg`])
}
await b.close()
