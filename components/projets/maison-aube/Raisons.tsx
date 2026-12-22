'use client'
import type { CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { dire, moment, useTemps } from './temps'
import { moments, question as Q, raisons as R } from './textes'
import s from './Raisons.module.css'

const detail = (n: string) => `/img/projets/maison-aube/d-${n}.avif`

export function Question({ lang }: { lang: Lang }) {
  return (
    <section className={s.question} data-theme="maison" aria-labelledby="aube-question">
      <h2 id="aube-question">{Q.titre[lang]}</h2>
      <div className={s.fenetre}><img className="par" style={{ '--p': -.12 } as CSSProperties} src={detail('pain')} width={1000} height={800} alt="" loading="lazy" /></div>
      <div className={s.propos}><p className="chapo">{Q.suite[lang]}</p><p>{Q.pari[lang]}</p></div>
      <div className={`${s.assiette} par`} style={{ '--p': .14 } as CSSProperties}><img src={detail('couvert')} width={1000} height={800} alt="" loading="lazy" /></div>
    </section>
  )
}

/** Le cadran, à plat : l'ombre est celle de l'heure en cours. */
function Cadran({ lang }: { lang: Lang }) {
  const h = useTemps(t => t.h), jour = h > 6.3 && h < 19.7
  return (
    <svg className={s.cadran} viewBox="-210 -210 420 420" role="img" aria-label={dire(h, lang)}>
      {Array.from({ length: 96 }, (_, i) => <path key={i} d={i % 4 ? 'M0 150V157' : 'M0 146V163'} transform={`rotate(${i * 3.75})`} stroke="currentColor" strokeWidth={i % 4 ? 1.2 : 2.6} />)}
      {Array.from({ length: 24 }, (_, i) => { const a = (i - 13) * Math.PI / 12; return <text key={i} x={-Math.sin(a) * 185} y={Math.cos(a) * 185} textAnchor="middle" dominantBaseline="central" fontWeight={Math.abs(i - Math.round(h) % 24) < 1 ? 700 : 300}>{i}</text> })}
      <g className={s.aiguille} style={{ rotate: `${(h - 13) * 15}deg`, opacity: jour ? 1 : .25 }}><path d="M-7 0L-5 138Q0 146 5 138L7 0Z" fill="currentColor" /></g>
      <circle r={34} fill="none" stroke="currentColor" strokeWidth={2.5} /><circle r={13} fill="var(--flamme)" stroke="currentColor" strokeWidth={2.5} />
    </svg>
  )
}

export function Raisons({ lang }: { lang: Lang }) {
  const { h, aller } = useTemps()
  return (
    <section className={s.raisons} data-theme="maison" aria-labelledby="aube-raisons">
      <h2 id="aube-raisons">{R.titre[lang]}</h2>
      <article className={s.un}>
        <Cadran lang={lang} />
        <div><h3>{R.cadran.titre[lang]}</h3><p>{R.cadran.texte[lang]}</p><p className={s.aveu}>{R.cadran.aveu[lang]}</p></div>
      </article>
      <article className={s.deux}>
        <div><h3>{R.lettre.titre[lang]}</h3><p>{R.lettre.texte[lang]}</p></div>
        <ol className={s.gammes}>{moments.map(m => <li key={m.id} data-ton={m.id}><span>{dire(m.h, lang)}</span><b>{R.lettre.mot[lang]}</b></li>)}</ol>
      </article>
      <article className={s.trois}>
        <div><h3>{R.couleur.titre[lang]}</h3><p>{R.couleur.texte[lang]}</p></div>
        <div className={s.nuancier}>{moments.map(m => <button key={m.id} data-ton={m.id} aria-pressed={moment(h) === m.id} onClick={() => aller(m.h)}><b>{m.nom[lang]}</b><span>{m.couleur[lang]}</span></button>)}</div>
      </article>
      <article className={s.quatre}><h3>{R.mouvement.titre[lang]}</h3><p>{R.mouvement.texte[lang]}</p></article>
      <div className={`${s.branche} par`} style={{ '--p': .3 } as CSSProperties}><img src={detail('branche')} width={1000} height={1000} alt="" loading="lazy" /></div>
    </section>
  )
}
