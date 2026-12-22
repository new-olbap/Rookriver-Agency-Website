import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { verifier } from '../lib/contact.ts'
import { canaux, fichierSain, nomPropre, remettre, signer, type Message } from '../lib/envoi.ts'
import { laisserPasser, memeOrigine } from '../lib/limite.ts'

const bon = { sujet: 'projet', nom: ' Camille ', courriel: 'camille@exemple.fr', description: 'Un site pour mon atelier de céramique.' }
const message = (): Message => { const v = verifier(bon); assert.ok(v.ok); return { ...v.demande, reference: 'RR-TEST', recu: '2026-01-01', fichiers: [] } }
const vrai = globalThis.fetch, env = { ...process.env }
afterEach(() => { globalThis.fetch = vrai; for (const c of canaux) for (const b of c.besoin) delete process.env[b]; Object.assign(process.env, env) })
const reseau = (statut: (url: string) => number) => { const vus: { url: string; corps: string; h: Headers }[] = []; globalThis.fetch = (async (u: string | URL | Request, o?: RequestInit) => { vus.push({ url: String(u), corps: String(o?.body), h: new Headers(o?.headers) }); return new Response('{}', { status: statut(String(u)) }) }) as typeof fetch; return vus }

test('une demande correcte passe, nettoyée', () => { const v = verifier(bon); assert.ok(v.ok && v.demande.nom === 'Camille' && v.demande.reponse === 'courriel') })
test('chaque champ faux donne son code', () => {
  const v = verifier({ sujet: 'x', nom: '', courriel: 'camille@', description: 'court', date: '2001-01-01', reponse: 'telephone' })
  assert.ok(!v.ok && v.champs.telephone === 'telephone', 'le numéro manquant est signalé en même temps que le reste')
  assert.ok(!v.ok); assert.deepEqual([v.champs.sujet, v.champs.nom, v.champs.courriel, v.champs.description, v.champs.date], ['sujet', 'nom', 'courriel', 'description', 'passe'])
  const t = verifier({ ...bon, reponse: 'telephone', telephone: '06' }); assert.ok(!t.ok && t.champs.telephone === 'telephone')
})
test('qui demande un appel et donne son numéro n’a pas d’e-mail à donner', async () => {
  const appel = { ...bon, courriel: '', reponse: 'telephone', telephone: '06 11 22 33 44' }, v = verifier(appel); assert.ok(v.ok && v.demande.courriel === '')
  assert.ok(verifier({ ...appel, courriel: undefined }).ok, 'le formulaire sans JavaScript n’envoie pas le champ vide')
  for (const reponse of [undefined, 'courriel', 'visio']) { const x = verifier({ ...appel, reponse }); assert.ok(!x.ok && x.champs.courriel === 'courriel', String(reponse)) }
  const faux = verifier({ ...appel, courriel: 'camille@' }); assert.ok(!faux.ok && faux.champs.courriel === 'courriel')
  const deux = verifier({ reponse: 'courriel' }); assert.ok(!deux.ok && deux.champs.courriel && deux.champs.nom, 'signalé en même temps que le reste')
  Object.assign(process.env, { RESEND_API_KEY: 'k', CONTACT_DE: 'a@b.fr', CONTACT_A: 'c@d.fr' }); const vus = reseau(() => 200)
  assert.equal(await remettre({ ...v.demande, reference: 'RR-TEST', recu: '2026-01-01', fichiers: [] }), 'livre')
  const r = JSON.parse(vus[0].corps); assert.ok(!('reply_to' in r) && !r.text.includes('E-mail :') && r.text.includes('06 11 22 33 44'))
})
test('rien de configuré : jamais « livré »', async () => { const v = reseau(() => 200); assert.equal(await remettre(message()), 'non_configure'); assert.equal(v.length, 0) })
test('un agenda seul ne prouve pas la remise', async () => { reseau(() => 200); Object.assign(process.env, { GOOGLE_CLIENT_EMAIL: 'a', GOOGLE_PRIVATE_KEY: 'b', GOOGLE_CALENDAR_ID: 'c' }); assert.equal(await remettre(message()), 'non_configure') })
test('tous les canaux en panne : échec ; un seul qui accepte : livré', async () => {
  Object.assign(process.env, { RESEND_API_KEY: 'k', CONTACT_DE: 'site@exemple.fr', CONTACT_A: 'studio@exemple.fr', CRM_WEBHOOK_URL: 'https://crm.exemple.fr/h' })
  reseau(() => 500); assert.equal(await remettre(message()), 'echec')
  const vus = reseau(u => u.includes('crm') ? 500 : 200); assert.equal(await remettre(message()), 'livre')
  const r = vus.find(v => v.url.includes('resend'))!; assert.equal(JSON.parse(r.corps).reply_to, 'camille@exemple.fr'); assert.equal(r.h.get('idempotency-key'), 'RR-TEST')
})
test('des pièces jointes restées en route sont signalées', async () => {
  const joint = { ...message(), fichiers: [{ nom: 'plan.pdf', donnees: Buffer.from('%PDF-') }] }
  Object.assign(process.env, { CRM_WEBHOOK_URL: 'https://crm.exemple.fr/h' }); reseau(() => 200)
  assert.equal(await remettre(joint), 'livre_sans_fichiers', 'le CRM ne reçoit que les noms'); assert.equal(await remettre(message()), 'livre', 'rien à signaler sans fichier')
  Object.assign(process.env, { RESEND_API_KEY: 'k', CONTACT_DE: 'a@b.fr', CONTACT_A: 'c@d.fr' })
  assert.equal(await remettre(joint), 'livre'); reseau(u => u.includes('resend') ? 500 : 200); assert.equal(await remettre(joint), 'livre_sans_fichiers', 'le seul canal qui les porte est tombé')
})
test('le webhook n8n est signé sur le corps exact', async () => {
  Object.assign(process.env, { N8N_WEBHOOK_URL: 'https://n8n.exemple.fr/w', N8N_WEBHOOK_SECRET: 's3cret' }); const vus = reseau(() => 200)
  assert.equal(await remettre(message()), 'livre'); assert.equal(vus[0].h.get('x-rr-signature'), signer(vus[0].corps, 's3cret'))
})
test('un titre d’e-mail ne contient jamais de retour à la ligne', async () => {
  Object.assign(process.env, { RESEND_API_KEY: 'k', CONTACT_DE: 'a@b.fr', CONTACT_A: 'c@d.fr' }); const vus = reseau(() => 200)
  await remettre({ ...message(), nom: 'A\r\nBcc: x@y.z' }); assert.doesNotMatch(JSON.parse(vus[0].corps).subject, /[\r\n]/)
})
test('un fichier déguisé est refusé', () => {
  const f = (nom: string, d: string) => fichierSain({ nom, donnees: Buffer.from(d, 'latin1') })
  assert.ok(f('plan.pdf', '%PDF-1.7') && f('a.png', '\x89PNG\r\n') && f('note.txt', 'bonjour'))
  assert.ok(!f('plan.pdf', 'MZ...') && !f('a.exe', 'MZ') && !f('a.svg', '<svg>') && !f('x.txt', 'a\0b'))
  assert.equal(nomPropre('../../etc/mot<de>passe.pdf'), 'mot_de_passe.pdf')
})
test('limite de débit et origine', () => {
  for (let i = 0; i < 3; i++) assert.ok(laisserPasser('ip', 3, 1000, 100 + i)); assert.ok(!laisserPasser('ip', 3, 1000, 200)); assert.ok(laisserPasser('ip', 3, 1000, 1200))
  const r = (o: string) => new Request('https://rr.fr/api', { method: 'POST', headers: { host: 'rr.fr', ...(o && { origin: o }) } })
  assert.ok(memeOrigine(r('https://rr.fr')) && !memeOrigine(r('https://autre.fr')) && !memeOrigine(r('')))
})
