import type { Experience, Param, Valeurs } from './types'

/** Les réglages tiennent dans l'adresse : on partage une expérience comme on partage un lien. */
export const defauts = (x: Experience): Valeurs => Object.fromEntries(x.params.flatMap(p => p.type === 'action' ? [] : [[p.cle, p.defaut]]))

/** Une valeur venue de l'adresse n'est jamais crue sur parole : elle est ramenée dans les bornes, ou refusée. */
export function valide(p: Param, brut: string): number | string | null {
  if (p.type === 'curseur') { const n = Number(brut); return brut.trim() === '' || !Number.isFinite(n) ? null : Math.min(p.max, Math.max(p.min, Number((Math.round((n - p.min) / p.pas) * p.pas + p.min).toFixed(6)))) }
  if (p.type === 'choix') return p.options.some(o => o.v === brut) ? brut : null
  if (p.type === 'couleur') return /^#[0-9a-f]{6}$/i.test(brut) ? brut.toLowerCase() : null
  if (p.type === 'texte') return [...brut.replace(/\p{C}/gu, '')].slice(0, p.max).join('')
  return null
}
export function relire(x: Experience, q: URLSearchParams): Valeurs {
  const v: Valeurs = {}
  for (const p of x.params) { const b = q.get(p.cle), r = b === null ? null : valide(p, b); if (r !== null) v[p.cle] = r }
  return v
}
/** Seuls les réglages changés sont écrits. */
export function ecrire(x: Experience, v: Valeurs, premiere: boolean) {
  const d = defauts(x), q = new URLSearchParams()
  for (const [k, val] of Object.entries(v)) if (k in d && val !== d[k]) q.set(k, String(val))
  if (!premiere || q.size) { const r = new URLSearchParams({ experience: x.slug }); q.forEach((a, k) => r.set(k, a)); return '?' + r }
  return ''
}
export function auHasard(x: Experience, r = Math.random): Valeurs {
  return Object.fromEntries(x.params.flatMap(p => p.type === 'curseur' ? [[p.cle, valide(p, String((p.hasard ?? [p.min, p.max]).reduce((a, b) => a + r() * (b - a))))!]] : p.type === 'choix' ? [[p.cle, p.options[Math.floor(r() * p.options.length)].v]] : p.type === 'texte' ? [[p.cle, p.idees[Math.floor(r() * p.idees.length)]]] : []))
}
