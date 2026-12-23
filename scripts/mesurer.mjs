// Mesure chaque page et écrit un tableau Markdown (celui de docs/performance.md) : poids, affichage, travail par image, mémoire.
// Usage, après « npm run build » et « npm start » : node scripts/mesurer.mjs [largeurxhauteur] [adresses…]   ex. node scripts/mesurer.mjs 390x844 / /tarifs
// CLS : la pire série de sauts, cinq secondes au plus et moins d'une seconde entre deux, comme Google le compte.
// BASE=adresse du site · QUALITE=cinema, equilibre ou performance · LENT=4 ralentit le processeur, comme un téléphone moyen
import { execSync } from 'node:child_process'
import { chromium } from 'playwright'

const [taille = '1440x900', ...choix] = process.argv.slice(2), [width, height] = taille.split('x').map(Number), tel = width < 500, { BASE = 'http://localhost:3000', QUALITE, LENT = 1 } = process.env
const pages = choix.length ? choix : [...(await (await fetch(BASE + '/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname).filter(p => !/^\/en(\/|$)/.test(p))
console.log(`| Page (${taille}) | La page, ko | dont scripts | Images et 3D, premier écran | Préparé pour la suite | En descendant | LCP, ms | CLS | Script par image, ms | Tout le fil, ms | Mémoire, Mo |\n| :-- |${' --: |'.repeat(10)}`)

for (const page of pages) {
  // un navigateur neuf à chaque page : la mémoire de l'une ne compte pas pour la suivante
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  try {
    const c = await b.newContext({ viewport: { width, height }, isMobile: tel, hasTouch: tel, deviceScaleFactor: tel ? 3 : 1 }), p = await c.newPage(), cdp = await c.newCDPSession(p), r = {}
    let phase = 0
    await p.addInitScript(() => { const m = window.mesure = { lcp: 0, cls: 0, n: 0, debut: -1e9, fin: -1e9, somme: 0 }; new PerformanceObserver(l => { for (const e of l.getEntries()) m.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { const t = e.startTime; if (t - m.fin > 1000 || t - m.debut > 5000) { m.debut = t; m.somme = 0 } m.fin = t; m.somme += e.value; m.cls = Math.max(m.cls, m.somme) } }).observe({ type: 'layout-shift', buffered: true }) })
    await cdp.send('Network.enable'); await cdp.send('Performance.enable', { timeDomain: 'threadTicks' })
    cdp.on('Network.requestWillBeSent', e => { r[e.requestId] = { u: e.request.url, phase, o: 0 } })
    cdp.on('Network.loadingFinished', e => { if (r[e.requestId]) r[e.requestId].o = e.encodedDataLength })
    if (LENT > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +LENT })
    const html = await (await fetch(BASE + page)).text()
    await p.goto(BASE + page + (QUALITE ? (page.includes('?') ? '&' : '?') + 'qualite=' + QUALITE : ''), { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(8000)
    phase = 1
    const lcp = await p.evaluate(() => mesure.lcp) // avant de défiler : ensuite, chaque grande image qui arrive en serait un nouveau
    const lire = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value * 1000])), avant = await lire()
    // un défilement régulier du haut en bas, au plus 16 secondes
    await p.evaluate(async () => { const H = document.documentElement.scrollHeight - innerHeight, d = Math.min(16000, H / innerHeight * 900), t0 = performance.now(); for (let x = 0; x < 1; mesure.n++) { x = Math.min(1, (performance.now() - t0) / d); scrollTo(0, H * x); await new Promise(requestAnimationFrame) } })
    const apres = await lire(); await p.waitForTimeout(1500)
    const { cls, n, utiles } = await p.evaluate(() => ({ ...mesure, utiles: [...document.scripts, ...document.styleSheets].map(x => x.src || x.href) }))
    const type = ({ u }) => { const nom = new URL(u).pathname; return /_rsc=/.test(u) || /\.(js|css)$/.test(nom) && !utiles.includes(u) ? 'suite' : html.includes(nom.split('/').pop()) && /\.(js|css|woff2)$/.test(nom) || nom === page ? 'page' : 'reste' }
    const ko = f => Math.round(Object.values(r).filter(f).reduce((s, x) => s + x.o, 0) / 1024)
    const { processInfo } = await (await b.newBrowserCDPSession()).send('SystemInfo.getProcessInfo')
    const memoire = Math.round(processInfo.filter(x => x.type === 'renderer' || x.type === 'GPU').reduce((s, x) => s + +execSync(`ps -o rss= -p ${x.id}`), 0) / 1024), parImage = k => ((apres[k] - avant[k]) / n).toFixed(1).replace('.', ',')
    console.log('| ' + [page, ko(x => type(x) === 'page'), ko(x => type(x) === 'page' && /\.js$/.test(x.u)), ko(x => type(x) === 'reste' && !x.phase), ko(x => type(x) === 'suite'), ko(x => type(x) === 'reste' && x.phase), Math.round(lcp), cls.toFixed(3).replace('.', ','), parImage('ScriptDuration'), parImage('TaskDuration'), memoire].join(' | ') + ' |')
  } catch (e) { console.log(`| ${page} | échec : ${e.message.slice(0, 80)} |`) }
  await b.close()
}
