import { Titre } from '@/components/Titre'
import { TOUR } from '@/content/marque'
import { projets } from '@/content/projets'
import { ambitions as T } from '@/content/studio-page'
import type { Lang } from '@/lib/i18n'
import { Choix } from './Choix'
import s from './Ambitions.module.css'

/** même dessin que le monogramme, le fût allongé */
const HAUTE = TOUR.replace('V70L52 82V90H10V82L16 70', 'V160L52 172V180H10V172L16 160')

/** La tour de l'agence telle qu'elle est : un pied plein, le reste en pointillé. Les souhaits sont accrochés à la partie qui manque. */
export const Ambitions = ({ lang }: { lang: Lang }) => {
  const reels = projets.filter(p => p.reel).length
  return (
    <>
      <div className={s.elevation}>
        <svg className={`par ${s.tour}`} viewBox="6 8 52 174" aria-hidden="true"><path className={s.trait} d={HAUTE} /><clipPath id="bati"><path d="M0 148H60V185H0Z" /></clipPath><path d={HAUTE} clipPath="url(#bati)" /></svg>
        <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
        <ul className={s.souhaits}>{T.liste.map(l => <li key={l.fr}>{l[lang]}</li>)}</ul>
        <p className={s.aujourdhui}>{T.aujourdhui[lang].replace('{reels}', String(reels)).replace('{concepts}', String(projets.length - reels))}</p>
      </div>
      <Choix lang={lang} />
    </>
  )
}
