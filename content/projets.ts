import type { L } from '@/lib/i18n'

/** Les sept concepts studio. Aucun n'est un client : l'étiquette « Concept studio » est affichée partout où ils apparaissent. */
export type Projet = {
  slug: string
  nom: string
  genre: L
  resume: L
  /** liquide dans lequel la couronne du projet est figée sur la page Créations */
  liquide: L
  /** couleurs propres au projet : fond, texte, accent */
  fond: string
  texte: string
  accent: string
  services: L[]
}

export const projets: Projet[] = [
  {
    slug: 'eclat', nom: 'ÉCLAT',
    genre: { fr: 'maison de parfum', en: 'perfume house' },
    resume: { fr: 'Un parfum ne se photographie pas. On a donc construit la lumière qui le traverse.', en: 'You cannot photograph a scent. So we built the light that passes through it.' },
    liquide: { fr: 'ambre', en: 'amber' }, fond: '#2a1206', texte: '#ffe9cf', accent: '#f2a33a',
    services: [{ fr: 'Boutique en ligne', en: 'Online store' }, { fr: 'Produit en 3D', en: '3D product' }, { fr: 'Identité', en: 'Identity' }],
  },
  {
    slug: 'orbit', nom: 'ORBIT',
    genre: { fr: 'plateforme d’analyse', en: 'analytics platform' },
    resume: { fr: 'Des chiffres qui gravitent autour d’une question, au lieu de s’empiler dans des cases.', en: 'Numbers that orbit a question instead of piling up in boxes.' },
    liquide: { fr: 'mercure', en: 'mercury' }, fond: '#d9dce0', texte: '#15171c', accent: '#ff4b1f',
    services: [{ fr: 'Application web', en: 'Web application' }, { fr: 'Tableau de bord', en: 'Dashboard' }, { fr: 'Visualisation', en: 'Data visualisation' }],
  },
  {
    slug: 'maison-aube', nom: 'MAISON AUBE',
    genre: { fr: 'restaurant', en: 'restaurant' },
    resume: { fr: 'Le site suit la journée du restaurant : il change de lumière, de carte et de voix avec l’heure.', en: 'The site follows the restaurant’s day: its light, menu and voice change with the hour.' },
    liquide: { fr: 'huile d’olive', en: 'olive oil' }, fond: '#f3c9a5', texte: '#3a1a22', accent: '#8a1f3d',
    services: [{ fr: 'Site de restaurant', en: 'Restaurant website' }, { fr: 'Réservation', en: 'Booking' }, { fr: 'Carte vivante', en: 'Living menu' }],
  },
  {
    slug: 'form', nom: 'FORM',
    genre: { fr: 'agence d’architecture', en: 'architecture practice' },
    resume: { fr: 'On entre dans les plans. La coupe, la maquette et la visite sont une seule et même page.', en: 'Walk into the drawings. Section, model and visit are one single page.' },
    liquide: { fr: 'plâtre', en: 'plaster' }, fond: '#e9e7e1', texte: '#1b1b19', accent: '#1f3bff',
    services: [{ fr: 'Portfolio', en: 'Portfolio' }, { fr: 'Maquette en 3D', en: '3D model' }, { fr: 'Direction artistique', en: 'Art direction' }],
  },
  {
    slug: 'velocity', nom: 'VELOCITY',
    genre: { fr: 'véhicule électrique', en: 'electric vehicle' },
    resume: { fr: 'Un configurateur qui se conduit : la peinture, la route et la lumière réagissent à la vitesse.', en: 'A configurator you can drive: paint, road and light all react to speed.' },
    liquide: { fr: 'laque', en: 'lacquer' }, fond: '#0f1012', texte: '#f3f1ec', accent: '#e8371b',
    services: [{ fr: 'Configurateur 3D', en: '3D configurator' }, { fr: 'Temps réel', en: 'Real time' }, { fr: 'Lancement de produit', en: 'Product launch' }],
  },
  {
    slug: 'flow', nom: 'FLOW',
    genre: { fr: 'automatisation d’atelier', en: 'workshop automation' },
    resume: { fr: 'La journée d’un petit atelier, avant et après : mêmes gens, mêmes clients, moins de recopie.', en: 'A small workshop’s day, before and after: same people, same customers, less copying.' },
    liquide: { fr: 'eau claire', en: 'clear water' }, fond: '#cfe9f1', texte: '#0d2f3d', accent: '#0f7fa8',
    services: [{ fr: 'Automatisation', en: 'Automation' }, { fr: 'Intégrations', en: 'Integrations' }, { fr: 'Outil interne', en: 'Internal tool' }],
  },
  {
    slug: 'individual', nom: 'INDIVIDUAL',
    genre: { fr: 'portfolio personnel', en: 'personal portfolio' },
    resume: { fr: 'Le portfolio d’une étudiante, au budget d’une étudiante. Aucune 3D, beaucoup de soin.', en: 'A student’s portfolio on a student’s budget. No 3D, plenty of care.' },
    liquide: { fr: 'encre', en: 'ink' }, fond: '#f7f5ef', texte: '#1d1a3a', accent: '#2c2bd1',
    services: [{ fr: 'Portfolio', en: 'Portfolio' }, { fr: 'CV interactif', en: 'Interactive CV' }, { fr: 'Petit budget', en: 'Small budget' }],
  },
]
