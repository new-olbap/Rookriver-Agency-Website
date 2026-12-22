'use client'
import { create } from 'zustand'
import { metiers, type IdMetier } from '@/content/professionnels'
import { chiffrer, choixVide, versAdresse, type Choix } from '@/lib/prix'

/** Le métier choisi, partagé par toute la page et retenu dans l’adresse. */
export const useMetier = create<{ metier: IdMetier; choisir: (m: IdMetier) => void }>(set => ({
  metier: 'restaurant',
  choisir: metier => { set({ metier }); const u = new URL(location.href); u.searchParams.set('metier', metier); history.replaceState(history.state, '', u) },
}))
export const choixDe = (m: IdMetier): Choix => ({ ...choixVide, ...metiers[m].prix, projets: [m === 'ecommerce' ? 'boutique' : 'site'] })
export const devisDe = (m: IdMetier) => chiffrer(choixDe(m))
export const adresseDe = (m: IdMetier) => '?' + versAdresse(choixDe(m))
