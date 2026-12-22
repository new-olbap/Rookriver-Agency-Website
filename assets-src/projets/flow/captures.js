// Fabrique les images du projet depuis la page elle-même : avant.webp, apres.webp (vignette), mobile-fr.webp, mobile-en.webp (téléphone), partage.jpg et partage-en.jpg.
// Le site doit tourner sur http://localhost:3000. Usage : node assets-src/projets/flow/captures.js [dossier de travail] [avant|apres|mobile|partage]. Demande playwright et ImageMagick.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), T = process.argv[2] || '/tmp', seul = process.argv[3], veut = n => !seul || seul === n, D = 'public/img/projets/flow/'
const im = (...a) => execFileSync('convert', a)
const cacher = 'header:not([class*=enseigne]), [class*=barreMobile], nav, nextjs-portal { visibility: hidden !important }'
async function scene(p, mode, h) {
  await p.evaluate(() => scrollTo(0, document.querySelector('[class*=piste]').getBoundingClientRect().top + scrollY + 40)); await p.waitForTimeout(1500)
  if (mode === 'apres') { await p.locator('[role=switch]').evaluate(b => b.click()); await p.waitForTimeout(6000) }
  await p.locator('[class*=tube] input').evaluate((i, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })) }, h)
  await p.waitForTimeout(7000)
}
;(async () => {
  const b = await chromium.launch(), page = async (w, h, o = {}) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, ...o })).newPage(); p.setDefaultTimeout(60000); return p }
  const ouvrir = async (p, u) => { await p.goto('http://localhost:3000' + u, { waitUntil: 'load' }); await p.waitForTimeout(5000) }
  for (const [mode, h] of [['avant', 9.62], ['apres', 9.45]].filter(x => veut(x[0]))) {
    const p = await page(1400, 1000); await ouvrir(p, '/creations/flow'); await scene(p, mode, h)
    await p.addStyleTag({ content: cacher + '[class*=terre],[class*=objets],[class*=curseur],[class*=goutte]{display:none!important}[class*=camera]{height:100%!important;transform:translateX(210px)!important}' }); await p.waitForTimeout(1200)
    await p.screenshot({ path: `${T}/${mode}.png` }); im(`${T}/${mode}.png`, '-quality', '80', `${D}${mode}.webp`); await p.context().close()
  }
  for (const [l, u] of [['fr', '/creations/flow'], ['en', '/en/work/flow']].filter(() => veut('mobile'))) {
    const p = await page(390, 844, { deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); await ouvrir(p, u); await scene(p, 'apres', 9.45); await p.screenshot({ path: `${T}/m-${l}.png` }); im(`${T}/m-${l}.png`, '-quality', '78', `${D}mobile-${l}.webp`); await p.context().close()
  }
  for (const [f, u] of [['partage', '/creations/flow'], ['partage-en', '/en/work/flow']].filter(() => veut('partage'))) {
    const p = await page(1200, 630); await ouvrir(p, u); await scene(p, 'avant', 9.62)
    await p.addStyleTag({ content: cacher + '[class*=terre],[class*=objets],[class*=soleil]{display:none!important}[class*=camera]{height:100%!important;transform:translate(-46px,346px)!important}' }); await p.waitForTimeout(1200); await p.screenshot({ path: `${T}/bas.png` })
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500)
    await p.addStyleTag({ content: 'html,body,body *{background-color:transparent!important}body *{visibility:hidden!important}[class*=enseigne][class*=mot],[class*=enseigne][class*=mot] *{visibility:visible!important}[class*=enseigne][class*=mot]{position:fixed!important;left:158px;top:24px;width:900px!important}[class*=pied],[class*=conduite],[class*=intro],[class*=piste]{display:none!important}[class*=papiers] span{background-color:#fbfefe!important}' }); await p.waitForTimeout(1500)
    await p.screenshot({ path: `${T}/mot.png`, omitBackground: true }); im(`${T}/bas.png`, `${T}/mot.png`, '-composite', '-quality', '86', `${D}${f}.jpg`); await p.context().close()
  }
  await b.close()
})()
