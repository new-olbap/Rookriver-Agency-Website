'use client'
import { useState } from 'react'
import { Titre } from '@/components/Titre'
import { voix as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import s from './Voix.module.css'

/** Des épreuves à corriger : un trait droit barre la phrase creuse, la bonne phrase arrive dessous. */
export function Voix({ lang }: { lang: Lang }) {
  const [vu, setVu] = useState<boolean[]>(T.phrases.map(() => false)), tout = vu.every(Boolean)
  return (
    <>
      <div className={s.tete}><Titre taille="geant" base={50}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <ul className={s.phrases}>
        {T.phrases.map((p, i) => (
          <li key={i} data-vu={vu[i] || undefined}>
            <button aria-pressed={vu[i]} onClick={() => { setVu(vu.map((v, k) => k === i ? !v : v)); jouer(vu[i] ? 'goutte' : 'pierre') }}>
              <s aria-hidden={vu[i] || undefined}>{p.non[lang]}</s><em>{(vu[i] ? T.revenir : T.corriger)[lang]}</em>
            </button>
            <div className={s.oui}><p aria-live="polite">{p.oui[lang]}</p></div>
          </li>
        ))}
      </ul>
      <p className={s.fini} role="status" data-tout={tout || undefined}>{tout && T.fini[lang]}</p>
    </>
  )
}
