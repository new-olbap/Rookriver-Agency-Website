import { expect, test } from '@playwright/test'
import { adresse, titreVisible } from './outils'
import { manques } from '@/content/legal'
import { projets } from '@/content/projets'
import { href, routes, type Route } from '@/content/routes'
import { statique } from '@/lib/statique'

const pages = (['fr', 'en'] as const).flatMap(l => [
  ...(Object.keys(routes) as Route[]).map(r => ({ l, chemin: href(l, r) })),
  ...projets.map(p => ({ l, chemin: href(l, 'creations', p.slug) })),
])

for (const { l, chemin } of pages) test(`${chemin} s'affiche sans erreur`, async ({ page }, { project }) => {
  const erreurs: string[] = []
  page.on('pageerror', e => erreurs.push(e.message))
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) erreurs.push(`${r.status()} ${r.url()}`) })
  const r = await page.goto('.' + chemin)
  expect(r!.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('html')).toHaveAttribute('lang', l)
  // au-delà, les moteurs de recherche coupent
  expect(await page.title()).toMatch(/^.{30,60}$/)
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /^.{80,160}$/)
  await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(3)
  await page.waitForTimeout(1500)
  // l'en-tête arrive déjà dans les couleurs de la première section
  await expect(page.locator('header').first()).toHaveAttribute('data-theme', (await r!.text()).match(/<header[^>]*data-theme="([^"]+)"/)![1])
  // jusqu'en bas, par paliers : les images et les scènes se chargent en chemin
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(f => setTimeout(f, 120)) } })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(await page.evaluate(() => [...document.images].filter(i => !i.hasAttribute('alt')).map(i => i.src))).toEqual([])
  expect(await page.evaluate(() => [...document.querySelectorAll('button, a[href]')].filter(e => !(e.closest('[aria-hidden="true"]') || e.textContent!.trim() || e.getAttribute('aria-label') || e.querySelector('[aria-label], title, img[alt]:not([alt=""])'))).map(e => e.outerHTML.slice(0, 160)))).toEqual([])
  // une liste porte l'habillage de la maison : celui du système change avec le navigateur (Contact montre les siennes sur demande)
  if (chemin === href(l, 'contact')) await page.getByRole('button', { name: /d’un coup|at once/ }).click()
  expect(await page.evaluate(() => [...document.querySelectorAll('select')].filter(e => e.checkVisibility({ opacityProperty: true }) && getComputedStyle(e).appearance !== 'none').map(e => e.name || e.ariaLabel))).toEqual([])
  // une seule série passe par ces fenêtres
  if (project.name === '375') {
    // basses : rien de collé n'est plus haut que la place qui lui reste, sinon son bas et ses boutons restent sous l'écran
    for (const [width, height] of [[375, 553], [844, 390], [1280, 580]]) {
      await page.setViewportSize({ width, height })
      await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main *')].filter(e => { const c = getComputedStyle(e); return c.position === 'sticky' && (parseFloat(c.top) || 0) + e.offsetHeight > innerHeight + 1 }).map(e => `${e.className} : ${e.innerText.slice(0, 40)}`)), `fenêtre ${width} × ${height}`).toEqual([])
    }
    // la page suit la fenêtre qu'on agrandit, puis qu'on rétrécit, tout déplié (mouvement réduit)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [1300, 900, 760, 600, 480, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `largeur ${width}`).toBeLessThanOrEqual(0)
    }
  }
  expect(erreurs).toEqual([])
})

test('le plan du site ne liste que des pages qui répondent', async ({ request }) => {
  test.skip(statique, 'pas de plan : les moteurs ne lisent celui-ci qu’à la racine d’un domaine')
  const plan = await (await request.get('./sitemap.xml')).text(), adresses = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  expect(adresses.length).toBe(pages.length - (manques.length ? 4 : 0))
  const mortes = []
  for (const a of adresses) { const r = await request.get(a, { maxRedirects: 0 }); if (r.status() !== 200) mortes.push(`${r.status()} ${a}`) }
  expect(mortes).toEqual([])
})

test('une adresse inconnue répond 404 et garde une sortie', async ({ page }) => {
  for (const [a, l] of [['./nulle-part', 'fr'], ['./en/nowhere', 'en']] as const) {
    const r = await page.goto(a); if (!statique || l === 'fr') expect(r!.status()).toBe(404) // sans serveur, l'anglais passe par une redirection
    await expect(page.locator('html')).toHaveAttribute('lang', l)
    await expect(page.locator(`main a[href="${adresse(l, 'accueil')}"]`).first()).toBeVisible()
  }
})

test('les anciennes formes d’adresse mènent à la bonne page', async ({ request }) => {
  test.skip(statique, 'GitHub Pages ne sait pas rediriger')
  for (const [de, vers] of [['/fr/tarifs', '/tarifs'], ['/en/tarifs', '/en/pricing'], ['/fr', '/']]) {
    const r = await request.get(de, { maxRedirects: 0 })
    expect([301, 308]).toContain(r.status()); expect(new URL(r.headers().location, 'http://x').pathname).toBe(vers)
  }
})

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const r of Object.keys(routes) as Route[]) test(`${href('fr', r)} se lit`, async ({ page }) => {
    await page.goto('.' + href('fr', r))
    await titreVisible(page)
    expect((await page.locator('main').innerText()).length).toBeGreaterThan(400)
    await expect(page.locator(`footer a[href="${adresse('fr', 'contact')}"]`).first()).toBeVisible()
  })
})
