// Cuit les images fixes avec le vrai moteur de la page (tissu.ts, corde.ts) : vignettes et image de partage. Usage : node cuire.mjs <chemin de playwright> <dossier temporaire>
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
const [, , PW, TMP] = process.argv, R = new URL('../../../', import.meta.url).pathname, P = R + 'components/projets/penelope/', S = R + 'public/img/projets/penelope/'
const { chromium } = createRequire(import.meta.url)(PW)
const code = [R + 'lib/gl.ts', P + 'tissu.ts', P + 'corde.ts'].map(f => stripTypeScriptTypes(readFileSync(f, 'utf8'), { mode: 'transform' }).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n;\n').replace('const pas = l *', 'const pas = l *')
const b64 = f => readFileSync(f).toString('base64')
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage()
p.on('pageerror', e => console.log('ERREUR', e.message)); p.on('console', m => console.log(m.text()))
await p.setContent('<body></body>'); await p.addScriptTag({ content: code + ';Object.assign(window,{tisser,carton,percer,TEINTES,Corde,peindre})' })
const cuire = (nom, o, q = 80) => p.evaluate(async ({ o, font, nav }) => {
  const f = new FontFace('G', `url(data:font/woff2;base64,${font})`, { weight: '900' }); document.fonts.add(await f.load())
  const { w, h, pas, k, front, haut, partage } = o, T = TEINTES, B = [[T.prix, 14], [T.client, 9], [T.prix, 5], [T.article, 12], [T.quantite, 2], [T.prix, 13], [T.client, 5]], n = B.reduce((a, x) => a + x[1], 0)
  const bande = r => { let i = r % n; for (const [c, m] of B) { if (i < m) return c; i -= m } }
  const c = document.createElement('canvas'); c.style.cssText = `position:fixed;width:${w}px;height:${h}px`; document.body.append(c)
  const L = Math.ceil(w / pas), H = Math.ceil(h / pas), pol = '900 120px G'
  const k0 = carton(L, H, T.gaude, g => {
    const raie = (y, m, t) => { g.fillStyle = t; g.fillRect(0, Math.round(y), L, m) }, m = Math.round(L * .05)
    if (haut) { const e = H * .27; percer(g, 'PÉNÉ', pol, m, Math.round(H * .06), L - 2 * m, Math.round(e + 6), bande); percer(g, 'LOPE', pol, m, Math.round(H * .06 + e + 10), L - 2 * m, Math.round(e), bande); raie(H * .69, 3, T.client); raie(H * .71 + 2, 2, T.article) }
    else { percer(g, 'PÉNÉLOPE', pol, m, Math.round(H * .1), L - 2 * m, Math.round(H * .42), bande); raie(H * .58, 1, T.prix); raie(H * .58 + 4, 6, T.client); raie(H * .58 + 12, 2, T.lin); raie(H * .58 + 17, 3, T.quantite); raie(H * .58 + 22, 7, T.article) }
    raie(H * .8, 4, T.client); raie(H * .87, 3, T.article)
  })
  if (!tisser(c, k0, { pas, chaine: '#e2d65a', trame: T.gaude, front: front * H, t: 2, pli: 1 }, k)) throw Error('WebGL2 absent')
  if (!partage) return c.toDataURL('image/png')
  const s = document.createElement('canvas'); s.width = w * k; s.height = h * k; const g = s.getContext('2d'); g.fillStyle = T.gaude; g.fillRect(0, 0, s.width, s.height); g.drawImage(c, 0, 0); g.setTransform(k, 0, 0, k, 0, 0)
  const y = front * h - 2
  ;[[.12, .3, T.article, .12], [.34, .47, T.quantite, .16], [.52, .7, T.prix, .1]].forEach(([a, z, t, l]) => { const q = new Corde([w * a, y], [w * z, y], w * (z - a) * (1 + l * 5), 24); q.poser(300); peindre(g, q.trace(), 9, t, { hauteur: 10 }) })
  const q = new Corde([w * .86, y], [w * .84, y + 46], 46, 10); peindre(g, q.trace(), 9, T.client, { hauteur: 10 })
  const i = new Image(); i.src = 'data:image/webp;base64,' + nav; await i.decode(); g.translate(w * .84, y + 44); g.rotate(1.5); g.drawImage(i, -8, -30, 160, 60)
  return s.toDataURL('image/png')
}, { o, font: b64(R + 'public/fonts/projets/penelope/grenze-900.woff2'), nav: b64(S + 'navette-bois.webp') }).then(d => {
  writeFileSync(`${TMP}/cuit.png`, Buffer.from(d.split(',')[1], 'base64')); execFileSync('convert', [`${TMP}/cuit.png`, ...(nom.endsWith('jpg') ? ['-resize', '1200x630!', '-strip'] : []), '-quality', String(q), S + nom]); console.log(nom)
})
await cuire('nappe.webp', { w: 1100, h: 700, pas: 4, k: 1, front: 1.02 }, 40)
await cuire('nappe-haute.webp', { w: 420, h: 480, pas: 3.2, k: 1.5, front: 1.02, haut: true }, 40)
await cuire('partage.jpg', { w: 1200, h: 630, pas: 4, k: 2, front: .68, partage: true }, 62)
await b.close()
