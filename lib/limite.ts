/** Limite de débit par clé, en mémoire vive. `true` : on laisse passer. Une adresse est oubliée dès que sa fenêtre est passée. */
// shortcut: compteur propre à chaque instance du serveur, à remplacer par un stockage partagé (Redis, KV) si le site tourne sur plusieurs instances
const vus = new Map<string, { appels: number[]; oubli: NodeJS.Timeout }>()
export function laisserPasser(cle: string, max: number, fenetre: number, t = Date.now()) {
  const v = vus.get(cle), appels = (v?.appels ?? []).filter(x => t - x < fenetre)
  if (appels.length >= max) return false
  clearTimeout(v?.oubli); appels.push(t)
  // la page Confidentialité promet cet oubli : il a lieu même si personne n'écrit ensuite
  vus.set(cle, { appels, oubli: setTimeout(() => vus.delete(cle), fenetre).unref() })
  return true
}
/** Dans x-forwarded-for, seule la dernière adresse est écrite par notre serveur ; le visiteur peut inventer les précédentes. */
export const adresse = (r: Request) => r.headers.get('x-real-ip') ?? r.headers.get('x-forwarded-for')?.split(',').pop()!.trim() ?? 'inconnue'
/** Lit le corps, ou rend `null` au-delà de `max` octets : la taille annoncée peut manquer ou mentir. */
export async function lire(r: Request, max: number) {
  const morceaux: Uint8Array[] = []; let n = 0
  for await (const m of (r.body as AsyncIterable<Uint8Array> | null) ?? []) { if ((n += m.length) > max) return null; morceaux.push(m) }
  return Buffer.concat(morceaux)
}
/** Un formulaire ne s'envoie que depuis notre propre site. */
export const memeOrigine = (r: Request) => { const o = r.headers.get('origin'); try { return !!o && new URL(o).host === (r.headers.get('x-forwarded-host') ?? r.headers.get('host')) } catch { return false } }
