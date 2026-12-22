import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { P, questions, R, T as C } from '@/content/configurateur'
import { champs, contact as K, descriptions, livre, pannes, questions as Q } from '@/content/contact'
import { ui } from '@/content/interface'
import { nomsRoutes } from '@/content/routes'
import { directions, profils, projets } from '@/content/tarifs'
import { sujets } from '@/lib/contact'
import { titreVisible } from './outils'

const bouton = (p: Page, nom: string) => p.getByRole('button', { name: nom, exact: true })

test('le menu mène aux pages et se ferme avec Échap', async ({ page }) => {
  await page.goto('/')
  const ouvrir = page.getByRole('button', { name: ui.menu.fr, exact: true })
  await ouvrir.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden(); await expect(ouvrir).toBeFocused()
  await ouvrir.click()
  await page.getByRole('dialog').getByRole('link', { name: nomsRoutes.faq.fr, exact: true }).click()
  await expect(page).toHaveURL(/\/faq$/); await expect(page.getByRole('dialog')).toBeHidden()
  await page.goBack(); await expect(page).toHaveURL(/\/$/)
})

test('la recherche trouve une page avec les mots des gens', async ({ page }) => {
  await page.goto('/studio')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox', { name: ui.chercher.fr }).fill('devis')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/configurateur/)
})

