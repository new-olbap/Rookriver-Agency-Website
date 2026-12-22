'use client'
import { useRef, useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { useReduit } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import { exemple, lignes, mots, soucis, type Fiche as F, type Souci } from './Document'
import type { Objet } from './journee'
import { objets } from './textes'
import { Volant } from './volant'
import s from './fiche.module.css'

const SUITE = ['devis', 'commande', 'rappel', 'facture'] as const
const T = {
  fr: { titre: 'Écrivez la demande vous-même', intro: 'Voici l’écran du comptoir. Changez un mot de la demande : les autres documents se corrigent pendant que vous écrivez. Rien ne part tant que personne n’a ouvert la vanne.', demande: 'La demande', exemple: 'Demande d’exemple',
    avant: { devis: 'Paule relit, puis ouvre.', commande: 'Sami relit, puis ouvre.', rappel: 'Sami ouvre quand le vélo est prêt.', facture: 'Paule relit, puis ouvre.' },
    apres: { devis: (p: string) => `Parti chez ${p} et à l’atelier.`, commande: () => 'Partie chez le fournisseur.', rappel: (p: string) => `Parti sur le téléphone de ${p}.`, facture: (p: string) => `Partie chez ${p}, et rangée.` },
    ouvrir: 'Ouvrir la vanne', bilan: 'Quatre réponses écrites, neuf lignes remplies.' },
  en: { titre: 'Write the request yourself', intro: 'This is the screen on the counter. Change a word in the request and the other documents correct themselves as you type. Nothing leaves until somebody opens the valve.', demande: 'The request', exemple: 'Example request',
    avant: { devis: 'Paule checks it, then opens.', commande: 'Sami checks it, then opens.', rappel: 'Sami opens when the bike is ready.', facture: 'Paule checks it, then opens.' },
    apres: { devis: (p: string) => `Sent to ${p} and to the workshop.`, commande: () => 'Sent to the supplier.', rappel: (p: string) => `Sent to ${p}’s phone.`, facture: (p: string) => `Sent to ${p}, and filed.` },
    ouvrir: 'Open the valve', bilan: 'Four answers written, nine lines filled in.' },
}

/** L'écran du comptoir : une demande, quatre documents qui en découlent, quatre vannes. */
export default function Fiche({ lang }: { lang: Lang }) {
  const [f, setF] = useState<F>(exemple[lang]), [ouvertes, setOuvertes] = useState<Objet[]>([]), flot = useRef<HTMLSpanElement>(null), reduit = useReduit()
  const t = T[lang], m = mots[lang], prenom = f.nom.trim().split(' ')[0] || '…', docs = SUITE.map(o => ({ o, l: lignes(o, f, lang) }))
  // une demande corrigée referme les vannes : ce qui a changé doit être relu
  const ecrire = (x: Partial<F>) => { setF({ ...f, ...x }); setOuvertes([]); if (!reduit) flot.current!.animate([{ top: '-20%' }, { top: '110%' }], { duration: 900, easing: 'cubic-bezier(.3,.1,.4,1)' }) }
  const champ = (k: 'nom' | 'velo' | 'jour', max: number) => <label className={s.champ}><span>{m[k]}</span><input value={f[k]} maxLength={max} autoComplete="off" spellCheck={false} onChange={e => ecrire({ [k]: e.target.value })} /></label>
  return (
    <div className={s.fiche}>
      <header className={s.tete}><h2>{t.titre}</h2><p>{t.intro}</p></header>
      <div className={s.ecran}>
        <form className={s.papier} onSubmit={e => e.preventDefault()} aria-label={t.demande}>
          <h3>{t.demande}</h3><p className={s.exemple}>{t.exemple}</p>
          {champ('nom', 26)}{champ('velo', 26)}
          <fieldset className={s.souci}><legend>{m.souci}</legend>{(Object.keys(soucis) as Souci[]).map(k => <label key={k}><input type="radio" name="souci" checked={f.souci === k} onChange={() => { ecrire({ souci: k }); jouer('goutte') }} /><span>{soucis[k].nom[lang]}</span></label>)}</fieldset>
          {champ('jour', 20)}
        </form>
        <ol className={s.docs}>
          <li className={s.tronc} aria-hidden="true"><span ref={flot} /></li>
          {docs.map(({ o, l }) => {
            const ouverte = ouvertes.includes(o), nom = objets.find(x => x.id === o)!.nom[lang]
            return (
              <li key={o} className={s.rang} data-ouverte={ouverte || undefined}>
                <i className={s.branche} /><i className={s.branche} data-apres="" />
                <button type="button" className={s.vanne} aria-pressed={ouverte} aria-label={`${t.ouvrir}, ${nom}`} onClick={() => { setOuvertes(ouverte ? ouvertes.filter(x => x !== o) : [...ouvertes, o]); jouer(ouverte ? 'pierre' : 'vague') }}><Volant /></button>
                <article className={s.doc}>
                  <h3>{nom}</h3>
                  <dl>{l.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd><span key={v} style={{ '--i': i } as CSSProperties}>{v}</span></dd></div>)}</dl>
                  <p className={s.etat} aria-live="polite">{ouverte ? t.apres[o](prenom) : t.avant[o]}</p>
                </article>
              </li>
            )
          })}
        </ol>
      </div>
      <p className={s.bilan}>{t.bilan}</p>
    </div>
  )
}
