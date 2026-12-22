'use server'
import { headers } from 'next/headers'
import { POST } from '@/app/api/contact/route'
import type { Retour } from '@/lib/contact'
import { SITE } from '@/lib/seo'
import { vide, type Valeurs } from './lettre'

export type Sans = { retour: Retour; v: Valeurs } | null
/** Envoi sans JavaScript : le même contrôle et la même remise que l'API, mais la réponse revient dans la page. */
export async function envoyerSans(_: Sans, f: FormData): Promise<Sans> {
  const h = await headers(), corps = new FormData()
  for (const [k, x] of f) if (!k.startsWith('$') && x !== '') corps.append(k, x)
  corps.set('rr_duree', String(Date.now() - Number(f.get('rr_ouvert') || Date.now())))
  const garder = ['origin', 'host', 'x-forwarded-host', 'x-forwarded-for', 'x-real-ip']
  const r = await POST(new Request(`${SITE}/api/contact`, { method: 'POST', body: corps, headers: garder.flatMap(n => { const x = h.get(n); return x ? [[n, x] as [string, string]] : [] }) }))
  return { retour: await r.json(), v: Object.fromEntries(Object.keys(vide).map(k => [k, String(f.get(k) ?? '')])) as Valeurs }
}
