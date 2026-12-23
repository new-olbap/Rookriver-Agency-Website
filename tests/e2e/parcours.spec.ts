import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { P, questions, R, T as C } from '@/content/configurateur'
import { experiences } from '@/components/labo'
import { contact as K, descriptions, livre, pannes, questions as Q } from '@/content/contact'
import { coulisses } from '@/content/coulisses'
import { ui } from '@/content/interface'
import { projets as creations } from '@/content/projets'
import { href, nomsRoutes, routes, type Route } from '@/content/routes'
import { directions, profils, projets } from '@/content/tarifs'
import { sujets } from '@/lib/contact'
import { statique } from '@/lib/statique'
import { adresse, titreVisible } from './outils'

const bouton = (p: Page, nom: string) => p.getByRole('button', { name: nom, exact: true })

test('le menu mène aux pages et se ferme avec Échap', async ({ page }) => {
  await page.goto('./')
  const ouvrir = page.getByRole('button', { name: ui.menu.fr, exact: true })
  await ouvrir.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden(); await expect(ouvrir).toBeFocused()
  await ouvrir.click()
  await page.getByRole('dialog').getByRole('link', { name: nomsRoutes.faq.fr, exact: true }).click()
  await expect(page).toHaveURL(/\/faq\/?$/); await expect(page.getByRole('dialog')).toBeHidden()
  await page.goBack(); await expect(page).toHaveURL(/\/$/)
})

test('dans les coulisses, couper le code montre une page qui existe', async ({ page }) => {
  await page.goto('./coulisses')
  await bouton(page, coulisses.essais.cas.find(c => c.cle === 'script')!.b![0].fr).click()
  expect((await page.request.get((await page.locator('iframe[sandbox]').getAttribute('src'))!)).status()).toBe(200)
})

test('la recherche trouve une page avec les mots des gens', async ({ page }) => {
  await page.goto('./studio')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox', { name: ui.chercher.fr }).fill('devis')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/configurateur/)
})

