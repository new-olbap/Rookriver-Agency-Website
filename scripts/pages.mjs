/**
 * Version sans serveur du site, pour GitHub Pages.
 *   npm run pages              fabrique le dossier out/ et vérifie que rien n'y manque
 *   npm run pages -- servir    le montre comme GitHub Pages le montrera, sur http://localhost:4000
 * BASE_PATH : dossier où le site sera rangé (« /nom-du-dépôt »), vide sur un domaine à lui. SITE_URL : adresse publique complète.
 *
 * GitHub Pages ne sait ni réécrire une adresse ni exécuter du code. On travaille donc sur une copie, .next-pages,
 * où chaque page reçoit sa vraie adresse (/tarifs/ et /en/pricing/), et où les chemins « /img/… » reçoivent leur dossier.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { routes } from '../content/routes.ts'

const BASE = process.env.BASE_PATH ?? '', SITE = process.env.SITE_URL || `http://localhost:4000${BASE}`, C = '.next-pages', S = 'out'
const PUBLIC = '(?:img|fonts|models|marque)'

if (process.argv[2] === 'servir') {
  const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', txt: 'text/plain; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2' }
  createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), dedans = p.startsWith(BASE + '/') || p === BASE, f = join(S, dedans ? p.slice(BASE.length) : '/absent')
    if (q.method !== 'GET' && q.method !== 'HEAD') return r.writeHead(405).end()
    if (dedans && existsSync(f) && statSync(f).isDirectory() && !p.endsWith('/')) return r.writeHead(301, { location: p + '/' + u.search }).end()
    const x = p.endsWith('/') ? join(f, 'index.html') : f, la = dedans && existsSync(x) && statSync(x).isFile(), vu = la ? x : join(S, '404.html')
    r.writeHead(la ? 200 : 404, { 'content-type': types[extname(vu).slice(1)] ?? 'application/octet-stream' }).end(q.method === 'HEAD' ? undefined : readFileSync(vu))
  }).listen(process.env.PORT ?? 4000, () => console.log(`http://localhost:${process.env.PORT ?? 4000}${BASE}/`))
} else construire()

function construire() {
  rmSync(C, { recursive: true, force: true })
  for (const d of ['app', 'components', 'content', 'lib', 'styles', 'public', 'package.json', 'tsconfig.json']) cpSync(d, join(C, d === 'app' ? 'vues' : d), { recursive: true })
  for (const f of globSync(`${C}/{vues,components,content,lib,styles}/**/*.{ts,tsx,css,json}`)) {
    const t = readFileSync(f, 'utf8'), n = t.replace(new RegExp(`(["'\`(\\s])/(?=${PUBLIC}/)`, 'g'), `$1${BASE}/`)
    if (n !== t) writeFileSync(f, n)
  }
  const deposer = (f, t) => { mkdirSync(dirname(join(C, f)), { recursive: true }); writeFileSync(join(C, f), t) }
  for (const f of ['icon.svg', 'apple-icon.png', 'manifest.ts']) cpSync(join(C, 'vues', f), join(C, 'app', f))
  deposer('components/contact/action.ts', 'export const envoyerSans = async () => null\n') // le formulaire sans JavaScript a besoin d'un serveur
  deposer('next.config.ts', `export default ${JSON.stringify({ output: 'export', basePath: BASE, trailingSlash: true, images: { unoptimized: true }, experimental: { cssChunking: 'graph' }, typescript: { ignoreBuildErrors: true }, turbopack: { root: process.cwd() } })}\n`)

  for (const lang of ['fr', 'en']) {
    const la = `app/${lang === 'fr' ? '(fr)' : 'en'}`, p = `const p = { params: Promise.resolve({ lang: '${lang}' }), searchParams: Promise.resolve({}) }\n`
    deposer(`${la}/layout.tsx`, `import { manques } from '@/content/legal'\nimport Cadre, { generateMetadata as meta } from '@/vues/[lang]/layout'\nexport { viewport } from '@/vues/[lang]/layout'\n${p}export const generateMetadata = async () => ({ ...await meta(p), ...(manques.length && { robots: { index: false } }) })\nexport default function Racine({ children }) { return Cadre({ ...p, children }) }\n`)
    deposer(`${la}/error.tsx`, `'use client'\nexport { default } from '@/vues/[lang]/error'\n`)
    for (const f of globSync('**/page.tsx', { cwd: 'app/[lang]' })) {
      const [nom, ...suite] = dirname(f).split('/').filter(x => x !== '.'), r = Object.values(routes).find(r => r.fr === (nom ?? ''))
      if (!r && nom !== '[...reste]') throw new Error(`${f} : cette page n'est pas dans content/routes.ts`)
      deposer(join(la, r ? r[lang] : 'introuvable', ...suite, 'page.tsx'), `import Page, { generateMetadata as meta } from '@/vues/[lang]/${f.replace('.tsx', '')}'\n${p}export const generateMetadata = () => meta(p)\nexport default function Adresse() { return Page(p) }\n`)
    }
  }

  const { status } = spawnSync(process.execPath, [createRequire(import.meta.url).resolve('next/dist/bin/next'), 'build'], {
    cwd: C, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_STATIQUE: 'oui', NEXT_PUBLIC_BASE: BASE, NEXT_PUBLIC_SITE_URL: SITE, NEXT_TELEMETRY_DISABLED: '1' },
  })
  if (status !== 0) process.exit(status ?? 1) // null : la construction a été tuée
  rmSync(S, { recursive: true, force: true }); renameSync(join(C, 'out'), S)
  // une seule page 404 pour tout le site : une adresse anglaise inconnue va vers la version anglaise
  writeFileSync(join(S, '404.html'), readFileSync(join(S, 'introuvable/index.html'), 'utf8').replace('<head>', `<head><script>location.pathname.startsWith('${BASE}/en/')&&location.replace('${BASE}/en/introuvable/')</script>`))
  writeFileSync(join(S, 'version.txt'), (process.env.GITHUB_SHA ?? 'local') + '\n')
  verifier()
}

