import { defineConfig } from '@playwright/test'
import { BASE as dossier, statique } from './lib/statique'

// Teste le site construit : `npm run build` puis `npm run e2e`. BASE vise une autre adresse, par exemple une préversion en ligne.
// Pour la version GitHub Pages : `npm run pages`, puis NEXT_PUBLIC_STATIQUE=oui NEXT_PUBLIC_BASE=<le BASE_PATH de la construction> npm run e2e
const base = (process.env.BASE ?? `http://localhost:${statique ? 4000 : 3000}`) + dossier + '/'
const chromium = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROMIUM && { executablePath: process.env.CHROMIUM }) }

export default defineConfig({
  testDir: 'tests/e2e',
  // les machines de GitHub n'ont pas de carte graphique, et leur vitesse varie du simple au double : une page lente n'y est pas une panne
  timeout: process.env.CI ? 240_000 : 90_000,
  expect: { timeout: process.env.CI ? 30_000 : 15_000 },
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: base, launchOptions: chromium, locale: 'fr-FR', trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure' },
  projects: [
    { name: 'ordinateur', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'telephone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    // les quatre autres tailles ne passent que le contrôle des pages
    ...[[1920, 1080], [1280, 800], [1024, 768], [375, 812]].map(([width, height]) => ({ name: String(width), testMatch: /pages\.spec/, use: { viewport: { width, height } } })),
  ],
  webServer: process.env.BASE ? undefined : { command: statique ? 'npm run pages -- servir' : 'npm start', env: { BASE_PATH: dossier }, url: base, reuseExistingServer: true },
})
