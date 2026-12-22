'use client'
import type { Lang } from '@/lib/i18n'
import { Fige } from './Fige'
import { DEBUT, dire, FIN, service, useTemps } from './temps'
import { carte, poche as T, table, voix } from './textes'
import s from './Telephone.module.css'

export function Telephone({ lang }: { lang: Lang }) {
  const { h, aller } = useTemps(), c = carte[service(h)], ouvert = h >= c.de && h <= c.a
  const etat = ouvert ? `${T.ouvert[lang]} ${T.jusqua[lang]} ${dire(c.a, lang)}` : `${T.ferme[lang]}, ${T.ouvre[lang]} ${dire(h > c.a ? (c === carte.matin ? 12 : c === carte.midi ? 19 : 7) : c.de, lang)}`
  return (
    <section className={s.poche} data-theme="maison-b" aria-labelledby="aube-poche">
      <div className={s.texte}><h2 id="aube-poche">{T.titre[lang]}</h2><p>{T.texte[lang]}</p><p>{T.essai[lang]}</p></div>
      <div className={s.duo}>
        <div className={`${s.ecran} ${s.a}`}>
          <Fige h={h} cadre="h" lang={lang} />
          <p className={s.heure}>{dire(h, lang)}</p><p className={s.voix}>{voix(h)[lang]}</p>
          <div className={s.pouce}><span>{etat}</span><input type="range" min={DEBUT} max={FIN - .25} step={.25} value={h} aria-label={table.heure[lang]} aria-valuetext={dire(h, lang)} onChange={e => aller(+e.target.value)} /></div>
        </div>
        <div className={`${s.ecran} ${s.b}`} data-theme="maison">
          <h3>{T.carte[lang]} {dire(h, lang)}</h3>
          <ul>{c.plats.map(p => <li key={p.nom.fr}><b>{p.nom[lang]}</b><span>{p.detail[lang]}</span></li>)}</ul>
          <a href="#table-pour">{T.reserver[lang]}</a>
        </div>
      </div>
    </section>
  )
}
