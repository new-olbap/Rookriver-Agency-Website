import { createHmac, createSign } from 'node:crypto'
import { FICHIERS, reponses, sujets, type Demande } from './contact.ts'

/** Côté serveur uniquement. Chaque intégration s'active par ses variables d'environnement (voir .env.example). */
export type Fichier = { nom: string; type: string; donnees: Buffer }
export type Message = Demande & { reference: string; recu: string; fichiers: Fichier[] }

/** Vérifie le contenu réel du fichier, pas seulement son extension. */
export function fichierSain(f: Fichier) {
  const ext = f.nom.split('.').pop()?.toLowerCase() ?? '', d = f.donnees, debut = (s: string, o = 0) => d.subarray(o, o + s.length).toString('latin1') === s
  if (!FICHIERS.types.includes(ext)) return false
  if (ext === 'pdf') return debut('%PDF-')
  if (ext === 'png') return debut('\x89PNG')
  if (ext === 'jpg' || ext === 'jpeg') return debut('\xff\xd8\xff')
  if (ext === 'webp') return debut('RIFF') && debut('WEBP', 8)
  if (ext === 'docx') return debut('PK\x03\x04')
  return !d.includes(0)
}
/** Nom de fichier sans chemin ni caractère de contrôle. */
export const nomPropre = (n: string) => n.replace(/^.*[\\/]/, '').replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(-100) || 'fichier'

const ligne = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 200)
const titre = (m: Message) => ligne(`[${m.reference}] ${sujets[m.sujet].fr} : ${m.nom}${m.entreprise ? `, ${m.entreprise}` : ''}`)
const texte = (m: Message) => [
  `${sujets[m.sujet].fr} (référence ${m.reference})`, '',
  `Nom : ${m.nom}`, `E-mail : ${m.courriel}`, !!m.entreprise && `Entreprise : ${m.entreprise}`, !!m.telephone && `Téléphone : ${m.telephone}`,
  `Préfère être recontacté : ${reponses[m.reponse].fr}`, !!m.budget && `Budget : ${m.budget}`, !!m.date && `Date souhaitée : ${m.date}`, `Langue : ${m.langue}`,
  '', m.description, !!m.estimation && `\n--- Estimation du configurateur ---\n${m.estimation}`, m.fichiers.length > 0 && `\nPièces jointes : ${m.fichiers.map(f => f.nom).join(', ')}`,
].filter(x => typeof x === 'string').join('\n').replace(/\n{3,}/g, '\n\n')
const donnees = (m: Message) => ({ ...m, fichiers: m.fichiers.map(f => ({ nom: f.nom, type: f.type, base64: f.donnees.toString('base64') })) })

const E = (n: string) => process.env[n]?.trim() ?? ''
async function poster(url: string, corps: unknown, entetes: Record<string, string> = {}) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': typeof corps === 'string' ? 'application/x-www-form-urlencoded' : 'application/json', ...entetes }, body: typeof corps === 'string' ? corps : JSON.stringify(corps), signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error(`${new URL(url).host} a répondu ${r.status}`)
  return r
}
export const signer = (corps: string, secret: string) => 'sha256=' + createHmac('sha256', secret).update(corps).digest('hex')

