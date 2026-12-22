'use client'
import { useRef, useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, progression, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { ambiance, piste } from './monde'
import { heureTexte, moments } from './options'
import { Profil } from './Profil'
import { Reglette } from './Reglette'
import { textes } from './textes'
import s from './velocity.module.css'

export function Raisons({ lang, encreClaire }: { lang: Lang; /** la laque choisie demande un texte clair : la barre fixe du téléphone aussi */ encreClaire: boolean }) {
  const t = textes[lang], [h, setH] = useState(piste.hCible), ciels = useRef<HTMLElement>(null)
  useImage(ciels, () => setH(piste.hCible)) // l'heure se règle aussi en haut de la page
  return <>
    <section className={s.question} data-theme="chaux" aria-labelledby="v-question">
      <h2 id="v-question"><span>{t.question.titre}</span> <strong>{t.question.reponse}</strong></h2>
      <figure>
        <Profil className={s.planche} />
        <Reglette nom={t.vitesse} />
        <figcaption>{t.question.legende}</figcaption>
      </figure>
      <div className={s.colonnes}>{t.question.texte.map(x => <p key={x}>{x}</p>)}</div>
    </section>
    <section className={s.lettres} data-theme={encreClaire ? 'nuit' : 'cuivre'} aria-labelledby="v-lettres">
      <p className={s.mot} aria-hidden="true">{t.lettres.mot}</p>
      <div className={s.propos}><h2 id="v-lettres">{t.lettres.titre}</h2><p>{t.lettres.texte}</p></div>
    </section>
    <section ref={ciels} className={s.ciels} data-theme="chaux" aria-labelledby="v-ciels">
      <div className={s.propos}><h2 id="v-ciels">{t.ciels.titre}</h2><p>{t.ciels.texte}</p></div>
      <div className={s.colonnesCiel}>{moments.map(m => {
        const a = ambiance(m.h)
        return <button key={m.h} type="button" aria-pressed={h === m.h} onClick={() => { piste.hCible = m.h }} style={{ '--zen': a.zen, '--mi': a.mi, '--hor': a.hor, '--sel': a.sel, '--mont': a.mont, '--encre-ciel': a.nuit > .5 ? '#fff4ea' : '#1c0503' } as CSSProperties}>
          <span>{m.nom[lang]}</span><span>{heureTexte(m.h, lang)}</span>
        </button>
      })}</div>
    </section>
    <section className={s.rampes} data-theme="nuit" aria-labelledby="v-rampes">
      <div className={s.propos}><h2 id="v-rampes">{t.rampes.titre}</h2><p>{t.rampes.texte}</p></div>
      <div className={s.barres} aria-hidden="true"><i /><i /></div>
      <Reglette nom={t.vitesse} />
    </section>
  </>
}

/** La voiture traverse l'écran au défilement ; ses phares découvrent la phrase, ses feux la gardent rouge. */
export function Nuit({ lang }: { lang: Lang }) {
  const t = textes[lang].nuit, ref = useRef<HTMLElement>(null), fige = usePrefs(p => p.reduit)
  useImage(ref, () => { const p = fige ? .5 : progression(ref.current!, 'collant'); ref.current!.style.setProperty('--p', p.toFixed(4)); ref.current!.style.setProperty('--phare', borner(p * 1.5 - .25, -.2, 1.3).toFixed(4)) })
  const mots = t.phrase
  return (
    <section ref={ref} className={s.nuit} data-theme="nuit" aria-label={t.label}>
      <div>
        <i className={s.nuitLoin} /><i className={s.nuitPres} />
        <p>{mots}</p><p className={s.allumee} aria-hidden="true">{mots}</p>
        <span className={s.passage}><Profil /></span>
        <i className={s.sol} />
      </div>
    </section>
  )
}
