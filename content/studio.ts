import type { L } from '@/lib/i18n'
import { statique } from '../lib/statique.ts'

/**
 * Identité et équipe du studio. À compléter par vos soins.
 * Règle : un champ vide n'est jamais affiché comme s'il était rempli. Les pages légales listent ce qui manque.
 */
export const studio = {
  nom: 'Rook & River',
  annee: 2026,
  courriel: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  telephone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? '',
  legal: {
    raisonSociale: '',
    formeJuridique: '',
    capital: '',
    siret: '',
    rcs: '',
    tva: '',
    adresse: '',
    directeurPublication: '',
    hebergeurNom: '',
    hebergeurAdresse: '',
    hebergeurTelephone: '',
    mediateur: '',
  },
  /** Réseaux : n'ajoutez que des comptes qui existent. */
  reseaux: [] as { nom: string; url: string }[],
}

/** Sans serveur et sans adresse publique, personne ne peut nous écrire depuis le site : aucune page ne doit promettre une réponse. */
export const muet = statique && !studio.courriel

/** Lien d'appel : le numéro s'y écrit sans espaces. */
export const appel = `tel:${studio.telephone.replace(/\s/g, '')}`

/** L'équipe n'apparaît sur la page Studio que lorsque ce tableau contient au moins une vraie personne. */
export type Membre = { nom: string; role: L; bio: L; photo?: string }
export const equipe: Membre[] = []
