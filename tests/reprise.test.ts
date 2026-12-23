import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const script = readFileSync(new URL('../.github/workflows/reprise.yml', import.meta.url), 'utf8').split('- run: |\n')[1].split('\n        env:')[0]
const gh = `#!/bin/bash
cd "$DOSSIER"; n=$(cat essai); r=$(sed -n "$n"p suite)
case "$*" in
  *"/pages "*) [ -n "$PAGES" ] && echo "$PAGES" ;;
  *"/jobs?"*) echo "$r" ;;
  *"/runs?"*) [ "$r" = ok ] && f=success || f=failure; echo "$(cat envoi) completed $f $n" ;;
  "run rerun"*) echo "relance $3" >> journal; echo $((n + 1)) > essai ;;
esac`
const sleep = `#!/bin/bash
cd "$DOSSIER"; [ "$1" = 30 ] || echo "$1" >> journal
if [ "$1" = "$NOUVEL_ENVOI" ]; then echo 2 > envoi; echo 1 > essai; echo ok > suite; fi`

/** Joue le fichier avec un faux GitHub. `suite` donne le résultat de chaque essai : « ok », ou les travaux ratés. Rend les attentes et les relances. */
function jouer(suite: string[], env: Record<string, string> = {}) {
  const d = mkdtempSync(join(tmpdir(), 'reprise-'))
  for (const [f, t] of Object.entries({ gh, sleep, suite: suite.join('\n'), essai: env.ESSAI ?? '1', envoi: '1', journal: '' })) writeFileSync(join(d, f), t, { mode: 0o755 })
  const r = spawnSync('bash', ['-e', '-c', script], { encoding: 'utf8', timeout: 20_000, env: { PATH: `${d}:${process.env.PATH}`, DOSSIER: d, GH_REPO: 'a/b', GITHUB_EVENT_NAME: 'workflow_run', PAGES: 'workflow', ...env } as unknown as NodeJS.ProcessEnv })
  assert.equal(r.status, 0, r.stderr)
  return readFileSync(join(d, 'journal'), 'utf8').trim().split('\n').join(' · ')
}

test('une publication ratée est relancée, sans insister quand la faute vient du code', () => {
  assert.equal(jouer(['ok']), '')
  assert.equal(jouer(['Publier'], { PAGES: '' }), '', 'GitHub Pages éteint : rien à relancer')
  assert.equal(jouer(['Essais 1440, partie 1', 'ok']), '0m · relance 1')
  assert.equal(jouer(['Essais 1440, partie 1', 'Essais 1440, partie 1']), '0m · relance 1', 'le même essai raté deux fois')
  assert.equal(jouer(['Publier', 'Publier', 'Publier', 'ok']), '0m · relance 1 · 15m · relance 1 · 30m · relance 1')
  assert.equal(jouer(Array(9).fill('Publier')), '0m · relance 1 · 15m · relance 1 · 30m · relance 1 · 60m · relance 1', 'on finit par s’arrêter')
  assert.equal(jouer(['Publier', 'Publier'], { NOUVEL_ENVOI: '15m' }), '0m · relance 1 · 15m', 'un envoi plus récent a pris la suite')
  assert.equal(jouer(['Publier', 'Publier', 'Publier', 'Publier', 'Publier', 'ok'], { ESSAI: '5', GITHUB_EVENT_NAME: 'workflow_dispatch' }), 'relance 1', 'demandée à la main : tout de suite')
})
