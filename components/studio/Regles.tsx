'use client'
import { useState, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { Traces } from '@/components/Traces'
import { marque, projets } from '@/content/projets'
import { regles as T, type Preuve } from '@/content/studio-page'
import { mention, projets as metiers, provisoire, valide } from '@/content/tarifs'
import type { L, Lang } from '@/lib/i18n'
import { usePrefs } from '@/lib/prefs'
import { devisProjet, fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import s from './Regles.module.css'

const montres = ['site', 'automatisation', 'assistant', 'identite'] as const
// stockage refusé par le navigateur : rien n'a pu s'y écrire
const notes = () => { try { return Object.keys(localStorage).filter(k => k.startsWith('rr-')).length } catch { return 0 } }
const compter = () => ({
  cookies: document.cookie ? document.cookie.split(';').length : 0,
  tiers: performance.getEntriesByType('resource').filter(e => { const u = new URL(e.name, location.href); return u.protocol.startsWith('http') && u.origin !== location.origin }).length,
  appareil: notes(),
})

/** Un mur de règles. Chaque pierre a un geste qui la prouve : l'eau monte dedans avec le résultat. */
export function Regles({ lang }: { lang: Lang }) {
  const { mouvement, reduit, regler } = usePrefs()
  const [vu, setVu] = useState<Partial<Record<Preuve, number>>>({}), [mesure, setMesure] = useState<ReturnType<typeof compter>>()
  const n = (k: Preuve) => vu[k] ?? 0, arret = mouvement === 'reduit' || (mouvement === 'auto' && reduit)
  const compte = (v: number, l: L<string[]>) => <li><b>{v}</b> <span>{l[lang][v > 1 ? 1 : 0]}</span></li>

  const faire: Partial<Record<Preuve, () => void>> = {
    suivi: () => setMesure(compter()),
    mouvement: () => regler({ mouvement: arret ? 'complet' : 'reduit' }),
    // la barre écoute déjà ce raccourci : on l'ouvre comme le ferait un clavier
    clavier: () => dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })),
  }
  const agir = (k: Preuve) => { faire[k]?.(); setVu(v => ({ ...v, [k]: n(k) + 1 })); jouer('goutte') }

  const metier = montres[(n('prix') + montres.length - 1) % montres.length], d = devisProjet(metier)
  const tries = n('projets') % 2 ? [...projets].sort((a, b) => +!!b.reel - +!!a.reel) : [...projets].sort((a, b) => a.nom.localeCompare(b.nom))
  const preuves: Record<Preuve, ReactNode> = {
    suivi: mesure && <><ul className={s.comptes}>{compte(mesure.cookies, T.cookies)}{compte(mesure.tiers, T.tiers)}{compte(mesure.appareil, T.appareil)}</ul><Traces /></>,
    prix: <><p className={s.montant}>{metiers[metier].nom[lang]}<b>{fourchette(d.cuivre, lang)}</b></p><p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`} <Lien vers="tarifs">{T.voirPrix[lang]}</Lien></p></>,
    projets: <><ul className={s.tri}>{tries.map(p => <li key={p.slug} data-reel={p.reel}><b>{p.nom}</b> <span>{marque(p)[lang]}</span></li>)}</ul><Lien vers="creations">{T.voirProjets[lang]}</Lien></>,
    mouvement: <p>{(arret ? T.immobile : T.mobile)[lang]}</p>,
    clavier: <p>{T.touches[lang]}</p>,
  }
  return (
    <>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <ul className={s.mur}>
        {T.liste.map(r => {
          const fait = n(r.id) > 0, libelle = r.id === 'mouvement' ? (arret ? r.refaire : r.geste) : r.id === 'projets' ? (n('projets') % 2 ? r.refaire : r.geste) : fait ? r.refaire : r.geste
          return (
            <li key={r.id} className={s[r.id]} data-fait={fait || undefined}>
              <h3>{r.t[lang]}</h3>
              {r.id === 'mouvement' && <svg className={s.onde} viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d={arret ? 'M0 20H1200' : 'M0 20C50 0 100 0 150 20S250 40 300 20S400 0 450 20S550 40 600 20S700 0 750 20S850 40 900 20S1000 0 1050 20S1150 40 1200 20'} /></svg>}
              <div className={s.preuve} aria-live="polite">{fait && preuves[r.id]}</div>
              <Bouton genre={fait ? 'ligne' : 'plein'} onClick={() => agir(r.id)}>{libelle[lang]}</Bouton>
            </li>
          )
        })}
      </ul>
    </>
  )
}
