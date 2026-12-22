'use client'
import type { Lang } from '@/lib/i18n'
import { dire, service, useTemps, type Service } from './temps'
import { carte, carteTextes as T } from './textes'
import s from './Carte.module.css'

const prix = (n: number, lang: Lang) => lang === 'fr' ? `${n}\u00a0€` : `€${n}`

export function Carte({ lang }: { lang: Lang }) {
  const { h, aller } = useTemps(), ici = service(h), c = carte[ici], ouvert = h >= c.de && h <= c.a
  return (
    <section className={s.carte} data-theme="maison-b" aria-labelledby="aube-carte">
      <div className={s.tete}>
        <h2 id="aube-carte">{T.titre[lang]}</h2>
        <div className={s.services} role="group" aria-label={T.choix[lang]}>
          {(Object.keys(carte) as Service[]).map(k => <button key={k} aria-pressed={k === ici} onClick={() => aller(carte[k].h)}><b>{carte[k].nom[lang]}</b><span>{dire(carte[k].de, lang)} {T.a[lang]} {dire(carte[k].a, lang)}</span></button>)}
        </div>
      </div>
      <div className={s.papier}>
        <div className={s.ombre} aria-hidden="true"><i /></div>
        <div key={ici} className={s.menu} aria-live="polite">
          <p className={s.mot}>{ouvert ? c.mot[lang] : T.repos[lang]}</p>
          <ul>{c.plats.map(p => <li key={p.nom.fr}><h3>{p.nom[lang]}</h3><p>{p.detail[lang]}</p><span>{prix(p.prix, lang)}</span></li>)}</ul>
          <p className={s.exemple}>{T.exemple[lang]}</p>
        </div>
      </div>
    </section>
  )
}
