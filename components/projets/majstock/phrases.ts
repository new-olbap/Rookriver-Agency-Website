import type { Lang } from '@/lib/i18n'
import type { Alerte, Changement, Nature, Raison, Sort } from './moteur.ts'

// Les phrases françaises sont celles de l'outil réel, au mot près. L'outil parle français : l'anglais est traduit pour cette page.
export const natures: Record<Lang, Record<Nature, string>> = { fr: { rupture: 'Rupture', retour: 'Retour en stock', '': '' }, en: { rupture: 'Sold out', retour: 'Back in stock', '': '' } }
export const alertes: Record<Lang, Record<Alerte, string>> = { fr: { baisse: 'Forte baisse', hausse: 'Forte hausse', '': '' }, en: { baisse: 'Sharp drop', hausse: 'Sharp rise', '': '' } }
export const raison = (r: Raison, lang: Lang) => lang === 'fr'
  ? r.genre === 'vide' ? 'Référence vide dans le fichier fournisseur' : r.genre === 'double' ? `Référence en double dans le fichier fournisseur (lignes ${r.lignes.join(', ')})` : `Quantité invalide « ${r.texte} » (nombre entier positif attendu)`
  : r.genre === 'vide' ? 'Empty reference in the supplier’s file' : r.genre === 'double' ? `Duplicate reference in the supplier’s file (rows ${r.lignes.join(', ')})` : `Invalid quantity “${r.texte}” (positive whole number expected)`
export const detail = (c: Changement, lang: Lang) => {
  const n = [natures[lang][c.nature], alertes[lang][c.alerte]].filter(Boolean)
  return `${c.actuel} → ${c.nouveau}` + (n.length ? ` (${n.join(', ')})` : '')
}
export const refuse = { fr: 'Refusé par le commerçant', en: 'Declined by the shop owner' }
export function phrase(s: Sort, lang: Lang, refusee = false): string {
  if (refusee) return refuse[lang]
  if (s.route === 'boutique') return detail(s.c, lang)
  if (s.route === 'cote') return raison(s.raison, lang)
  if (s.route === 'inconnu') return lang === 'fr' ? 'Référence inconnue de la boutique (ignorée)' : 'Reference unknown to the shop (ignored)'
  return lang === 'fr' ? 'Inchangé' : 'Unchanged'
}
