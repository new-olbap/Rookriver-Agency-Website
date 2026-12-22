// Pèse l'étude INDIVIDUAL et écrit components/projets/individual/poids.json (octets transférés : woff2 tel quel, le reste minifié puis compressé en Brotli).
// Serveur de développement ouvert : node assets-src/projets/individual/peser.mjs
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'

const ici = 'components/projets/individual', dossier = mkdtempSync(join(tmpdir(), 'peser-')), br = x => brotliCompressSync(x).length
// les briques communes du site (@/…) et React ne sont pas dans la pesée : la page le dit
execFileSync('npx', ['--yes', 'esbuild@0.25.12', `${ici}/Etude.tsx`, '--bundle', '--minify', '--format=esm', '--target=es2022', '--jsx=automatic', `--outdir=${dossier}`, '--external:react*', '--external:next/*', '--external:@/*', '--loader:.woff2=empty'], { stdio: ['ignore', 'ignore', 'inherit'] })
const page = await (await fetch((process.env.BASE ?? 'http://localhost:3000') + '/creations/individual')).text(), debut = page.indexOf('<section data-theme="individual"'), fin = page.indexOf('</section>', page.indexOf('id="oreille"')) + 10
if (debut < 0 || fin < debut) throw new Error('étude introuvable dans la page')
const poids = { police: statSync('public/fonts/projets/individual/anybody.woff2').size, js: br(readFileSync(join(dossier, 'Etude.js'))), html: br(page.slice(debut, fin)), css: br(readFileSync(join(dossier, 'Etude.css'))) }
writeFileSync(`${ici}/poids.json`, JSON.stringify(poids) + '\n')
console.log(poids, Object.values(poids).reduce((a, b) => a + b))
