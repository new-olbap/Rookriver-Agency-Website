// Rend les images de repli d'une scène de la tour, aux quatre lumières et aux deux formats, fond transparent.
// Usage, serveur lancé : node scripts/replis.mjs <chemin> <nom> [lumières, ex. jour,nuit-e] [défilement, en hauteurs d'écran]   ex. node scripts/replis.mjs /automatisations automatisations
// SANS='h1 span' efface d'abord un texte que la scène dessine elle-même dans l'eau (accueil).
// DENSITE=3 affine le format étroit d'une scène qui n'y occupe qu'une bande (Intelligence artificielle).
// REDUIT=1 photographie la scène telle qu'elle s'arrête en mouvement réduit (Coulisses : marée basse ; Sites web : page terminée).
import { chromium } from 'playwright'
import sharp from 'sharp'

const [chemin, nom, seules, ecrans] = process.argv.slice(2), base = process.env.BASE ?? 'http://localhost:3000'
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const taches = ['jour', 'aube', 'soir', 'nuit'].flatMap(h => [[h, ''], [h, '-e']]).filter(([h, e]) => !seules || seules.split(',').includes(h + e))
// plus larges que la plupart des fenêtres : l'image se cale alors sur la hauteur, comme la caméra
const une = async ([heure, e]) => {
  const etroit = e === '-e', c = await b.newContext({ viewport: etroit ? { width: 546, height: 780 } : { width: 2200, height: 1000 }, deviceScaleFactor: etroit ? +(process.env.DENSITE ?? 2) : 1, hasTouch: etroit, isMobile: etroit, reducedMotion: process.env.REDUIT ? 'reduce' : 'no-preference' }), p = await c.newPage()
  await p.addInitScript(h => localStorage.setItem('rr-prefs', JSON.stringify({ state: { heure: h, visites: 5 }, version: 0 })), heure)
  await p.goto(`${base}${chemin}${chemin.includes('?') ? '&' : '?'}qualite=cinema`, { waitUntil: 'load', timeout: 120000 })
  // le texte part dès que React a pris la page, avant que la scène ne le recopie dans l'eau
  if (process.env.SANS) await p.waitForFunction(s => { const l = [...document.querySelectorAll(s)]; if (!l[0] || !Object.keys(l[0]).some(k => k.startsWith('__react'))) return false; l.forEach(e => { e.textContent = '' }); return true }, process.env.SANS, { timeout: 30000 })
  await p.waitForSelector('canvas[data-engine]', { timeout: 120000 }); await p.waitForTimeout(+(process.env.ATTENTE ?? 11000))
  if (ecrans) { await p.evaluate(e => scrollTo(0, e * innerHeight), +ecrans); await p.waitForTimeout(4000) }
  // tout disparaît sauf la toile
  await p.addStyleTag({ content: '*,*::before,*::after{background:none!important;visibility:hidden!important;box-shadow:none!important}canvas{visibility:visible!important}' })
  const png = await p.locator('canvas[data-engine]').first().screenshot({ omitBackground: true, timeout: 180000 })
  const f = `public/img/tour/${nom}-${heure}${e}.webp`, i = await sharp(png).webp({ quality: 78, alphaQuality: 90, effort: 5 }).toFile(f)
  if (i.size < 1e4) throw new Error('image vide, la scène n’était pas prête')
  console.log(f, `${i.width}×${i.height}`, `${Math.round(i.size / 1024)} ko`); await c.close()
}
// deux à la fois : le rendu logiciel occupe déjà plusieurs cœurs
await Promise.all([0, 1].map(async () => { for (let t; (t = taches.shift());) await une(t).catch(e => { console.log('ÉCHEC', t.join(' '), e.message.slice(0, 200)); if (!t.deja) taches.push(Object.assign(t, { deja: true })) }) })) // une seconde chance, à la fin
await b.close()
