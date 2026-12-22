import type { L } from '@/lib/i18n'

/** Textes de l'atelier. Ceux de chaque expérience sont dans components/labo/<nom>/fiche.ts. */
export const labo = {
  titre: { fr: 'Vous n’avez rien commandé.\nOn l’a fait quand même.', en: 'You ordered nothing.\nWe made it anyway.' },
  description: { fr: 'R&R Labs : six expériences interactives faites pour le plaisir. Réglez-les, passez en plein écran, repartez avec une image.', en: 'R&R Labs: six interactive experiments made for the fun of it. Tune them, go full screen, leave with a picture.' },
  liste: { fr: 'Expériences', en: 'Experiments' },
  scene: { fr: 'Scène de l’expérience', en: 'Experiment stage' },
  reglages: { fr: 'Réglages', en: 'Settings' },
  hasard: { fr: 'Surprenez-moi', en: 'Surprise me' },
  initial: { fr: 'Remettre au départ', en: 'Reset' },
  plein: { fr: 'Plein écran', en: 'Full screen' }, sortir: { fr: 'Quitter le plein écran', en: 'Leave full screen' },
  image: { fr: 'Garder l’image', en: 'Keep the picture' }, calcul: { fr: 'Préparation…', en: 'Preparing…' },
  pasImage: { fr: 'L’image n’a pas pu être créée sur cet appareil.', en: 'The picture could not be created on this device.' },
  lien: { fr: 'Partager ces réglages', en: 'Share these settings' }, copie: { fr: 'Lien copié', en: 'Link copied' }, pasCopie: { fr: 'Copiez l’adresse de la page : elle contient vos réglages.', en: 'Copy the page address: it holds your settings.' },
  dessous: { fr: 'Ce qui se passe vraiment', en: 'What is really going on' },
  usage: { fr: 'À quoi ça pourrait servir', en: 'What it could be used for' },
  appel: { fr: 'Et si nous créions quelque chose comme ça pour vous ?', en: 'What if we made something like this for you?' },
  appelTexte: { fr: 'Une expérience comme celles-ci peut ouvrir un site, expliquer un métier ou faire vivre un stand. On vous dira si cela vaut le coup, et ce que cela coûte.', en: 'An experiment like these can open a website, explain a trade or bring a stand to life. We will tell you if it is worth it, and what it costs.' },
  parler: { fr: 'En parler', en: 'Let’s talk' },
} satisfies Record<string, L>
