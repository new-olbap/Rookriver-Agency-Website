'use client'
import { useRef } from 'react'
import { prix as T } from '@/content/accueil'
import { mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { chiffrer, choixVide, duree, fourchette, versAdresse } from '@/lib/prix'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Lien } from '../Lien'
import { Revele } from '../Revele'
import s from './Prix.module.css'

const lignes = T.exemples.map(e => { const choix = { ...choixVide, ...e.choix }; return { ...e, choix, devis: chiffrer(choix) } })

/** La règle des prix, écrite dans les deux matières : une phrase en métal, une phrase où l'eau monte. */
export function Prix({ lang }: { lang: Lang }) {
  const phrase = useRef<HTMLHeadingElement>(null), reflet = useRef([.3, .2])
  const reduit = useReduit()
  useImage(phrase, (t, dt) => {
    const el = phrase.current!, r = el.getBoundingClientRect(), R = reflet.current
    R[0] = suivre(R[0], pointeur.actif ? (pointeur.x - r.left) / r.width : .5 + .5 * Math.sin(t * .35), 5, dt)
    R[1] = suivre(R[1], pointeur.actif ? (pointeur.y - r.top) / r.height : .2, 5, dt)
    el.style.setProperty('--x', `${(R[0] * 100).toFixed(1)}%`); el.style.setProperty('--y', `${(R[1] * 200).toFixed(1)}%`)
    el.style.setProperty('--n', Math.max(0, Math.min(1, (innerHeight * .86 - r.top) / (innerHeight * .72))).toFixed(3))
  }, !reduit)
  return (
    <Section theme="chaux" className={s.prix}>
      <h2 ref={phrase} className={s.phrase}><span className={s.cuivre}>{T.cuivre[lang]}</span> <span className={s.eau}>{T.eau[lang]}</span></h2>
      <table className={s.table}>
        <caption className="vh">{T.colonnes.quoi[lang]}</caption>
        <thead><tr><th scope="col">{T.colonnes.quoi[lang]}</th><th scope="col">{T.colonnes.cuivre[lang]}</th><th scope="col">{T.colonnes.eau[lang]}</th><th scope="col">{T.colonnes.temps[lang]}</th><th><span className="vh">{T.partir[lang]}</span></th></tr></thead>
        <tbody>
          {lignes.map(l => (
            <tr key={l.nom.fr}>
              <th scope="row"><b>{l.nom[lang]}</b><span>{l.detail[lang]}</span></th>
              <td data-titre={T.colonnes.cuivre[lang]} className={s.metal}>{fourchette(l.devis.cuivre, lang)}</td>
              <td data-titre={T.colonnes.eau[lang]} className={s.flot}>{l.devis.eau[1] ? fourchette(l.devis.eau, lang) : T.rien[lang]}</td>
              <td data-titre={T.colonnes.temps[lang]}>{duree(l.devis.semaines, lang)}</td>
              <td><Lien vers="configurateur" suite={`?${versAdresse(l.choix)}`}>{T.partir[lang]}<span className="vh">{lang === 'fr' ? '\u00a0: ' : ': '}{l.nom[lang]}</span></Lien></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Revele className={s.bas}><p className="petit lecture">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p><Bouton vers="tarifs" genre="ligne">{T.tout[lang]}</Bouton></Revele>
    </Section>
  )
}
