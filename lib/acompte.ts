import { createHmac, timingSafeEqual } from 'node:crypto'

/** Lien d'acompte : le montant est signé par le studio, le navigateur ne peut pas le changer. Voir scripts/lien-acompte.ts. */
export type Acompte = { reference: string; centimes: number; expire: number }
const signature = (d: string, secret: string) => createHmac('sha256', secret).update(d).digest('base64url')
export function creerLien(a: Acompte, secret: string) { const d = Buffer.from(JSON.stringify(a)).toString('base64url'); return `d=${d}&s=${signature(d, secret)}` }
export function lireLien(d: string, s: string, secret: string, t = Date.now()): Acompte | null {
  const a = Buffer.from(signature(d, secret)), b = Buffer.from(s)
  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) return null
  try { const x = JSON.parse(Buffer.from(d, 'base64url').toString()) as Acompte; return Number.isInteger(x.centimes) && x.centimes >= 100 && x.expire > t ? x : null } catch { return null }
}
