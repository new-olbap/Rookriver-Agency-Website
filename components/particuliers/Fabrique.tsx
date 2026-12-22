'use client'
import dynamic from 'next/dynamic'
import type { ComponentType, MouseEvent } from 'react'
import { page, projets, type IdProjet } from '@/content/particuliers'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import type { Lang } from '@/lib/i18n'
import { leCas, type Vise } from './calcul'
import type { Commun } from './Particuliers'
import s from './Fabrique.module.css'

const APERCUS: Record<IdProjet, ComponentType<{ lang: Lang }>> = {
  travail: dynamic(() => import('./apercus/Portfolio')), emploi: dynamic(() => import('./apercus/Cv')), evenement: dynamic(() => import('./apercus/Invitation')), activite: dynamic(() => import('./apercus/Vitrine')),
  vente: dynamic(() => import('./apercus/Boutique')), temps: dynamic(() => import('./apercus/Semaine')), idee: dynamic(() => import('./apercus/Dessin')),
}

/** Le bouton pressé vient de disparaître : le clavier et le lecteur d'écran passent à ce qui l'a remplacé, au lieu de repartir du haut de la page. */
const rattraper = ({ currentTarget: boite }: MouseEvent<HTMLElement>) => {
  if (!boite.contains(document.activeElement)) return
  requestAnimationFrame(() => { const a = document.activeElement; if (a === document.body || a?.ariaHidden === 'true') (boite.querySelector<HTMLElement>('[data-suite]') ?? boite).focus({ preventScroll: true }) })
}

/** Ce qu'on fabriquerait, et de quoi l'essayer tout de suite. */
export function Fabrique({ vise, lang, choisir }: Commun & { choisir: (v: Vise) => void }) {
  const P = projets[vise.projet], cas = leCas(vise), Apercu = APERCUS[vise.projet]
  return (
    <Section theme="chaux" className={s.fabrique}>
      <div className="grille" key={vise.projet}>
        <Titre niveau={2} taille={1} className={s.titre} sortie={false}>{P.titre[lang]}</Titre>
        <div className={s.dit}>
          <p className="chapo">{P.fabrique[lang]}</p>
          <fieldset className={s.cas}>
            <legend>{P.precise[lang]}</legend>
            {P.cas.map(c => (
              <label key={c.id}><input type="radio" name="cas" value={c.id} checked={c.id === cas.id} onChange={() => choisir({ projet: vise.projet, cas: c.id })} /><span>{c.nom[lang]}</span></label>
            ))}
          </fieldset>
          <p className={s.texte} aria-live="polite">{cas.texte[lang]}</p>
        </div>
        <div className={s.apercu} id="apercu" role="group" aria-labelledby="essai" tabIndex={-1} onClick={rattraper}>
          <p className={s.essai} id="essai">{P.essai[lang]}</p>
          <Apercu lang={lang} />
          <p className="petit">{page.exempleSeul[lang]}</p>
        </div>
      </div>
    </Section>
  )
}