test('changer de langue garde la page', async ({ page }) => {
  await page.goto('./creations/orbit')
  await page.locator('header').getByRole('link', { name: ui.autreLangue.fr }).click()
  await expect(page).toHaveURL(/\/en\/work\/orbit\/?$/); await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('le configurateur va jusqu’au résultat, se souvient et donne un PDF', async ({ page }) => {
  await page.goto('./configurateur')
  const repondre = async (i: number, reponses: string[]) => {
    await expect(page.getByRole('heading', { name: questions[i].titre.fr.replace(/\n/g, ' ') })).toBeVisible()
    for (const r of reponses) await page.locator('form label').filter({ hasText: r }).first().click()
    await page.locator('form button[type=submit]').click()
  }
  await repondre(0, [profils.independant.fr]); await repondre(1, [projets.site.nom.fr]); await repondre(2, [directions.editorial.nom.fr])
  await repondre(3, []); await repondre(4, []); await repondre(5, [])
  await expect(page.locator('tfoot')).toContainText('€')
  // un ajout conseillé change vraiment le total
  const avant = await page.locator('tfoot').innerText()
  await page.getByRole('region', { name: R.conseils.fr }).getByRole('button').first().click()
  await expect(page.getByRole('status').filter({ hasText: R.ajoute.fr.split('.')[0] })).toBeVisible()
  const total = await page.locator('tfoot').innerText(); expect(total).not.toBe(avant)
  await page.getByLabel(R.nom.fr).first().fill('Camille')

  const [fichier] = await Promise.all([page.waitForEvent('download'), bouton(page, R.pdf.fr).first().click()])
  expect(fichier.suggestedFilename()).toBe(P.titreFichier.fr + '.pdf')
  const pdf = await readFile(await fichier.path()); expect(pdf.subarray(0, 5).toString()).toBe('%PDF-'); expect(pdf.length).toBeGreaterThan(10_000)

  await page.goto('./configurateur')
  await expect(page.getByRole('status').filter({ hasText: C.reprise.fr.split('{')[0].trim() })).toBeVisible()
  await expect(page.locator('tfoot')).toHaveText(total.replace(/\s+/g, ' ').trim(), { useInnerText: true })
})

test('sur un petit téléphone, chaque question du configurateur montre ses réponses sans défiler', async ({ page }, { project }) => {
  test.skip(project.name !== 'telephone', 'rangée de boutons du téléphone')
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('./configurateur')
  for (const { titre } of questions.slice(0, 6)) {
    await expect(page.getByRole('heading', { name: titre.fr.replace(/\n/g, ' ') })).toBeVisible()
    // une réponse compte si le doigt l'atteint en haut comme en bas : ni sous la tour, ni sous les boutons
    await expect.poll(() => page.locator('form label, form input[type=range]').evaluateAll(E => E.filter(e => {
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2
      return [r.top + 4, r.bottom - 4].every(y => e.contains(document.elementFromPoint(x, y)))
    }).length)).toBeGreaterThan(1)
    await page.locator('form button[type=submit]').click()
  }
})

test('la demande de devis dit la vérité quand rien n’est branché', async ({ page }) => {
  test.skip(statique, 'sans serveur, la demande s’emporte : essai suivant')
  await page.goto('./configurateur?etape=projets')
  await page.locator('form label').filter({ hasText: projets.portfolio.nom.fr }).first().click()
  await page.goto('./configurateur?etape=resultat')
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

test('sans serveur, la lettre et la demande s’emportent et rien n’annonce un envoi', async ({ page }) => {
  test.skip(!statique, 'version GitHub Pages')
  await page.goto('./configurateur?etape=projets')
  await page.locator('form label').filter({ hasText: projets.portfolio.nom.fr }).first().click()
  await page.goto('./configurateur?etape=resultat')
  await expect(page.getByText(R.sansEnvoi.fr)).toBeVisible(); await expect(bouton(page, R.envoyer.fr)).toHaveCount(0)

  await page.goto('./contact?sujet=question')
  await expect(page.getByText(K.sansServeur.debut.fr)).toBeVisible()
  const suivant = () => page.locator('#lettre-question button:not([type=button])').first().click()
  await page.getByLabel(Q.nom.q.fr).fill('Camille'); await suivant()
  await page.getByLabel(descriptions.question.q.fr).fill('Est-ce que vous travaillez avec des associations ?'); await suivant()
  await bouton(page, 'Par e-mail').click()
  await page.getByLabel(Q.courriel.q.fr).fill('camille@exemple.fr'); await suivant()
  await expect(page.getByText(K.sansServeur.t.fr)).toBeVisible(); await expect(bouton(page, K.envoyer.fr)).toHaveCount(0)
  await expect(page.getByText(livre.titre.fr, { exact: true })).toHaveCount(0)
})

test('une adresse partagée rouvre la bonne chose', async ({ page }) => {
  await page.goto('./labo?experience=patine')
  await expect(page.getByRole('tab', { selected: true })).toContainText(experiences.find(e => e.slug === 'patine')!.nom.fr)
  await page.goto('./contact?sujet=question')
  await expect(page.getByLabel(Q.nom.q.fr)).toBeVisible() // le sujet n'est plus demandé
  await page.goto('./configurateur?quoi=site&qui=independant&etape=resultat')
  await expect(page.locator('tfoot')).toContainText('€')
})

test('la lettre s’écrit question par question et n’annonce un envoi que s’il a eu lieu', async ({ page }) => {
  test.skip(statique, 'essai précédent')
  await page.goto('./contact')
  const suivant = () => page.locator('#lettre-question button:not([type=button])').first().click()
  await expect(page.getByText(/^Encore \d/)).toHaveCount(0) // pas de compte avant de savoir ce qui vous amène
  await bouton(page, sujets.question.fr).click()
  await page.getByLabel(Q.nom.q.fr).fill('Camille')
  await suivant()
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
  // la lettre est arrivée sans ses pièces jointes : la page le dit
  await page.route('**/api/contact', r => r.fulfill({ json: { etat: 'livre', reference: 'RR-ESSAI', sansFichiers: true } }))
  await bouton(page, K.envoyer.fr).click()
  await expect(page.getByText('RR-ESSAI')).toBeVisible(); await expect(page.getByText(livre.sansFichiers.fr)).toBeVisible()
})

// une page qui s'en va pendant qu'elle mesure ou dessine : l'erreur ne se voit pas à l'écran, seulement ici
for (const [nom, suite] of [['les pages', Object.keys(routes).map(r => adresse('fr', r as Route))], ['les projets', creations.flatMap(p => [adresse('fr', 'creations', p.slug), adresse('fr', 'creations')])]] as const) test(`${nom} s’enchaînent sans aucune erreur`, async ({ page }) => {
  test.slow()
  const fautes: string[] = []; page.on('pageerror', e => fautes.push(`${new URL(page.url()).pathname} : ${e.message}`))
  await page.goto('./creations'); await page.waitForLoadState('networkidle')
  const arriver = async (vers: string) => { await expect(page).toHaveURL(u => u.pathname === vers); await page.waitForTimeout(500); await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * .35)); await page.waitForTimeout(400) }
  for (const vers of suite) { await page.locator(`a[href="${vers}"]`).first().evaluate((a: HTMLElement) => a.click()); await arriver(vers) }
  // au retour, le navigateur retire la page d'un coup, sans la transition
  for (const vers of suite.slice(0, -1).reverse()) { await page.goBack({ waitUntil: 'commit' }); await arriver(vers) }
  expect(fautes).toEqual([])
})

test('un second clic pendant le passage d’eau l’emporte', async ({ page }) => {
  await page.goto('./faq'); await page.waitForLoadState('networkidle')
  const clic = (a: string) => page.locator(`a[href="${a}"]`).first().evaluate((e: HTMLElement) => e.click())
  await clic(adresse('fr', 'tarifs')); await page.waitForTimeout(250); await clic(adresse('fr', 'studio'))
  await expect(page).toHaveURL(/\/studio\/?$/)
  await expect(page.locator('html[data-passage], html[data-attente]')).toHaveCount(0)
})

test('un lien cliqué aboutit même si l’on défile pendant le chargement', async ({ page }) => {
  await page.goto('./creations'); await titreVisible(page); await page.waitForLoadState('networkidle')
  // l'écran est retenu une seconde par le passage d'eau : le défaut n'apparaissait qu'après
  await page.route(u => u.searchParams.has('_rsc'), async r => { await new Promise(f => setTimeout(f, 2500)); await r.continue() })
  await page.evaluate(v => document.querySelector<HTMLAnchorElement>(`a[href="${v}"]`)!.click(), adresse('fr', 'contact')); await page.waitForTimeout(400)
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * .5))
  await expect(page).toHaveURL(/\/contact\/?$/, { timeout: 15_000 })
  // l'adresse a suivi le vol : le retour ramène au projet qu'on regardait
  await page.goBack(); await expect(page).toHaveURL(/\/creations\/?#\w+$/)
})

test('le formulaire refuse les envois douteux', async ({ request, baseURL }) => {
  test.skip(statique, 'pas de serveur')
  const bon = { nom: 'Camille', sujet: 'projet', description: 'Un site pour mon atelier de céramique.', courriel: 'camille@exemple.fr', langue: 'fr', rr_duree: '9000' }
  const envoyer = (corps: Record<string, string>, origin = new URL(baseURL!).origin) => request.post('./api/contact', { headers: { origin, 'x-real-ip': `test-${Math.random()}` }, multipart: corps })
  expect((await envoyer(bon, 'https://ailleurs.exemple')).status()).toBe(403)
  expect((await envoyer({ ...bon, rr_site: 'robot' })).status()).toBe(422)
  expect((await envoyer({ ...bon, rr_duree: '200' })).status()).toBe(422)
  const faux = await envoyer({ ...bon, courriel: 'pas une adresse' }); expect(faux.status()).toBe(422); expect((await faux.json()).champs.courriel).toBeTruthy()
})

test('ce qui n’est pas configuré reste éteint et le dit', async ({ request }) => {
  test.skip(statique || !!process.env.BASE && !/localhost/.test(process.env.BASE), 'une préversion en ligne peut avoir ses clés')
  const acompte = await request.get('./api/acompte', { maxRedirects: 0 }); expect(acompte.status()).toBe(303); expect(acompte.headers().location).toContain('/contact?acompte=indisponible')
  expect(await (await request.get('./api/assistant')).json()).toEqual({ actif: false })
})

test('le son se coupe à tout moment, même quand l’en-tête est caché', async ({ page }) => {
  await page.goto('./faq')
  await page.locator('html.js').waitFor()
  await page.locator('header').getByRole('button', { name: 'Activer le son' }).click()
  await page.evaluate(() => scrollTo(0, 900))
  await expect(page.locator('header')).toHaveAttribute('data-cache')
  await page.locator('header').getByRole('button', { name: 'Couper le son' }).click()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rr-prefs')!).state.son)).toBe(false)
})

test('« Mouvement réduit » arrête aussi les animations de la feuille de style', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rr-prefs', JSON.stringify({ state: { mouvement: 'reduit' }, version: 0 })))
  await page.goto('./tarifs')
  await expect(page.locator('html[data-reduit]')).toBeAttached()
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && Number(a.effect?.getComputedTiming().duration) > 1).length)).toBe(0)
})

