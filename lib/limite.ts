/** Limite de débit par clé, en mémoire. `true` : on laisse passer. */
// shortcut: compteur propre à chaque instance du serveur, à remplacer par un stockage partagé (Redis, KV) si le site tourne sur plusieurs instances
const vus = new Map<string, number[]>()
export function laisserPasser(cle: string, max: number, fenetre: number, t = Date.now()) {
  const liste = (vus.get(cle) ?? []).filter(x => t - x < fenetre)
  if (liste.length >= max) { vus.set(cle, liste); return false }
  liste.push(t); vus.set(cle, liste)
  if (vus.size > 5000) for (const [k, l] of vus) if (t - l[l.length - 1] > fenetre) vus.delete(k)
  return true
}
export const adresse = (r: Request) => r.headers.get('x-real-ip') ?? r.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'inconnue'
/** Un formulaire ne s'envoie que depuis notre propre site. */
export const memeOrigine = (r: Request) => { const o = r.headers.get('origin'); try { return !!o && new URL(o).host === (r.headers.get('x-forwarded-host') ?? r.headers.get('host')) } catch { return false } }
