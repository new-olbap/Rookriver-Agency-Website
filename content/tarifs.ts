import type { L } from '@/lib/i18n'

/**
 * SOURCE UNIQUE DES PRIX. Tout le site (tarifs, configurateur, calculateur, pages services) lit ce fichier.
 * Les montants sont des ESTIMATIONS de départ, en euros, à valider par le studio avant publication.
 * [bas, haut] : fourchette. Changer un nombre ici le change partout.
 */
export const valide = false // passez à true quand les montants sont confirmés : la mention « provisoire » disparaît
export const mention: L = {
  fr: 'Estimation indicative, hors taxes éventuelles. Le prix définitif est celui du devis.',
  en: 'Indicative estimate, before any applicable tax. The quote sets the final price.',
}
/** La même chose en court : la mention entière est dite une fois près du premier prix de la page. */
export const courte: L = { fr: 'Estimation, à confirmer par un devis.', en: 'Estimate, to be confirmed by a quote.' }
export const provisoire: L = { fr: 'Barème provisoire, en cours de validation par le studio.', en: 'Provisional rates, still being confirmed by the studio.' }

type F = [bas: number, haut: number]
/** Qui demande : n'influe pas sur le prix, seulement sur le ton et les conseils. */
export const profils = {
  particulier: { fr: 'Un particulier', en: 'An individual' },
  independant: { fr: 'Un indépendant', en: 'A freelancer' },
  association: { fr: 'Une association', en: 'A non-profit' },
  entreprise: { fr: 'Une entreprise', en: 'A company' },
  startup: { fr: 'Une startup', en: 'A startup' },
  autre: { fr: 'Autre chose', en: 'Something else' },
} satisfies Record<string, L>
export type Profil = keyof typeof profils

type Base = { nom: L; aide: L; prix: F; page?: F; semaines: F; mois?: F; visuel: boolean }
/** Prix d'un projet d'une seule page (ou d'un seul parcours). `page` : chaque page en plus. `mois` : coût d'usage mensuel. */
export const projets = {
  site: { nom: { fr: 'Un site web', en: 'A website' }, aide: { fr: 'Vous présenter, être trouvé, être contacté.', en: 'Introduce yourself, get found, get contacted.' }, prix: [690, 1100], page: [110, 190], semaines: [2, 3], visuel: true },
  portfolio: { nom: { fr: 'Un portfolio', en: 'A portfolio' }, aide: { fr: 'Montrer ce que vous savez faire.', en: 'Show what you can do.' }, prix: [450, 750], page: [80, 140], semaines: [1, 3], visuel: true },
  boutique: { nom: { fr: 'Une boutique en ligne', en: 'An online shop' }, aide: { fr: 'Catalogue, panier et paiement compris.', en: 'Catalogue, basket and payment included.' }, prix: [2400, 3900], page: [110, 190], semaines: [4, 6], visuel: true },
  application: { nom: { fr: 'Une application web', en: 'A web application' }, aide: { fr: 'Un outil sur mesure, dans le navigateur.', en: 'A custom tool, in the browser.' }, prix: [6500, 12000], semaines: [8, 14], visuel: true },
  assistant: { nom: { fr: 'Un assistant IA', en: 'An AI assistant' }, aide: { fr: 'Il répond avec vos documents, et cite sa source.', en: 'It answers from your documents, and cites its source.' }, prix: [1400, 2800], semaines: [2, 4], mois: [25, 90], visuel: false },
  automatisation: { nom: { fr: 'Une automatisation', en: 'An automation' }, aide: { fr: 'Une tâche répétée qui se fait sans vous.', en: 'A repeated task that gets done without you.' }, prix: [650, 1300], semaines: [1, 2], mois: [15, 45], visuel: false },
  identite: { nom: { fr: 'Une identité visuelle', en: 'A visual identity' }, aide: { fr: 'Logo, couleurs, lettres, mode d’emploi.', en: 'Logo, colours, lettering, guidelines.' }, prix: [900, 1900], semaines: [2, 4], visuel: true },
  experience: { nom: { fr: 'Une expérience sur mesure', en: 'A bespoke experience' }, aide: { fr: 'Quelque chose qu’on n’a encore vu nulle part.', en: 'Something nobody has seen yet.' }, prix: [5500, 9500], semaines: [5, 9], visuel: true },
} satisfies Record<string, Base>
export type TypeProjet = keyof typeof projets

