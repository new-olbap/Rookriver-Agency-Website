import type { L, Lang } from '@/lib/i18n'
import { statique } from '../lib/statique.ts'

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
  identite: { fr: 'Identité', en: 'Brand identity' },
  coulisses: { fr: 'Les coulisses', en: 'Behind the scenes' },
  mentions: { fr: 'Mentions légales', en: 'Legal notice' },
  confidentialite: { fr: 'Confidentialité', en: 'Privacy' },
}

/** Le français n'a pas de préfixe, l'anglais vit sous /en avec ses propres mots. Un hébergeur de fichiers range chaque page dans un dossier : là, l'adresse finit par « / ». */
export const href = (lang: Lang, route: Route = 'accueil', slug = '') => {
  const p = [lang === 'fr' ? '' : lang, routes[route][lang], slug].filter(Boolean).join('/')
  return '/' + p + (statique && p ? '/' : '')
}
