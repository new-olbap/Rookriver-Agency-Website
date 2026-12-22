'use client'
import { useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { faits } from './faits'
import { capot as T } from './textes'
import s from './Capot.module.css'

/** Chaque lumière est la même image que dans la grande scène ; ici c'est le navigateur qui additionne, avec un mode de fusion. */
export function Capot({ lang }: { lang: Lang }) {
  const [eteintes, setEteintes] = useState<string[]>([])
  return (
    <section className={s.capot} data-theme="maison-b" aria-labelledby="aube-capot">
      <h2 id="aube-capot">{T.titre[lang]}</h2>
      <p className="chapo">{T.chapo[lang]}</p>
      <div className={s.somme} role="img" aria-label={T.somme[lang]}>{T.sources.map(x => <img key={x.id} src={`/img/projets/maison-aube/c-${x.id}.avif`} width={800} height={500} alt="" loading="lazy" style={{ opacity: eteintes.includes(x.id) ? 0 : .72 } as CSSProperties} />)}</div>
      <div className={s.sources}>{T.sources.map(x => <button key={x.id} aria-pressed={!eteintes.includes(x.id)} onClick={() => setEteintes(e => e.includes(x.id) ? e.filter(y => y !== x.id) : [...e, x.id])}><img src={`/img/projets/maison-aube/c-${x.id}.avif`} width={800} height={500} alt="" loading="lazy" /><span>{x.nom[lang]}</span></button>)}</div>
      <dl className={s.faits}>{faits.map(f => <div key={f.nom.fr}><dt>{f.nom[lang]}</dt><dd>{f.texte[lang]}</dd></div>)}</dl>
    </section>
  )
}
