'use client'
import { useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { equipe as T, metiers } from '@/content/professionnels'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import { adresseDe, useMetier } from './etat'
import s from './Suite.module.css'

/** Un rempart : chaque métier déjà présent chez le client relève son merlon, et la répartition du travail change. */
export function Equipe({ lang }: { lang: Lang }) {
  const [la, setLa] = useState([true, true, true, true]), { metier } = useMetier()
  return (
    <Section theme="vert" eau id="equipe" className={s.equipe}>
      <div className={s.teteEquipe}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <div className={s.question}><p id="equipe-question">{T.question[lang]}</p><p>{T.aide[lang]}</p></div>
      <div className={s.rempart} role="group" aria-labelledby="equipe-question">
        {T.roles.map((r, i) => <div key={r.nom.fr} data-la={la[i] || undefined}>
          <button aria-pressed={la[i]} onClick={() => { jouer('pierre'); setLa(la.map((v, k) => k === i ? !v : v)) }}><span>{r.nom[lang]}</span></button>
          <p aria-live="polite">{(la[i] ? r.avec : r.sans)[lang]}</p>
        </div>)}
      </div>
      <div className={s.fin}><h2>{T.fin[lang]}</h2><p>{T.geste[lang].replace('{m}', metiers[metier].pour[lang])}</p><div><Bouton vers="configurateur" suite={adresseDe(metier)} grand>{T.bouton[lang]}</Bouton><Bouton vers="contact" suite="?sujet=projet" genre="ligne" grand>{T.ecrire[lang]}</Bouton></div></div>
    </Section>
  )
}
