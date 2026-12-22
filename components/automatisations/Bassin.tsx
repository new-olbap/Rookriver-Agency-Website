import { mots as M, type Reglages } from '@/content/automatisations'
import type { Lang } from '@/lib/i18n'
import { euros } from '@/lib/prix'
import { heure, jour, type Categorie, type Resultat } from './traiter'
import s from './Canal.module.css'

const source = (r: Reglages['source'], l: Lang) => ({ site: { fr: 'le site', en: 'the website' }, courriel: { fr: 'un e-mail', en: 'email' }, reseaux: { fr: 'les réseaux sociaux', en: 'social media' } })[r][l]
const suivi = (r: Reglages['suivi'], l: Lang) => ({ vous: { fr: 'vous', en: 'you' }, accueil: { fr: 'l’accueil', en: 'the front desk' }, atelier: { fr: 'l’atelier', en: 'the workshop' } })[r][l]
const infos = ({ infos: i }: Resultat, l: Lang): [string, string | null][] => [
  [M.montant[l], i.montant == null ? null : euros(i.montant, l)], [M.date[l], i.date && jour(i.date, l)], [M.telephone[l], i.telephone], [M.email[l], i.email], [M.urgence[l], i.urgence ? `${M.oui[l]} (${l === 'fr' ? `«\u00a0${i.urgence}\u00a0»` : `“${i.urgence}”`})` : M.non[l]]]
const vus = (r: Resultat, l: Lang) => r.tri.vus.map(m => l === 'fr' ? `«\u00a0${m}\u00a0»` : `“${m}”`).join(', ')
const compris = (r: Resultat, l: Lang) => r.tri.vus.length ? `${l === 'fr' ? 'Mots reconnus\u00a0: ' : 'Words spotted: '}${vus(r, l)}.` : l === 'fr' ? 'Aucun mot reconnu\u00a0: la machine ne devine pas.' : 'No words recognised: the machine does not guess.'
const alerte = (r: Resultat, l: Lang) => (r.tableau.prevenu ? M.previenOui : M.previenNon)[l]

/** Ce qu'un bassin a fait de la demande, tel qu'on le lit sous l'eau. */
export function Bassin({ i, r, lang: l }: { i: number; r: Resultat; lang: Lang }) {
  const nom = r.fiche.nom || M.sansNom[l]
  if (i === 0) return <><strong className={s.gros}>{nom}</strong><p>{M.source[l]} {source(r.recu.source, l)}</p><p>{jour(r.recu.quand, l)}, {heure(r.recu.quand, l)}</p></>
  if (i === 1) return <dl>{infos(r, l).map(([k, v]) => <div key={k} data-absent={v ? undefined : ''}><dt>{k}</dt><dd>{v ?? M.absent[l]}</dd></div>)}</dl>
  if (i === 2) return <><strong className={s.gros}>{M.categories[r.tri.categorie][l]}</strong><p>{compris(r, l)}</p><p className={s.marque} data-fort={r.tri.prioritaire || undefined}>{(r.tri.prioritaire ? M.prioritaire : M.normal)[l]}</p></>
  if (i === 3) return <div className={s.fiche}><strong>{nom}</strong><dl>{[[M.telephone[l], r.infos.telephone], [M.email[l], r.infos.email], [M.suivi[l], suivi(r.fiche.suivi, l)]].map(([k, v]) => <div key={k} data-absent={v ? undefined : ''}><dt>{k}</dt><dd>{v ?? M.aCompleter[l]}</dd></div>)}</dl></div>
  if (i === 4) return <><p className={s.marque}>{M.brouillon[l]}</p><p className={s.courriel}>{r.courriel}</p></>
  if (i === 5) return r.creneaux.length ? <ul className={s.creneaux}>{r.creneaux.map(d => <li key={+d}><span>{jour(d, l, true)}</span> <strong>{heure(d, l)}</strong></li>)}</ul> : <><strong className={s.gros}>{l === 'fr' ? 'Aucun créneau proposé' : 'No time offered'}</strong><p>{l === 'fr' ? 'On ne cale pas un rendez-vous sans savoir pourquoi.' : 'You don’t book a meeting without knowing what for.'}</p></>
  if (i === 6) { const c = r.tableau.comptes, max = Math.max(...Object.values(c)); return <><ul className={s.barres}>{(Object.keys(c) as Categorie[]).map(k => <li key={k} data-plus={k === r.tri.categorie || undefined}><span>{M.categories[k][l]}</span><i style={{ width: `${c[k] / max * 100}%` }} /><b>{c[k]}</b></li>)}</ul><p>{M.exemples[l]}. {alerte(r, l)}</p></> }
  return <><strong className={s.enorme}>{r.temps}{'\u00a0'}min</strong><p>{M.gagne[l]}</p></>
}

