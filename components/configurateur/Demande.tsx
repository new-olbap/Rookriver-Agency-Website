'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bouton } from '@/components/Bouton'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { R } from '@/content/configurateur'
import { appel, studio } from '@/content/studio'
import { erreur, verifier, type Champ, type Retour } from '@/lib/contact'
import type { Lang } from '@/lib/i18n'
import { euros, versAdresse } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { statique } from '@/lib/statique'
import type { Tour } from './calcul'
import s from './Resultat.module.css'

type Suivi = 'repos' | 'envoi' | 'coupe' | Exclude<Retour['etat'], 'invalide'>
/** Ce qui est déjà tapé survit à un détour par une autre étape. */
const tape = { courriel: '', description: '' }
if (typeof window !== 'undefined') addEventListener('rr-effacer', () => { tape.courriel = tape.description = '' })
/** La demande de devis. Seule la réponse « livre » du serveur permet d'écrire que c'est parti. */
export function Demande({ lang, tour, nommer, pdf, copier, estimation, dit, resume }: { lang: Lang; tour: Tour; nommer: (n: string) => void; pdf: () => void; copier: (x: string) => void; estimation: () => string; dit: string; resume: string }) {
  const [suivi, setSuivi] = useState<Suivi>('repos'), [champs, setChamps] = useState<Partial<Record<Champ | 'fichiers', string>>>({}), [reference, setReference] = useState('')
  const ouvert = useRef(0), fin = useRef<HTMLDivElement>(null)
  useEffect(() => { ouvert.current = performance.now() }, [])
  useEffect(() => { if (suivi !== 'repos' && suivi !== 'envoi') fin.current?.focus() }, [suivi])

  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (suivi === 'envoi') return
    const el = e.currentTarget, f = new FormData(el)
    // sans mot d'accompagnement, le résumé de la tour sert de message
    if (String(f.get('description')).trim().length < 15) f.set('description', [f.get('description'), resume].filter(Boolean).join('\n'))
    for (const [k, v] of Object.entries({ sujet: 'devis', estimation: estimation().slice(0, 8000), langue: lang, reponse: 'courriel', budget: tour.choix.budget ? euros(tour.choix.budget, lang) : '', rr_duree: String(Math.round(performance.now() - ouvert.current)) })) f.set(k, v)
    const refuser = (c: typeof champs) => { setChamps(c); setSuivi('repos'); jouer('erreur'); requestAnimationFrame(() => el.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()) }
    const v = verifier(Object.fromEntries(f)); if (!v.ok) return refuser(v.champs)
    if (!navigator.onLine) { setSuivi('echec'); return jouer('erreur') }
    setChamps({}); setSuivi('envoi')
    let r: Retour
    // sans réponse du serveur, on ne sait pas si la demande est arrivée : on le dit
    try { r = await (await fetch('/api/contact', { method: 'POST', body: f, signal: AbortSignal.timeout(45e3) })).json() as Retour } catch { setSuivi('coupe'); return jouer('erreur') }
    if (r.etat === 'invalide') return refuser(r.champs)
    if (r.etat === 'livre' && r.reference) { tape.description = ''; setReference(r.reference); setSuivi('livre'); jouer('reussite') } else { setSuivi(r.etat === 'livre' || !(r.etat in R.ko) ? 'echec' : r.etat); jouer('erreur') }
  }
  // ce qu'on emporte contient aussi ce qui vient d'être tapé
  const lettre = () => [tape.courriel, tape.description, estimation()].filter(Boolean).join('\n\n')
  const juste = (id: Champ) => setChamps(({ [id]: _, ...reste }) => reste)
  const garder = (id: keyof typeof tape) => ({ defaultValue: tape[id], onChange: (e: { target: { value: string } }) => { tape[id] = e.target.value; juste(id) } })
  const champ = (id: 'nom' | 'courriel' | 'description') => ({ name: id, id: 'd-' + id, 'aria-invalid': champs[id] ? true : undefined, 'aria-describedby': champs[id] ? `d-${id}-e` : undefined })
  const Faute = ({ id }: { id: Champ }) => champs[id] ? <p id={`d-${id}-e`} className={s.faute}>{erreur(champs[id]!, lang)}</p> : null

  const outils = <div className={s.outils}><button type="button" onClick={pdf}>{R.pdf[lang]}</button><button type="button" onClick={() => copier(lettre())}>{R.copier[lang]}</button>{studio.courriel && <a href={`mailto:${studio.courriel}?subject=${encodeURIComponent('Rook & River')}&body=${encodeURIComponent(lettre())}`}>{R.ecrire[lang].replace('{c}', studio.courriel)}</a>}{studio.telephone && <a href={appel}>{studio.telephone}</a>}</div>

  if (statique) return <section className={s.demande} data-theme="nuit"><Titre niveau={3} taille={2}>{R.demander[lang]}</Titre><p>{R.sansEnvoi[lang]}</p><div className={s.panne}>{outils}{dit && <p role="status">{dit}</p>}</div></section>
  if (suivi === 'livre') return <section className={s.demande} data-theme="vert"><div ref={fin} tabIndex={-1} role="status"><Titre niveau={3} taille={1}>{R.livre[lang]}</Titre><p className="chapo">{R.livreTexte[lang].replace('{ref}', reference)}</p></div><Bouton onClick={pdf}>{R.pdf[lang]}</Bouton></section>
  return (
    <section className={s.demande} data-theme="nuit">
      <Titre niveau={3} taille={2}>{R.demander[lang]}</Titre>
      <p>{R.demanderTexte[lang]}</p>
      {suivi !== 'repos' && suivi !== 'envoi' && (
        <div ref={fin} tabIndex={-1} role="alert" className={s.panne}>
          <p><b>{R.ko[suivi][lang]}</b></p><p>{R.garder[lang]}</p>
          {outils}
          {dit && <p role="status">{dit}</p>}
        </div>
      )}
      <form onSubmit={envoyer} noValidate>
        {Object.keys(champs).length > 0 && <p role="alert" className={s.faute}>{R.corriger[lang]}</p>}
        <div><label htmlFor="d-nom">{R.nom[lang]}</label><input {...champ('nom')} value={tour.nom} maxLength={80} autoComplete="name" required onChange={e => { nommer(e.target.value); juste('nom') }} /><Faute id="nom" /></div>
        <div><label htmlFor="d-courriel">{R.courriel[lang]}</label><input {...champ('courriel')} {...garder('courriel')} type="email" autoComplete="email" inputMode="email" required /><Faute id="courriel" /></div>
        <div className={s.long}><label htmlFor="d-description">{R.message[lang]} <small>({R.option[lang]})</small></label><textarea {...champ('description')} {...garder('description')} rows={4} maxLength={5000} /><Faute id="description" /></div>
        <p className="vh" aria-hidden="true"><label>{lang === 'en' ? 'Leave empty' : 'Ne pas remplir'} <input name="rr_site" tabIndex={-1} autoComplete="off" /></label></p>
        <p className={`petit ${s.long}`}>{R.vie[lang]} <Lien vers="confidentialite">{R.viePage[lang]}</Lien></p>
        <div className={`${s.long} ${s.envoi}`}><Bouton type="submit" grand aria-disabled={suivi === 'envoi'}>{R[suivi === 'envoi' ? 'envoi' : 'envoyer'][lang]}</Bouton><Lien vers="contact" suite={`?sujet=devis&${versAdresse(tour.choix)}`}>{R.contact[lang]}</Lien></div>
      </form>
    </section>
  )
}
