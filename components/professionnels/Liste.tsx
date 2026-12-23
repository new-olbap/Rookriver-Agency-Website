import { dossier as T, ids, metiers } from '@/content/professionnels'
import { ui } from '@/content/interface'
import { href } from '@/content/routes'
import type { Lang } from '@/lib/i18n'
import { chiffrer, choixVide, fourchette, versAdresse } from '@/lib/prix'
import { BASE } from '@/lib/statique'
import s from './Liste.module.css'

/** Les douze métiers à lire d'une traite. Affichée seulement quand JavaScript ne tourne pas : la rue et la simulation ne répondraient pas. */
export function Liste({ lang }: { lang: Lang }) {
  return <section data-theme="chaux" className={s.liste}>{ids.map(m => {
    const M = metiers[m], c = { ...choixVide, ...M.prix, projets: [m === 'ecommerce' ? 'boutique' as const : 'site' as const] }, d = chiffrer(c)
    return <article key={m}>
      <h2>{T.titre[lang].replace('{m}', M.pour[lang])}</h2>
      <p className="chapo">{M.idee[lang]}</p>
      <h3>{T.noms.fonctions[lang]}</h3><ul>{M.fonctions[lang].map(x => <li key={x}>{x}</li>)}</ul>
      <h3>{T.noms.autos[lang]}</h3><ul>{M.autos[lang].map(x => <li key={x}>{x}</li>)}</ul>
      <h3>{T.noms.ia[lang]}</h3><p>{M.ia[lang]}</p>
      <h3>{T.noms.parcours[lang]}</h3><p>{M.parcours[lang]}</p>
      <h3>{T.prix.titre[lang]}</h3><p>{fourchette(d.cuivre, lang)} {T.prix.une[lang]}. {fourchette(d.eau, lang)} {T.prix.mois[lang]}. {ui.estimation[lang]} <a href={BASE + href(lang, 'configurateur') + '?' + versAdresse(c)}>{T.prix.bouton[lang].replace('{m}', M.pour[lang])}</a></p>
    </article> })}</section>
}
