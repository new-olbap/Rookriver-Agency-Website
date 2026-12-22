import type { L, Lang } from '@/lib/i18n'

/** Une seule table de routes : menu, liens, plan du site, réécritures d'URL et changement de langue en découlent. */
export const routes = {
  accueil: { fr: '', en: '' },
  creations: { fr: 'creations', en: 'work' },
  sites: { fr: 'sites-web', en: 'websites' },
  ia: { fr: 'intelligence-artificielle', en: 'artificial-intelligence' },
  automatisations: { fr: 'automatisations', en: 'automation' },
  particuliers: { fr: 'particuliers', en: 'individuals' },
  professionnels: { fr: 'professionnels', en: 'businesses' },
  studio: { fr: 'studio', en: 'studio' },
  labo: { fr: 'labo', en: 'labs' },
  tarifs: { fr: 'tarifs', en: 'pricing' },
  configurateur: { fr: 'configurateur', en: 'configurator' },
  contact: { fr: 'contact', en: 'contact' },
  faq: { fr: 'faq', en: 'faq' },
  identite: { fr: 'identite', en: 'brand' },
  coulisses: { fr: 'coulisses', en: 'behind-the-scenes' },
  mentions: { fr: 'mentions-legales', en: 'legal-notice' },
  confidentialite: { fr: 'confidentialite', en: 'privacy' },
} satisfies Record<string, L>

export type Route = keyof typeof routes

export const nomsRoutes: Record<Route, L> = {
  accueil: { fr: 'Accueil', en: 'Home' },
  creations: { fr: 'Nos créations', en: 'Our work' },
  sites: { fr: 'Sites web', en: 'Websites' },
  ia: { fr: 'Assistants IA', en: 'AI assistants' },
  automatisations: { fr: 'Automatisations', en: 'Automation' },
  particuliers: { fr: 'Particuliers', en: 'Individuals' },
  professionnels: { fr: 'Professionnels', en: 'Businesses' },
  studio: { fr: 'Le studio', en: 'The studio' },
  labo: { fr: 'R&R Labs', en: 'R&R Labs' },
  tarifs: { fr: 'Tarifs', en: 'Pricing' },
  configurateur: { fr: 'Configurateur', en: 'Configurator' },
  contact: { fr: 'Contact', en: 'Contact' },
  faq: { fr: 'FAQ', en: 'FAQ' },
  identite: { fr: 'Notre identité', en: 'Our brand' },
  coulisses: { fr: 'Les coulisses', en: 'Behind the scenes' },
  mentions: { fr: 'Mentions légales', en: 'Legal notice' },
  confidentialite: { fr: 'Confidentialité', en: 'Privacy' },
}

/** Le français n'a pas de préfixe, l'anglais vit sous /en avec ses propres mots. */
export const href = (lang: Lang, route: Route = 'accueil', slug = '') =>
  '/' + [lang === 'fr' ? '' : lang, routes[route][lang], slug].filter(Boolean).join('/')

/** Retrouve la route et la langue d'une URL publique. */
export function lire(pathname: string): { lang: Lang; route: Route; slug: string } {
  const p = pathname.split('/').filter(Boolean)
  const lang: Lang = p[0] === 'en' ? 'en' : 'fr'
  if (p[0] === lang) p.shift()
  const route = (Object.keys(routes) as Route[]).find(r => routes[r][lang] === (p[0] ?? '')) ?? 'accueil'
  return { lang, route, slug: p.slice(1).join('/') }
}
