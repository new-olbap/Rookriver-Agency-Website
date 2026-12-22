/** Limite de débit par clé, en mémoire vive. `true` : on laisse passer. Une adresse est oubliée dès que sa fenêtre est passée. */
// shortcut: compteur propre à chaque instance du serveur, à remplacer par un stockage partagé (Redis, KV) si le site tourne sur plusieurs instances
const vus = new Map<string, { appels: number[]; fin: number }>()
export function laisserPasser(cle: string, max: number, fenetre: number, t = Date.now()) {
  for (const [k, v] of vus) if (v.fin <= t) vus.delete(k)
  const appels = (vus.get(cle)?.appels ?? []).filter(x => t - x < fenetre)
  if (appels.length >= max) return false
  appels.push(t); vus.set(cle, { appels, fin: t + fenetre })
  return true
}
export const adresse = (r: Request) => r.headers.get('x-real-ip') ?? r.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'inconnue'
/** Un formulaire ne s'envoie que depuis notre propre site. */
export const memeOrigine = (r: Request) => { const o = r.headers.get('origin'); try { return !!o && new URL(o).host === (r.headers.get('x-forwarded-host') ?? r.headers.get('host')) } catch { return false } }
