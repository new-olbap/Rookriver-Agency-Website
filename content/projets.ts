import type { L } from '@/lib/i18n'
import { ui } from './interface.ts'

/** Deux outils réels et terminés, puis sept concepts du studio. L'étiquette de `marque()` est affichée partout où un projet apparaît. */
export type Projet = {
  slug: string
  nom: string
  /** outil réel et terminé, décrit avec les seuls faits de son dépôt ; absent : concept du studio, sans client */
  reel?: true
  genre: L
  resume: L
  /** liquide dans lequel la couronne du projet est figée sur la page Créations */
  liquide: L
  /** dit sous le prix : ce qu'il ne couvre pas */
  horsPrix?: L
  /** couleurs propres au projet : fond, texte, accent */
  fond: string
  texte: string
  accent: string
  services: L[]
}

export const projets: Projet[] = [
  {
    slug: 'majstock', nom: 'MAJSTOCK', reel: true,
    genre: { fr: 'mise à jour de stock pour Shopify', en: 'stock updates for Shopify' },
    resume: { fr: 'Le fichier du fournisseur d’un côté, la boutique de l’autre. L’outil compare, signale et prépare la mise à jour. Vous validez.', en: 'The supplier’s file on one side, the shop on the other. The tool compares, flags and prepares the update. You approve it.' },
    liquide: { fr: 'encre de tampon', en: 'stamp ink' }, fond: '#c89a63', texte: '#1a120a', accent: '#0b6b34',
    services: [{ fr: 'Outil web', en: 'Web tool' }, { fr: 'Automatisation', en: 'Automation' }, { fr: 'Fichiers Excel et CSV', en: 'Excel and CSV files' }],
  },
  {
    // le nom de l'entreprise n'est pas affiché : à ajouter ici seulement avec son accord
    slug: 'penelope', nom: 'PÉNÉLOPE', reel: true,
    genre: { fr: 'agent IA d’une société de chauffage', en: 'AI agent for a heating company' },
    resume: { fr: 'Elle retrouve le client, propose les lignes du devis, puis s’arrête. Rien ne s’enregistre sans un clic humain.', en: 'It finds the customer, drafts the quote lines, then stops. Nothing is saved without a human click.' },
    liquide: { fr: 'teinture', en: 'dye' }, fond: '#ddd04a', texte: '#211810', accent: '#8f1626',
    services: [{ fr: 'Assistant IA', en: 'AI assistant' }, { fr: 'Dictée vocale', en: 'Voice dictation' }, { fr: 'Logiciel métier', en: 'Trade software' }],
    horsPrix: { fr: 'C’est le prix d’un assistant et d’une automatisation simples. Relier un logiciel de gestion ou ajouter la voix, comme ici, se chiffre dans le devis.', en: 'That is the price of a simple assistant and a simple automation. Connecting management software or adding voice, as here, is priced in the quote.' },
  },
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
    resume: { fr: 'Le site suit la journée du restaurant : il change de lumière, de carte et de voix avec l’heure.', en: 'The site follows the restaurant’s day: its light, menu and voice change with the hour.' },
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
    resume: { fr: 'Un configurateur qui se conduit : la peinture, la route et la lumière réagissent à la vitesse.', en: 'A configurator you can drive: paint, road and light all react to speed.' },
    liquide: { fr: 'laque', en: 'lacquer' }, fond: '#f3b6ae', texte: '#3a0d08', accent: '#b41c06',
    services: [{ fr: 'Configurateur 3D', en: '3D configurator' }, { fr: 'Temps réel', en: 'Real time' }, { fr: 'Lancement de produit', en: 'Product launch' }],
  },
  {
    slug: 'flow', nom: 'FLOW',
    genre: { fr: 'automatisation d’atelier', en: 'workshop automation' },
    resume: { fr: 'La journée d’un petit atelier, avant et après : mêmes gens, mêmes clients, moins de recopie.', en: 'A small workshop’s day, before and after: same people, same customers, less copying.' },
    liquide: { fr: 'eau claire', en: 'clear water' }, fond: '#cfe9f1', texte: '#0d2f3d', accent: '#0f7fa8',
    services: [{ fr: 'Automatisation', en: 'Automation' }, { fr: 'Intégrations', en: 'Integrations' }, { fr: 'Outil interne', en: 'Internal tool' }],
  },
  {
    slug: 'individual', nom: 'INDIVIDUAL',
    genre: { fr: 'portfolio personnel', en: 'personal portfolio' },
    resume: { fr: 'Le portfolio d’une étudiante, en une seule phrase qu’on déplie. Aucune 3D, beaucoup de soin.', en: 'A student’s portfolio, in a single sentence that unfolds. No 3D, plenty of care.' },
    liquide: { fr: 'encre', en: 'ink' }, fond: '#f7f5ef', texte: '#1d1a3a', accent: '#2c2bd1',
    services: [{ fr: 'Portfolio', en: 'Portfolio' }, { fr: 'CV interactif', en: 'Interactive CV' }, { fr: 'Petit budget', en: 'Small budget' }],
  },
]

export const reels = projets.filter(p => p.reel), concepts = projets.filter(p => !p.reel)
export const marque = (p: Projet) => p.reel ? ui.marqueReel : ui.marqueConcept
export const marqueLongue = (p: Projet) => p.reel ? ui.marqueReelLong : ui.marqueConceptLong
