// Crée un lien d'acompte signé, valable 30 jours : LIENS_SECRET=… NEXT_PUBLIC_SITE_URL=… node scripts/lien-acompte.ts RR-1234 450
import { creerLien } from '../lib/acompte.ts'
const [reference, euros] = process.argv.slice(2), centimes = Math.round(Number(euros) * 100), secret = process.env.LIENS_SECRET ?? ''
if (!reference || !(centimes >= 100) || !secret) { console.error('Usage : LIENS_SECRET=… node scripts/lien-acompte.ts <référence> <montant en euros>'); process.exit(1) }
console.log(`${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/acompte?${creerLien({ reference, centimes, expire: Date.now() + 30 * 864e5 }, secret)}`)
