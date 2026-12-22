'use client'
import { useRef } from 'react'
import { Bouton } from '@/components/Bouton'
import { LigneEau } from '@/components/Eau'
import { mention, provisoire, reglages, valide } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { Lang } from '@/lib/i18n'
import { mini } from '@/components/configurateur/calcul'
import { lisser, useProgression } from '@/lib/mouvement'
import { arrondir, fourchette, versAdresse } from '@/lib/prix'
import { versBassin } from './Ecluses'
import { useBassin } from './etat'
import { echelle } from './pile'
import s from './Suite.module.css'

const P = T.payer, F = T.fin
const pct = (n: number, lang: Lang) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'percent' }).format(n)

/** Un lingot scié en deux au défilement : l'acompte, puis le reste. */
export function Payer({ lang }: { lang: Lang }) {
  const barre = useRef<HTMLDivElement>(null), { choix, devis } = useBassin(), a = reglages.acompte
  useProgression(barre, p => { barre.current!.style.setProperty('--e', lisser(.25, .5, p).toFixed(3)) })
  return (
    <section data-theme="cuivre" className={s.payer} aria-labelledby="payer-titre">
      <h2 id="payer-titre">{P.titre[lang]}</h2>
      <div ref={barre} className={s.lingot} style={{ gridTemplateColumns: `minmax(var(--mini), ${a * 10}fr) minmax(0, ${10 - a * 10}fr)` }}>
        <div className={s.part}><strong>{pct(a, lang)}</strong><span>{P.acompte[lang]}</span></div>
        <div className={s.part}><strong>{pct(1 - a, lang)}</strong><span>{P.reste[lang]}</span></div>
        <p>{P.acompteTexte[lang]}{choix.projets.length > 0 && <> {P.sur[lang].replace('{x}', fourchette(arrondir([devis.cuivre[0] * a, devis.cuivre[1] * a]), lang))}</>}</p>
        <p>{P.resteTexte[lang]}</p>
      </div>
      <p className={s.non}>{P.non[lang]}</p>
      <p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
    </section>
  )
}

/** La page finit sur le bassin du visiteur : l'eau de la section est à la hauteur de son prix. */
export function Fin({ lang }: { lang: Lang }) {
  const { choix, devis } = useBassin(), vide = !choix.projets.length, haut = devis.cuivre[1]
  return (
    <section data-theme="chaux" className={s.fin} aria-labelledby="fin-titre">
      <div className={s.niveau} data-theme="vert" style={{ transform: `translateY(${(1 - (.14 + .72 * haut / echelle(haut))) * 100}%)` }} aria-hidden="true"><LigneEau /></div>
      <div className={s.dedans}>
        <h2 id="fin-titre">{(vide ? F.vide : F.titre)[lang]}</h2>
        {vide ? <p className={s.montant}>0 €</p> : <p className={s.montant}>{fourchette(devis.cuivre, lang)}</p>}
        <p className={s.lignes}>{vide ? F.videTexte[lang] : <>{devis.lignes.map((l, i) => i ? mini(l.nom[lang]) : l.nom[lang]).join(', ')}. {devis.eau[1] > 0 && `${fourchette(devis.eau, lang).replace(/^d/, 'D')} ${T.parMois[lang]}. `}{F.texte[lang]}</>}</p>
        <div className={s.boutons}>
          {vide ? <Bouton grand onClick={versBassin}>{F.retour[lang]}</Bouton> : <Bouton grand vers="configurateur" suite={`?${versAdresse(choix)}`}>{T.continuer[lang]}</Bouton>}
          <Bouton grand genre="ligne" vers="contact" suite={vide ? '?sujet=devis' : `?sujet=devis&${versAdresse(choix)}`}>{T.devis[lang]}</Bouton>
        </div>
        <p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
      </div>
    </section>
  )
}