/** La même chose en une phrase : ce qui entre, ce qui sort. */
export function raconter(i: number, r: Resultat, l: Lang, message: string): [string, string] {
  const fr = l === 'fr', trouves = infos(r, l).filter(([, v]) => v).map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', '), cat = M.categories[r.tri.categorie][l].toLowerCase()
  const recu = fr ? `Un message de ${r.fiche.nom || 'quelqu’un qui n’a pas signé'}, arrivé à ${heure(r.recu.quand, l)}.` : `A message from ${r.fiche.nom || 'someone who did not sign'}, received at ${heure(r.recu.quand, l)}.`
  const s: string[] = [
    recu, trouves[0].toUpperCase() + trouves.slice(1) + '.', `${M.categories[r.tri.categorie][l]}. ${compris(r, l)} ${(r.tri.prioritaire ? M.prioritaire : M.normal)[l]}.`,
    fr ? `Une fiche au nom de ${r.fiche.nom || '«\u00a0sans nom\u00a0»'}, confiée à ${suivi(r.fiche.suivi, l)}.` : `A file under ${r.fiche.nom || '“no name”'}, given to ${suivi(r.fiche.suivi, l)}.`,
    fr ? 'Une réponse prête, en attente de votre accord.' : 'A reply, ready and waiting for your approval.',
    r.creneaux.length ? r.creneaux.map(d => `${jour(d, l, true)} ${fr ? 'à' : 'at'} ${heure(d, l)}`).join(', ') + '.' : fr ? 'Aucun créneau\u00a0: quelqu’un doit d’abord lire le message.' : 'No time slot: someone needs to read the message first.',
    fr ? `La ligne «\u00a0${cat}\u00a0» passe à ${r.tableau.comptes[r.tri.categorie]}. ${alerte(r, l)}` : `“${M.categories[r.tri.categorie][l]}” goes up to ${r.tableau.comptes[r.tri.categorie]}. ${alerte(r, l)}`,
    fr ? `Environ ${r.temps} minutes gagnées sur cette demande.` : `About ${r.temps} minutes saved on this enquiry.`]
  const court = message.trim().replace(/\s+/g, ' ')
  const e = fr ? [`«\u00a0${court.slice(0, 90)}${court.length > 90 ? '…' : ''}\u00a0»`, 'Le texte du message, mot pour mot.', 'Le message et ce qu’on y a trouvé.', 'Le nom et les coordonnées trouvées.', `Le sujet (${cat}) et les informations de la fiche.`, r.infos.date ? `La date demandée, ${jour(r.infos.date, l)}, et votre agenda.` : 'Votre agenda. Aucune date n’a été demandée.', 'Le sujet et la priorité.', 'La liste de ce qui vient d’être fait.']
    : [`“${court.slice(0, 90)}${court.length > 90 ? '…' : ''}”`, 'The text of the message, word for word.', 'The message and what was found in it.', 'The name and contact details found.', `The subject (${cat}) and the details on file.`, r.infos.date ? `The date requested, ${jour(r.infos.date, l)}, and your calendar.` : 'Your calendar. No date was requested.', 'The subject and the priority.', 'The list of everything just done.']
  return [e[i], s[i]]
}

/** Les données brutes, pour les curieux. */
export function donnees(i: number, r: Resultat): [string, string][] {
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  const o: object = [{ nom: r.recu.nom || null, source: r.recu.source, recu_le: iso(r.recu.quand) }, { ...r.infos, date: r.infos.date && iso(r.infos.date).slice(0, 10) }, { categorie: r.tri.categorie, mots: r.tri.vus, prioritaire: r.tri.prioritaire }, { nom: r.fiche.nom || null, telephone: r.infos.telephone, email: r.infos.email, suivi: r.fiche.suivi }, { statut: 'brouillon', longueur: r.courriel.length, envoye: false }, { creneaux: r.creneaux.map(iso) }, r.tableau.comptes, { minutes_gagnees: r.temps }][i]
  return Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)])
}
