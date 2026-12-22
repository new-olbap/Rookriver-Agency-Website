import type { L } from '@/lib/i18n'

/** Textes communs à toutes les pages. */
export const ui = {
  evitement: { fr: 'Aller au contenu', en: 'Skip to content' },
  menu: { fr: 'Menu', en: 'Menu' },
  fermer: { fr: 'Fermer', en: 'Close' },
  estimer: { fr: 'Estimer mon projet', en: 'Estimate my project' },
  ecrire: { fr: 'Nous écrire', en: 'Write to us' },
  autreLangue: { fr: 'Read this page in English', en: 'Lire cette page en français' },
  chercher: { fr: 'Chercher une page ou une action', en: 'Search for a page or an action' },
  rienTrouve: { fr: 'Rien ne correspond. Essayez « tarifs », « restaurant » ou « nuit ».', en: 'Nothing matches. Try “pricing”, “restaurant” or “night”.' },
  sonOn: { fr: 'Activer le son', en: 'Turn sound on' },
  sonOff: { fr: 'Couper le son', en: 'Turn sound off' },
  reglages: { fr: 'Réglages d’affichage', en: 'Display settings' },
  qualite: { fr: 'Qualité d’image', en: 'Image quality' },
  lumiere: { fr: 'Lumière', en: 'Light' },
  mouvement: { fr: 'Mouvement', en: 'Motion' },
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

/** Le menu suit la coupe de la tour, de la couronne jusqu'au lac. */
export const etages = [
  { nom: { fr: 'La couronne', en: 'The crown' }, z: 8.6, liens: ['creations', 'labo'] },
  { nom: { fr: 'Les étages', en: 'The floors' }, z: 5.5, liens: ['sites', 'ia', 'automatisations'] },
  { nom: { fr: 'La porte', en: 'The door' }, z: 1.6, liens: ['particuliers', 'professionnels'] },
  { nom: { fr: 'La rive', en: 'The shore' }, z: .4, liens: ['studio', 'tarifs', 'configurateur', 'faq', 'contact'] },
] as const