test('changer de langue garde la page', async ({ page }) => {
  await page.goto('/creations/orbit')
  await page.locator('header').getByRole('link', { name: ui.autreLangue.fr }).click()
  await expect(page).toHaveURL(/\/en\/work\/orbit$/); await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('le configurateur va jusqu’au résultat, se souvient et donne un PDF', async ({ page }) => {
  await page.goto('/configurateur')
  const repondre = async (i: number, reponses: string[]) => {
    await expect(page.getByRole('heading', { name: questions[i].titre.fr.replace(/\n/g, ' ') })).toBeVisible()
    for (const r of reponses) await page.locator('form label').filter({ hasText: r }).first().click()
    await page.locator('form button[type=submit]').click()
  }
  await repondre(0, [profils.independant.fr]); await repondre(1, [projets.site.nom.fr]); await repondre(2, [directions.editorial.nom.fr])
  await repondre(3, []); await repondre(4, []); await repondre(5, [])
  await expect(page.locator('tfoot')).toContainText('€')
  const total = await page.locator('tfoot').innerText()
  await page.getByLabel(R.nom.fr).first().fill('Camille')

  const [fichier] = await Promise.all([page.waitForEvent('download'), bouton(page, R.pdf.fr).first().click()])
  expect(fichier.suggestedFilename()).toBe(P.titreFichier.fr + '.pdf')
  const pdf = await readFile(await fichier.path()); expect(pdf.subarray(0, 5).toString()).toBe('%PDF-'); expect(pdf.length).toBeGreaterThan(10_000)

  await page.goto('/configurateur')
  await expect(page.getByRole('status').filter({ hasText: C.reprise.fr.split('{')[0].trim() })).toBeVisible()
  await expect(page.locator('tfoot')).toHaveText(total.replace(/\s+/g, ' ').trim(), { useInnerText: true })
})

test('la demande de devis dit la vérité quand rien n’est branché', async ({ page }) => {
  await page.goto('/configurateur?etape=projets')
  await page.locator('form label').filter({ hasText: projets.portfolio.nom.fr }).first().click()
  await page.goto('/configurateur?etape=resultat')
  await page.locator('#d-nom').fill('Camille Test'); await page.locator('#d-courriel').fill('camille@exemple.fr')
  await page.waitForTimeout(3100)
  await page.route('**/api/contact', r => r.fulfill({ status: 503, json: { etat: 'non_configure' } }))
  await bouton(page, R.envoyer.fr).click()
  await expect(page.getByRole('alert').filter({ hasText: R.ko.non_configure.fr })).toBeVisible()
  await expect(page.getByText(R.livre.fr, { exact: true })).toHaveCount(0)
  await page.unroute('**/api/contact')
  await page.route('**/api/contact', r => r.fulfill({ json: { etat: 'livre', reference: 'RR-ESSAI' } }))
  await bouton(page, R.envoyer.fr).click()
  await expect(page.getByText('RR-ESSAI')).toBeVisible()
})

test('la lettre s’écrit question par question et n’annonce un envoi que s’il a eu lieu', async ({ page }) => {
  await page.goto('/contact')
  const suivant = () => page.locator('#lettre-question button:not([type=button])').first().click()
  await page.getByLabel(Q.nom.q.fr).fill('Camille')
  await suivant()
  await bouton(page, sujets.question.fr).click()
  await page.getByLabel(descriptions.question.q.fr).fill('Court')
  await suivant(); await expect(page.locator('#pas-faute')).toBeVisible()
  await page.getByLabel(descriptions.question.q.fr).fill('Est-ce que vous travaillez avec des associations ?')
  await suivant()
  await bouton(page, 'Par e-mail').click()
  await page.getByLabel(Q.courriel.q.fr).fill('camille@exemple.fr')
  await suivant()

  await page.route('**/api/contact', r => r.fulfill({ status: 503, json: { etat: 'non_configure' } }))
  await bouton(page, K.envoyer.fr).click()
  await expect(page.getByRole('alert').filter({ hasText: pannes.non_configure.t.fr })).toBeVisible()
  await expect(page.getByText(livre.titre.fr, { exact: true })).toHaveCount(0)

  // le brouillon survit à un rechargement
  await page.reload()
  await expect(page.getByText(K.brouillon.fr)).toBeVisible()
  await page.unroute('**/api/contact')
  await page.route('**/api/contact', r => r.fulfill({ json: { etat: 'livre', reference: 'RR-ESSAI' } }))
  await bouton(page, K.envoyer.fr).click()
  await expect(page.getByText('RR-ESSAI')).toBeVisible()
})

test('le formulaire refuse les envois douteux', async ({ request, baseURL }) => {
  const bon = { nom: 'Camille', sujet: 'projet', description: 'Un site pour mon atelier de céramique.', courriel: 'camille@exemple.fr', langue: 'fr', rr_duree: '9000' }
  const envoyer = (corps: Record<string, string>, origin = baseURL!) => request.post('/api/contact', { headers: { origin, 'x-real-ip': `test-${Math.random()}` }, multipart: corps })
  expect((await envoyer(bon, 'https://ailleurs.exemple')).status()).toBe(403)
  expect((await envoyer({ ...bon, rr_site: 'robot' })).status()).toBe(422)
  expect((await envoyer({ ...bon, rr_duree: '200' })).status()).toBe(422)
  const faux = await envoyer({ ...bon, courriel: 'pas une adresse' }); expect(faux.status()).toBe(422); expect((await faux.json()).champs.courriel).toBeTruthy()
})

test('ce qui n’est pas configuré reste éteint et le dit', async ({ request }) => {
  test.skip(!!process.env.BASE && !/localhost/.test(process.env.BASE), 'une préversion en ligne peut avoir ses clés')
  expect((await request.get('/api/acompte')).status()).toBe(503)
  expect(await (await request.get('/api/assistant')).json()).toEqual({ actif: false })
})

test('tout le contenu reste là en mouvement réduit', async ({ browser }) => {
  const p = await (await browser.newContext({ reducedMotion: 'reduce', locale: 'fr-FR' })).newPage()
  for (const a of ['/', '/sites-web', '/creations', '/automatisations']) {
    await p.goto(a)
    await expect(p.locator('html')).toHaveAttribute('data-reduit', '')
    await titreVisible(p)
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(f => setTimeout(f, 80)) } })
    expect(await p.evaluate(() => [...document.querySelectorAll('main h2')].filter(h => getComputedStyle(h).opacity === '0').map(h => h.textContent))).toEqual([])
  }
})