/** Direction artistique : coefficient de temps de dessin, appliqué aux projets visuels. */
export const directions = {
  minimaliste: { nom: { fr: 'Minimaliste', en: 'Minimal' }, k: 1 },
  corporate: { nom: { fr: 'Institutionnel', en: 'Corporate' }, k: 1 },
  editorial: { nom: { fr: 'Éditorial', en: 'Editorial' }, k: 1.08 },
  organique: { nom: { fr: 'Organique', en: 'Organic' }, k: 1.1 },
  creatif: { nom: { fr: 'Créatif', en: 'Creative' }, k: 1.15 },
  luxe: { nom: { fr: 'Luxe', en: 'Luxury' }, k: 1.2 },
  futuriste: { nom: { fr: 'Futuriste', en: 'Futuristic' }, k: 1.25 },
  surmesure: { nom: { fr: 'Rien de tout ça', en: 'None of these' }, k: 1.3 },
  immersif: { nom: { fr: 'Immersif', en: 'Immersive' }, k: 1.45 },
} satisfies Record<string, { nom: L; k: number }>
export type Direction = keyof typeof directions

type Fonction = { nom: L; aide: L; prix: F; page?: F; semaines: F; mois?: F; /** 1 indispensable, 2 utile, 3 peut attendre */ rang: 1 | 2 | 3; /** déjà compris dans ces projets */ compris?: TypeProjet[]; /** n'a de sens qu'avec une interface */ visuel?: boolean }
export const fonctions = {
  seo: { nom: { fr: 'Référencement approfondi', en: 'In-depth SEO' }, aide: { fr: 'Pour qu’on vous trouve en cherchant ce que vous faites.', en: 'So people find you by searching for what you do.' }, prix: [320, 780], semaines: [.5, 1], rang: 1, visuel: true },
  reservation: { nom: { fr: 'Réservation en ligne', en: 'Online booking' }, aide: { fr: 'Vos clients choisissent un créneau, votre agenda suit.', en: 'Clients pick a slot, your calendar follows.' }, prix: [420, 900], semaines: [.5, 1], mois: [0, 25], rang: 1, visuel: true },
  paiement: { nom: { fr: 'Paiement en ligne', en: 'Online payment' }, aide: { fr: 'Être payé sur le site. La commission bancaire s’ajoute.', en: 'Get paid on the site. Card fees are on top.' }, prix: [480, 950], semaines: [.5, 1], rang: 1, compris: ['boutique'], visuel: true },
  cms: { nom: { fr: 'Modifier le site vous-même', en: 'Edit the site yourself' }, aide: { fr: 'Changer un texte ou une photo sans nous appeler.', en: 'Change a text or a photo without calling us.' }, prix: [380, 820], semaines: [.5, 1], rang: 2, visuel: true },
  multilingue: { nom: { fr: 'Plusieurs langues', en: 'Several languages' }, aide: { fr: 'Structure et mise en page de chaque langue, traduction non comprise.', en: 'Structure and layout for each language, translation not included.' }, prix: [260, 480], page: [35, 60], semaines: [.5, 1], rang: 2, visuel: true },
  maintenance: { nom: { fr: 'Maintenance', en: 'Maintenance' }, aide: { fr: 'Mises à jour, sauvegardes, petites retouches.', en: 'Updates, backups, small edits.' }, prix: [0, 0], semaines: [0, 0], mois: [49, 129], rang: 2 },
  automatisation: { nom: { fr: 'Automatisation', en: 'Automation' }, aide: { fr: 'Le site prévient, classe et range à votre place.', en: 'The site notifies, sorts and files for you.' }, prix: [550, 1100], semaines: [1, 2], mois: [15, 45], rang: 2, compris: ['automatisation'] },
  comptes: { nom: { fr: 'Comptes clients', en: 'Customer accounts' }, aide: { fr: 'Chacun se connecte et retrouve ses affaires.', en: 'People sign in and find their own things.' }, prix: [700, 1600], semaines: [1, 2], rang: 2, compris: ['application'], visuel: true },
  tableau: { nom: { fr: 'Tableau de bord', en: 'Dashboard' }, aide: { fr: 'Voir d’un coup d’œil ce qui se passe.', en: 'See what is going on at a glance.' }, prix: [900, 2300], semaines: [1, 3], rang: 2, compris: ['application'] },
  ia: { nom: { fr: 'Assistant IA', en: 'AI assistant' }, aide: { fr: 'Il répond aux visiteurs avec vos propres informations.', en: 'It answers visitors using your own information.' }, prix: [950, 2100], semaines: [1, 3], mois: [25, 90], rang: 3, compris: ['assistant'] },
  animations: { nom: { fr: 'Animations poussées', en: 'Advanced motion' }, aide: { fr: 'Des transitions et des gestes dessinés pour vous.', en: 'Transitions and gestures designed for you.' }, prix: [450, 1300], semaines: [.5, 1.5], rang: 3, compris: ['experience'], visuel: true },
  troisd: { nom: { fr: '3D en temps réel', en: 'Real-time 3D' }, aide: { fr: 'Un objet qu’on tourne, un lieu qu’on visite.', en: 'An object to turn, a place to walk through.' }, prix: [1900, 4800], semaines: [2, 4], rang: 3, compris: ['experience'], visuel: true },
} satisfies Record<string, Fonction>
export type IdFonction = keyof typeof fonctions

