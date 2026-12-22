import { lireLien } from '@/lib/acompte'
import { SITE } from '@/lib/seo'

/** Un client arrive ici en suivant un lien : on lui répond par une page, jamais par un code. */
const versContact = () => Response.redirect(`${SITE}/contact?acompte=indisponible`, 303)
/** Paiement d'un acompte par Stripe Checkout. DÉSACTIVÉ tant que PAIEMENTS_ACTIFS ne vaut pas « oui » et que les clés manquent. */
export async function GET(req: Request) {
  const { STRIPE_SECRET_KEY: cle, LIENS_SECRET: secret, PAIEMENTS_ACTIFS } = process.env
  if (PAIEMENTS_ACTIFS !== 'oui' || !cle || !secret) return versContact()
  const u = new URL(req.url).searchParams, a = lireLien(u.get('d') ?? '', u.get('s') ?? '', secret)
  if (!a) return versContact()
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST', signal: AbortSignal.timeout(9000),
    headers: { authorization: `Bearer ${cle}`, 'content-type': 'application/x-www-form-urlencoded', 'idempotency-key': `acompte-${a.reference}-${a.centimes}-${Math.floor(Date.now() / 36e5)}` },
    body: new URLSearchParams({ mode: 'payment', client_reference_id: a.reference, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': String(a.centimes), 'line_items[0][price_data][product_data][name]': `Acompte, devis ${a.reference}`, success_url: `${SITE}/contact?acompte=recu`, cancel_url: `${SITE}/contact?acompte=annule` }),
  }).catch(() => null)
  const url = r?.ok ? (await r.json() as { url?: string }).url : null
  return url ? Response.redirect(url, 303) : versContact()
}
