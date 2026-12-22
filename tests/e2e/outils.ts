import { expect, type Page } from '@playwright/test'

/** Le titre se voit vraiment. Sur l'accueil, le h1 n'a pas de hauteur propre : ce sont ses lignes qui comptent. */
export const titreVisible = (p: Page) => expect.poll(() => p.locator('h1, h1 *').evaluateAll(E => E.some(e => {
  const r = e.getBoundingClientRect()
  return r.width > 40 && r.height > 20 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
})), { timeout: 15_000 }).toBe(true)