/** Rythme souhaité : `k` sur le prix, `t` sur la durée. */
export const delais = {
  souple: { nom: { fr: 'Rien ne presse', en: 'No rush' }, k: .95, t: 1.4 },
  normal: { nom: { fr: 'Dans les temps habituels', en: 'The usual pace' }, k: 1, t: 1 },
  rapide: { nom: { fr: 'C’est urgent', en: 'It is urgent' }, k: 1.2, t: .65 },
} satisfies Record<string, { nom: L; k: number; t: number }>
export type Delai = keyof typeof delais

export const reglages = {
  pagesMax: 30,
  /** au-delà de ce nombre, une page coûte moins cher : la mise en page existe déjà */
  pagesPleinTarif: 8, remisePage: .55,
  /** projets menés ensemble : le cadrage est partagé */
  ensemble: .9,
  /** hébergement et nom de domaine, par mois, dès qu'il y a quelque chose en ligne */
  hebergement: [8, 25] as F,
  /** part demandée à la commande, utilisée uniquement si le paiement en ligne est activé */
  acompte: .3,
}

/** Les quatre offres. Leur prix n'est pas écrit : il est calculé à partir de `exemple`, par le même moteur que le configurateur. */
export const offres = {
  essentiel: { nom: { fr: 'Essentiel', en: 'Essential' }, pour: { fr: 'Exister en ligne, proprement et vite.', en: 'Be online, neatly and quickly.' }, exemple: { projets: ['site'], pages: 3, direction: 'minimaliste', fonctions: [] } },
  signature: { nom: { fr: 'Signature', en: 'Signature' }, pour: { fr: 'Avoir un site qui ne ressemble qu’à vous.', en: 'Have a site that looks like nobody else’s.' }, exemple: { projets: ['site'], pages: 6, direction: 'luxe', fonctions: ['seo', 'cms', 'animations'] } },
  immersion: { nom: { fr: 'Immersion', en: 'Immersion' }, pour: { fr: 'Que les gens en parlent après l’avoir fermé.', en: 'Have people talk about it after closing it.' }, exemple: { projets: ['site'], pages: 6, direction: 'immersif', fonctions: ['seo', 'cms', 'animations', 'troisd'] } },
  surmesure: { nom: { fr: 'Sur mesure', en: 'Bespoke' }, pour: { fr: 'Plusieurs outils qui travaillent ensemble.', en: 'Several tools working together.' }, exemple: null },
} satisfies Record<string, { nom: L; pour: L; exemple: { projets: TypeProjet[]; pages: number; direction: Direction; fonctions: IdFonction[] } | null }>
export type IdOffre = keyof typeof offres