/** `remet` : ce canal suffit à prouver que quelqu'un recevra le message. L'agenda seul ne suffit pas. `joint` : il transporte aussi les pièces jointes, pas seulement leurs noms. */
type Canal = { nom: string; besoin: string[]; remet: boolean; joint?: true; envoyer: (m: Message) => Promise<unknown> }
export const canaux: Canal[] = [
  {
    nom: 'Resend', besoin: ['RESEND_API_KEY', 'CONTACT_DE', 'CONTACT_A'], remet: true, joint: true,
    envoyer: m => poster('https://api.resend.com/emails', { from: E('CONTACT_DE'), to: E('CONTACT_A').split(',').map(s => s.trim()), reply_to: m.courriel, subject: titre(m), text: texte(m), attachments: m.fichiers.map(f => ({ filename: f.nom, content: f.donnees.toString('base64') })) }, { authorization: `Bearer ${E('RESEND_API_KEY')}`, 'idempotency-key': m.reference }),
  },
  {
    nom: 'n8n', besoin: ['N8N_WEBHOOK_URL', 'N8N_WEBHOOK_SECRET'], remet: true, joint: true,
    envoyer: m => { const d = donnees(m); return poster(E('N8N_WEBHOOK_URL'), d, { 'x-rr-signature': signer(JSON.stringify(d), E('N8N_WEBHOOK_SECRET')) }) },
  },
  {
    nom: 'Zoho Mail', besoin: ['ZOHO_CLIENT_ID', 'ZOHO_CLIENT_SECRET', 'ZOHO_REFRESH_TOKEN', 'ZOHO_ACCOUNT_ID', 'CONTACT_DE', 'CONTACT_A'], remet: true,
    envoyer: async m => {
      const zone = E('ZOHO_ZONE') || 'eu', r = await poster(`https://accounts.zoho.${zone}/oauth/v2/token`, new URLSearchParams({ refresh_token: E('ZOHO_REFRESH_TOKEN'), client_id: E('ZOHO_CLIENT_ID'), client_secret: E('ZOHO_CLIENT_SECRET'), grant_type: 'refresh_token' }).toString())
      const { access_token } = await r.json() as { access_token?: string }; if (!access_token) throw new Error('Zoho a refusé le jeton')
      return poster(`https://mail.zoho.${zone}/api/accounts/${E('ZOHO_ACCOUNT_ID')}/messages`, { fromAddress: E('CONTACT_DE'), toAddress: E('CONTACT_A'), subject: titre(m), content: texte(m) + (m.fichiers.length ? '\n(Les pièces jointes ne passent pas par ce canal : demandez-les en réponse.)' : ''), mailFormat: 'plaintext' }, { authorization: `Zoho-oauthtoken ${access_token}` })
    },
  },
  {
    nom: 'Notion', besoin: ['NOTION_TOKEN', 'NOTION_DATABASE_ID'], remet: true,
    // une page Notion accepte 2 000 caractères par bloc de texte
    envoyer: m => poster('https://api.notion.com/v1/pages', { parent: { database_id: E('NOTION_DATABASE_ID') }, properties: { [E('NOTION_TITRE') || 'Name']: { title: [{ text: { content: titre(m) } }] } }, children: (texte(m).match(/[\s\S]{1,1900}/g) ?? []).map(t => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: t } }] } })) }, { authorization: `Bearer ${E('NOTION_TOKEN')}`, 'notion-version': '2022-06-28' }),
  },
  { nom: 'CRM', besoin: ['CRM_WEBHOOK_URL'], remet: true, envoyer: m => poster(E('CRM_WEBHOOK_URL'), { ...m, fichiers: m.fichiers.map(f => f.nom) }, E('CRM_WEBHOOK_TOKEN') ? { authorization: `Bearer ${E('CRM_WEBHOOK_TOKEN')}` } : {}) },
  { nom: 'Base de données', besoin: ['BDD_REST_URL', 'BDD_REST_CLE'], remet: true, envoyer: m => poster(E('BDD_REST_URL'), { ...m, fichiers: m.fichiers.map(f => f.nom) }, { apikey: E('BDD_REST_CLE'), authorization: `Bearer ${E('BDD_REST_CLE')}`, prefer: 'return=minimal' }) },
  {
    nom: 'Google Agenda', besoin: ['GOOGLE_CLIENT_EMAIL', 'GOOGLE_PRIVATE_KEY', 'GOOGLE_CALENDAR_ID'], remet: false,
    envoyer: async m => {
      if (!m.date) return
      const b = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000)
      const corps = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: E('GOOGLE_CLIENT_EMAIL'), scope: 'https://www.googleapis.com/auth/calendar.events', aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 600 })}`
      const jeton = `${corps}.${createSign('RSA-SHA256').update(corps).sign(E('GOOGLE_PRIVATE_KEY').replace(/\\n/g, '\n'), 'base64url')}`
      const r = await poster('https://oauth2.googleapis.com/token', new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jeton }).toString()), { access_token } = await r.json() as { access_token: string }
      const fin = new Date(Date.parse(m.date) + 864e5).toISOString().slice(0, 10)
      return poster(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(E('GOOGLE_CALENDAR_ID'))}/events`, { summary: `À confirmer : ${titre(m)}`, description: texte(m), start: { date: m.date }, end: { date: fin } }, { authorization: `Bearer ${access_token}` })
    },
  },
]

/** Essaie tous les canaux configurés. « livre » seulement si l'un d'eux a accepté le message, « livre_sans_fichiers » si ses pièces jointes n'ont pas suivi. */
export async function remettre(m: Message): Promise<'livre' | 'livre_sans_fichiers' | 'non_configure' | 'echec'> {
  const actifs = canaux.filter(c => c.besoin.every(E))
  if (!actifs.some(c => c.remet)) return 'non_configure'
  const r = await Promise.allSettled(actifs.map(c => c.envoyer(m)))
  // le journal ne contient ni nom ni contenu, seulement la référence
  r.forEach((x, i) => { if (x.status === 'rejected') console.error(`[contact ${m.reference}] ${actifs[i].nom} :`, x.reason instanceof Error ? x.reason.message : 'échec') })
  const recus = actifs.filter((c, i) => c.remet && r[i].status === 'fulfilled')
  return !recus.length ? 'echec' : m.fichiers.length && !recus.some(c => c.joint) ? 'livre_sans_fichiers' : 'livre'
}
