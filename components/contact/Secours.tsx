'use client'
import { useActionState } from 'react'
import { contact as T, livre, pannes } from '@/content/contact'
import { appel, studio } from '@/content/studio'
import { erreur } from '@/lib/contact'
import type { Lang } from '@/lib/i18n'
import { envoyerSans, type Sans } from './action'
import { Champs } from './Champs'
import { nomChamp, vide } from './lettre'
import s from './Conversation.module.css'

/** Le formulaire de ceux qui n'ont pas JavaScript. Il est dans un <noscript> : personne d'autre ne le charge. */
export function Secours({ lang, ouvert, sujet, estimation }: { lang: Lang; ouvert: number; sujet: string; estimation: string }) {
  const [e, action] = useActionState<Sans, FormData>(envoyerSans, null), r = e?.retour
  if (r?.etat === 'livre') return <div className={s.secours}><h2>{livre.titre[lang]}</h2><p className="chapo">{livre.texte[lang]}</p><p className={s.reference}>{r.reference}</p>{r.sansFichiers && <p>{livre.sansFichiers[lang]}</p>}</div>
  const fautes = r?.etat === 'invalide' ? r.champs : {}, panne = r && r.etat !== 'invalide' ? pannes[r.etat] : null
  return (
    <form action={action} className={s.secours}>
      {panne && <div role="alert"><h2>{panne.t[lang]}</h2><p>{panne.p[lang]}</p></div>}
      {r?.etat === 'invalide' && <p role="alert" className={s.faute}>{Object.values(fautes).map(c => erreur(c, lang)).join(' ')}</p>}
      <div className={s.champs}>
        <Champs v={e?.v ?? { ...vide, sujet }} lang={lang} fautes={fautes} id="sans" />
        <div className={s.large}><label htmlFor="sans-fichiers">{nomChamp('fichiers', lang)}</label><input id="sans-fichiers" type="file" name="fichiers" multiple />{fautes.fichiers && <p className={s.faute}>{erreur('fichiers', lang)}</p>}</div>
      </div>
      <input type="hidden" name="rr_ouvert" value={ouvert} /><input type="hidden" name="langue" value={lang} /><input type="hidden" name="estimation" value={estimation} />
      <p className={s.piege} aria-hidden="true"><label>Site <input name="rr_site" tabIndex={-1} autoComplete="off" /></label></p>
      <button className={s.envoi}>{T.envoyer[lang]}</button>
      {studio.courriel && <p><a href={`mailto:${studio.courriel}`}>{studio.courriel}</a></p>}
      {studio.telephone && <p><a href={appel}>{studio.telephone}</a></p>}
    </form>
  )
}