/** Chaque fichier et chaque page cités existent, et aucun chemin n'a perdu son dossier. Une adresse composée dans le code, ou rangée dans les données d'une page, n'est pas vue. */
function verifier() {
  const fautes = new Set(), pages = globSync(`${S}/**/*.html`), cite = new RegExp(`["'\`(\\s=](?:${SITE}|${BASE})(/(?:${PUBLIC}|_next)/[\\w./@~%-]+\\.\\w+)`, 'g'), nu = new RegExp(`["'\`(\\s]/${PUBLIC}/[\\w./-]*`, 'g'), lien = new RegExp(`href="${BASE}(/[^"?#]*)`, 'g'), sorti = new RegExp(`(?:href|src|action)="/(?!/|${BASE.slice(1)}/)[^"]*`, 'g')
  for (const f of globSync(`${S}/**/*.{html,js,css,txt}`)) {
    const t = readFileSync(f, 'utf8')
    if (BASE) for (const [m] of t.matchAll(nu)) fautes.add(`${f} : chemin sans son dossier ${m}`)
    if (BASE && f.endsWith('.html')) for (const [m] of t.matchAll(sorti)) fautes.add(`${f} : lien sans son dossier ${m}`)
    for (const [, u] of t.matchAll(cite)) if (!existsSync(S + decodeURIComponent(u))) fautes.add(`${f} : fichier absent ${u}`)
    if (f.endsWith('.html')) for (const [, u] of t.matchAll(lien)) if (!existsSync(u.endsWith('/') ? `${S}${u}index.html` : S + u)) fautes.add(`${f} : page absente ${u}`)
  }
  if (fautes.size) { console.error([...fautes].slice(0, 40).join('\n')); console.error(`${fautes.size} chemin(s) à corriger`); process.exit(1) }
  console.log(`${pages.length} pages dans ${S}/, tous les chemins répondent`)
}
