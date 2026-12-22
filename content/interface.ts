import type { L } from '@/lib/i18n'
import { statique } from '../lib/statique.ts'
import type { Route } from './routes'

/** Textes communs à toutes les pages. */
export const ui = {
  evitement: { fr: 'Aller au contenu', en: 'Skip to content' },
  menu: { fr: 'Menu', en: 'Menu' },
  fermer: { fr: 'Fermer', en: 'Close' },
  estimer: { fr: 'Estimer mon projet', en: 'Estimate my project' },
  reprendre: { fr: 'Reprendre mon estimation', en: 'Resume my estimate' },
  ecrire: { fr: 'Nous écrire', en: 'Write to us' },
  autreLangue: { fr: 'Read this page in English', en: 'Lire cette page en français' },
  sansJs: statique
    ? { fr: 'JavaScript est coupé dans ce navigateur. Tout se lit, mais les essais ne répondent pas.', en: 'JavaScript is off in this browser. Everything can be read, but the demos will not respond.' }
    : { fr: 'JavaScript est coupé dans ce navigateur. Tout se lit et le formulaire de contact fonctionne, mais les essais ne répondent pas.', en: 'JavaScript is off in this browser. Everything can be read and the contact form works, but the demos will not respond.' },
  chercher: { fr: 'Chercher une page ou une action', en: 'Search for a page or an action' },
  rienTrouve: { fr: 'Rien ne correspond. Essayez « tarifs », « restaurant » ou « nuit ».', en: 'Nothing matches. Try “pricing”, “restaurant” or “night”.' },
  sonOn: { fr: 'Activer le son', en: 'Turn sound on' },
  sonOff: { fr: 'Couper le son', en: 'Turn sound off' },
  reglages: { fr: 'Réglages d’affichage', en: 'Display settings' },
  qualite: { fr: 'Qualité d’image', en: 'Image quality' },
  lumiere: { fr: 'Lumière', en: 'Light' },
  mouvement: { fr: 'Mouvement', en: 'Motion' },
  marqueReel: { fr: 'Projet réel', en: 'Real project' },
  marqueReelLong: { fr: 'Outil réel, conçu et terminé par le studio. Les noms, prix et références de la démonstration sont fictifs.', en: 'A real tool, designed and finished by the studio. Names, prices and references in the demonstration are fictional.' },
  marqueConcept: { fr: 'Concept studio', en: 'Studio concept' },
  marqueConceptLong: { fr: 'Projet fictif imaginé par le studio pour montrer ce que nous savons faire. Aucun client réel, aucun résultat inventé.', en: 'Fictional project created by the studio to show what we can do. No real client, no invented results.' },
  estimation: { fr: 'Estimation indicative, à confirmer par un devis.', en: 'Indicative estimate, to be confirmed by a quote.' },
} satisfies Record<string, L>

export const optionsPrefs = {
  qualite: [
    { v: 'auto', l: { fr: 'Automatique', en: 'Automatic' } },
    { v: 'performance', l: { fr: 'Performance', en: 'Performance' } },
    { v: 'equilibre', l: { fr: 'Équilibré', en: 'Balanced' } },
    { v: 'cinema', l: { fr: 'Cinéma', en: 'Cinema' } },
  ],
  heure: [
    { v: 'auto', l: { fr: 'L’heure qu’il est', en: 'Right now' } },
    { v: 'aube', l: { fr: 'Aube', en: 'Dawn' } },
    { v: 'jour', l: { fr: 'Jour', en: 'Day' } },
    { v: 'soir', l: { fr: 'Soir', en: 'Evening' } },
    { v: 'nuit', l: { fr: 'Nuit', en: 'Night' } },
  ],
  mouvement: [
    { v: 'auto', l: { fr: 'Comme mon appareil', en: 'Same as my device' } },
    { v: 'complet', l: { fr: 'Complet', en: 'Full' } },
    { v: 'reduit', l: { fr: 'Réduit', en: 'Reduced' } },
  ],
} as const

/** Le nom s'allonge à chaque page : « Rook & River & Vous ». Court, pour tenir à côté du menu. */
export const suites: Partial<Record<Route, L>> = {
  creations: { fr: 'Compagnie', en: 'Company' }, sites: { fr: 'Sites', en: 'Sites' }, ia: { fr: 'IA', en: 'AI' }, automatisations: { fr: 'Automates', en: 'Automation' },
  particuliers: { fr: 'Vous', en: 'You' }, professionnels: { fr: 'Vos clients', en: 'Your clients' }, studio: { fr: 'Nous', en: 'Us' }, labo: { fr: 'Labo', en: 'Labs' }, tarifs: { fr: 'Tarifs', en: 'Prices' },
  configurateur: { fr: 'Votre tour', en: 'Your tower' }, contact: { fr: 'Vous', en: 'You' }, faq: { fr: 'Questions', en: 'Questions' }, identite: { fr: 'Identité', en: 'Brand' }, coulisses: { fr: 'Coulisses', en: 'Backstage' },
  mentions: { fr: 'La loi', en: 'The law' }, confidentialite: { fr: 'Vos données', en: 'Your data' },
}

/** Le menu suit la coupe de la tour, de la couronne jusqu'au lac. */
export const etages = [
  { nom: { fr: 'La couronne', en: 'The crown' }, z: 8.6, liens: ['creations', 'labo'] },
  { nom: { fr: 'Les étages', en: 'The floors' }, z: 5.5, liens: ['sites', 'ia', 'automatisations', 'identite'] },
  { nom: { fr: 'La porte', en: 'The door' }, z: 1.6, liens: ['particuliers', 'professionnels'] },
  { nom: { fr: 'La rive', en: 'The shore' }, z: .4, liens: ['studio', 'tarifs', 'configurateur', 'faq', 'contact'] },
] as const

/** Quand une page plante chez le visiteur. */
export const panne = {
  titre: { fr: 'On monte\nau créneau.', en: 'A piece fell\noff the tower.' },
  texte: { fr: 'Une pièce de cette page est tombée, et vous n’y êtes pour rien. Réessayez : la plupart du temps, elle se remet en place.', en: 'A piece of this page has come loose, and it is not your fault. Try again: most of the time, it goes back into place.' },
  encore: { fr: 'Remettre la pièce', en: 'Put it back' },
  dire: { fr: 'Nous prévenir', en: 'Let us know' },
  accueil: { fr: 'Aller à l’accueil', en: 'Go to the home page' },
}

/** Couleurs de l'en-tête à la toute première image, avant que la page ne soit active : le thème de sa première section. tests/e2e/pages.spec.ts vérifie que c'est encore vrai. */
const premiers: Partial<Record<Route, string>> = { accueil: 'ciel', sites: 'ciel', ia: 'ciel', automatisations: 'ciel', professionnels: 'ciel', coulisses: 'ciel', configurateur: 'ciel', faq: 'ciel', confidentialite: 'ciel', particuliers: 'chaux', creations: 'chaux', studio: 'chaux', tarifs: 'chaux', mentions: 'chaux' }
const premiersProjets: Record<string, string> = { eclat: 'ambre-banc', 'maison-aube': 'maison-vitre', individual: 'individual' }
export const premierTheme = (route?: Route | null, slug?: string) => slug ? premiersProjets[slug] ?? 'chaux' : route ? premiers[route] ?? 'nuit' : 'chaux'