test('la fonderie cachée s’ouvre en tapant « cuivre » et se ferme avec Échap', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sur téléphone, elle s’ouvre par la recherche')
  await page.goto('./faq')
  await page.locator('html.js').waitFor()
  await page.waitForTimeout(500)
  await page.keyboard.type('cuivre')
  const fonderie = page.getByRole('dialog', { name: 'Vous avez trouvé la fonderie.' })
  await expect(fonderie).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(fonderie).toBeHidden()
})

test('tout le contenu reste là en mouvement réduit', async ({ browser }) => {
  test.slow() // quatre pages défilées en entier, avec la 3D calculée par le processeur
  const p = await (await browser.newContext({ reducedMotion: 'reduce', locale: 'fr-FR' })).newPage()
  for (const a of ['./', './sites-web', './creations', './automatisations']) {
    await p.goto(a)
    await expect(p.locator('html')).toHaveAttribute('data-reduit', '')
    await titreVisible(p)
    // un léger défilement ne chasse pas le titre : à plat, l'avancement d'une section collée passait de 0 à 1 au premier pixel
    await p.evaluate(() => scrollTo(0, 8)); await p.waitForTimeout(600)
    expect(await p.evaluate(() => [...document.querySelectorAll('main h1, main h1 *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && (r.right < 0 || r.left > innerWidth) }).map(e => e.textContent))).toEqual([])
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(f => setTimeout(f, 80)) } })
    expect(await p.evaluate(() => [...document.querySelectorAll('main h2')].filter(h => getComputedStyle(h).opacity === '0').map(h => h.textContent))).toEqual([])
  }
  // un style changé par un script se mesure aussitôt : une transition, même de .01ms, rendait l'ancienne valeur et la feuille imprimée d'Individual débordait
  await p.goto('./creations/individual')
  await p.locator('main p[style*=font-size]').waitFor(); await p.waitForTimeout(1500)
  const plein = await p.locator('main p[style*=font-size]').evaluate((f: HTMLElement) => f.offsetHeight / f.parentElement!.clientHeight)
  expect(plein).toBeGreaterThan(.8); expect(plein).toBeLessThanOrEqual(1)
})
