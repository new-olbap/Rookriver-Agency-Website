import { Revele } from '@/components/Revele'
import { Titre } from '@/components/Titre'
import { services as T } from '@/content/sites'
import { mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { chiffrer, choixVide, euros } from '@/lib/prix'
import { Demo } from './Demos'
import s from './Services.module.css'

/** Index : <details> natifs, indépendants (en fermer un autre ferait sauter le titre qu'on vient de toucher), lisibles sans JavaScript. */
export function Services({ lang }: { lang: Lang }) {
  return <>
    <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.texte[lang]}</p></div>
    <div className={s.index}>
      {T.liste.map(x => { const d = chiffrer({ ...choixVide, pages: 1, ...x.calcul }), prix = x.mois ? d.eau[0] : d.cuivre[0]; return (
        <details key={x.id} className={s.ligne} id={x.id}>
          <summary><h3>{x.nom[lang]}</h3><span className={s.prix}>{T.des[lang]} <b>{euros(prix, lang)}</b>{x.mois && ` ${T.parMois[lang]}`}</span></summary>
          <div className={s.dedans}><p>{x.phrase[lang]}</p><Demo id={x.id} lang={lang} /></div>
        </details>
      ) })}
    </div>
    <Revele comme="p" mode="tire" className={s.mention}>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</Revele>
  </>
}
