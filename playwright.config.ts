import { defineConfig } from '@playwright/test'

// Teste le site construit : `npm run build` puis `npm run e2e`. BASE vise une autre adresse, par exemple une préversion en ligne.
const base = process.env.BASE ?? 'http://localhost:3000'
const chromium = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROMIUM && { executablePath: process.env.CHROMIUM }) }

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 1 : 2,
  reporter: 'list',
  use: { baseURL: base, launchOptions: chromium, locale: 'fr-FR', trace: 'retain-on-failure' },
  projects: [
    { name: 'ordinateur', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'telephone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: process.env.BASE ? undefined : { command: 'npm start', url: base, reuseExistingServer: true },
})
