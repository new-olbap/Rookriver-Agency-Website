import { z } from 'zod'
import type { L, Lang } from './i18n'

// la politique de sécurité du site interdit le code fabriqué à la volée, que zod essaie sans cela
z.config({ jitless: true })

export const sujets = {
  question: { fr: 'Juste laisser un message', en: 'Just leave a message' },
  projet: { fr: 'J’ai un projet', en: 'I have a project' },
  devis: { fr: 'Je veux un devis', en: 'I want a quote' },
  partenariat: { fr: 'Travaillons ensemble', en: 'Let’s partner up' },
  support: { fr: 'Je suis déjà client', en: 'I’m already a client' },
} satisfies Record<string, L>
export type Sujet = keyof typeof sujets
export const reponses = {
  courriel: { fr: 'Par e-mail', en: 'By email' },
  telephone: { fr: 'Par téléphone', en: 'By phone' },
  visio: { fr: 'En visio', en: 'On a video call' },
} satisfies Record<string, L>
export type Reponse = keyof typeof reponses

/** Pièces jointes : 4 Mo au total, la limite courante des hébergeurs sans serveur. */
export const FICHIERS = { nombre: 3, octets: 4 * 1024 * 1024, types: ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'docx', 'txt'] }

const demain = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10)
const sansNumero = (t: unknown) => String(t ?? '').replace(/\D/g, '').length < 8
/** Un champ d'une ligne n'en contient qu'une : sinon un nom pourrait écrire de fausses lignes dans l'e-mail reçu. */
const uneLigne = (code?: string) => z.string(code).overwrite(s => s.replace(/[\p{Cc}\u2028\u2029]+/gu, ' '))
/** Les messages d'erreur sont des codes, traduits par `erreurs`. */
export const schema = z.object({
  sujet: z.enum(Object.keys(sujets) as [Sujet, ...Sujet[]], 'sujet'),
  nom: uneLigne('nom').trim().min(2, 'nom').max(120, 'long'),
  /** facultatif pour qui demande à être appelé : voir la dernière règle */
  courriel: z.string('courriel').trim().max(200, 'long').refine(x => !x || z.email().safeParse(x).success, 'courriel').default(''),
  entreprise: uneLigne().trim().max(160, 'long').default(''),
  description: z.string('description').trim().min(15, 'description').max(6000, 'long'),
  budget: uneLigne().trim().max(80, 'long').default(''),
  date: z.union([z.literal(''), z.iso.date('date')]).default('').refine(d => !d || d >= demain(), 'passe'),
  reponse: z.enum(Object.keys(reponses) as [Reponse, ...Reponse[]], 'reponse').default('courriel'),
  telephone: uneLigne().trim().max(40, 'long').default(''),
  /** récapitulatif du configurateur, joint tel quel */
  estimation: z.string().max(8000, 'long').default(''),
  langue: z.enum(['fr', 'en']).default('fr'),
}).refine(d => d.reponse !== 'telephone' || !sansNumero(d.telephone), { path: ['telephone'], message: 'telephone' })
  .refine(d => d.reponse === 'telephone' || d.courriel, { path: ['courriel'], message: 'courriel' })
export type Demande = z.infer<typeof schema>
export type Champ = keyof Demande

const erreurs: Record<string, L> = {
  sujet: { fr: 'Dites-nous de quoi il s’agit.', en: 'Tell us what this is about.' },
  nom: { fr: 'Il nous manque votre nom.', en: 'We need your name.' },
  courriel: { fr: 'Cette adresse ne semble pas complète. Exemple : camille@exemple.fr', en: 'This address looks incomplete. Example: camille@example.com' },
  description: { fr: 'Une phrase de plus nous aiderait (15 caractères au moins).', en: 'One more sentence would help (at least 15 characters).' },
  date: { fr: 'Cette date n’est pas lisible.', en: 'We cannot read this date.' },
  passe: { fr: 'Cette date est déjà passée.', en: 'This date has already passed.' },
  telephone: { fr: 'Pour vous rappeler, il nous faut un numéro.', en: 'We need a number to call you back.' },
  long: { fr: 'C’est un peu long pour ce champ.', en: 'That is a bit long for this field.' },
  fichiers: { fr: 'Trois fichiers au plus, 4 Mo en tout : PDF, image, DOCX ou TXT.', en: 'Up to three files, 4 MB in total: PDF, image, DOCX or TXT.' },
}
export const erreur = (code: string, lang: Lang) => (erreurs[code] ?? { fr: 'Ce champ est à revoir.', en: 'Please check this field.' })[lang]

/** Première erreur de chaque champ, sous forme de code. */
export function verifier(brut: unknown): { ok: true; demande: Demande } | { ok: false; champs: Partial<Record<Champ, string>> } {
  const r = schema.safeParse(brut)
  if (r.success) return { ok: true, demande: r.data }
  const champs: Partial<Record<Champ, string>> = {}
  for (const i of r.error.issues) champs[i.path[0] as Champ] ??= i.message
  // zod ne regarde les liens entre champs que si tout le reste est juste ; on les dit dès le premier envoi
  const b = Object(brut)
  if (b.reponse === 'telephone' && sansNumero(b.telephone)) champs.telephone ??= 'telephone'
  if (b.reponse !== 'telephone' && !String(b.courriel ?? '').trim()) champs.courriel ??= 'courriel'
  return { ok: false, champs }
}

/** Réponse de /api/contact. `non_configure` et `echec` : rien n'est parti, l'interface doit le dire. `coupe` : un service n'a pas répondu à temps, on ne sait pas s'il a reçu le message. */
export type Retour = { etat: 'livre'; reference: string; sansFichiers?: true } | { etat: 'invalide'; champs: Partial<Record<Champ | 'fichiers', string>> } | { etat: 'non_configure' | 'echec' | 'coupe' | 'trop' | 'refuse' }
