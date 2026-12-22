import { randomBytes } from 'node:crypto'
import { FICHIERS, verifier, type Retour } from '@/lib/contact'
import { fichierSain, nomPropre, remettre, type Fichier } from '@/lib/envoi'
import { adresse, laisserPasser, lire, memeOrigine } from '@/lib/limite'

export const maxDuration = 30
const rendre = (r: Retour, status: number, h?: HeadersInit) => Response.json(r, { status, headers: { 'cache-control': 'no-store', ...h } })

export async function POST(req: Request) {
  if (!memeOrigine(req)) return rendre({ etat: 'refuse' }, 403)
  if (!laisserPasser(`contact:${adresse(req)}`, 5, 10 * 60e3)) return rendre({ etat: 'trop' }, 429, { 'retry-after': '600' })
  let f: FormData
  try {
    const corps = await lire(req, FICHIERS.octets + 100e3)
    if (!corps) return rendre({ etat: 'invalide', champs: { fichiers: 'fichiers' } }, 413)
    f = await new Response(corps, { headers: { 'content-type': req.headers.get('content-type') ?? '' } }).formData()
  } catch { return rendre({ etat: 'refuse' }, 400) }
  // pièges à robots : un champ invisible rempli, ou un formulaire envoyé en moins de trois secondes
  if (f.get('rr_site') || !(Number(f.get('rr_duree')) >= 3000)) return rendre({ etat: 'refuse' }, 422)

  const brut = Object.fromEntries([...f].filter(([, v]) => typeof v === 'string')), v = verifier(brut)
  const recus = f.getAll('fichiers').filter((x): x is File => typeof x !== 'string' && x.size > 0)
  const fichiers: Fichier[] = []
  let sains = recus.length <= FICHIERS.nombre && recus.reduce((n, x) => n + x.size, 0) <= FICHIERS.octets
  if (sains) for (const x of recus) { const y = { nom: nomPropre(x.name), donnees: Buffer.from(await x.arrayBuffer()) }; sains &&= fichierSain(y); fichiers.push(y) }
  if (!v.ok || !sains) return rendre({ etat: 'invalide', champs: { ...(!v.ok && v.champs), ...(!sains && { fichiers: 'fichiers' }) } }, 422)

  const reference = 'RR-' + randomBytes(4).toString('hex').toUpperCase()
  const etat = await remettre({ ...v.demande, reference, recu: new Date().toISOString(), fichiers })
  if (etat === 'livre_sans_fichiers') return rendre({ etat: 'livre', reference, sansFichiers: true }, 200)
  return etat === 'livre' ? rendre({ etat, reference }, 200) : rendre({ etat }, etat === 'non_configure' ? 503 : etat === 'coupe' ? 504 : 502)
}
