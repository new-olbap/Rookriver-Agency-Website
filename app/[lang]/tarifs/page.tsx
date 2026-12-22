import type { CSSProperties } from 'react'
import { notFound } from 'next/navigation'
import { Icone } from '@/components/Icone'
import { Bassin } from '@/components/tarifs/Bassin'
import { Comparer } from '@/components/tarifs/Comparer'
import { Ecluses } from '@/components/tarifs/Ecluses'
import { Regle } from '@/components/tarifs/Regle'
import { Fin, Payer } from '@/components/tarifs/Suite'
import { Trouver } from '@/components/tarifs/Trouver'
import s from '@/components/tarifs/Suite.module.css'
import { delais, directions, reglages } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import { estLangue } from '@/lib/i18n'
import { devisProjet, fourchette } from '@/lib/prix'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/tarifs'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'tarifs', T.titre, T.description) : {}
}

/** Écarts lus dans le barème : si un coefficient change, la phrase suit. */
const ecarts: Record<string, number> = { urgence: delais.rapide.k - 1, style: Math.max(...Object.values(directions).map(d => d.k)) - 1, souple: delais.souple.k - 1, ensemble: reglages.ensemble - 1, pages: reglages.remisePage - 1 }

export default async function Page({ params }: PageProps<'/[lang]/tarifs'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const signe = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'percent', signDisplay: 'always' })
  const liste = (l: typeof T.bouge.plus) => <ul>{l.map(x => <li key={x.n} style={{ '--v': Math.abs(ecarts[x.n]) / .45 } as CSSProperties}><strong>{signe.format(ecarts[x.n])}</strong><h3>{x.t[lang]}</h3><p>{x.p[lang].replace('{n}', String(reglages.pagesPleinTarif))}</p></li>)}</ul>
  return <>
    <Bassin lang={lang} />
    <Regle lang={lang} />
    <Ecluses lang={lang} />
    <Trouver lang={lang} />
    <Comparer lang={lang} />
    <section data-theme="chaux" className={s.bouge}>
      <div className={`${s.monte} par`} style={{ '--p': .1 } as CSSProperties}><h2>{T.bouge.monte[lang]}</h2>{liste(T.bouge.plus)}</div>
      <div className={`${s.descend} par`} style={{ '--p': -.08 } as CSSProperties}><h2>{T.bouge.descend[lang]}</h2>{liste(T.bouge.moins)}</div>
      <p className={s.finBouge}>{T.bouge.fin[lang]}</p>
    </section>
    <Payer lang={lang} />
    <section data-theme="chaux" className={s.questions}>
      <h2>{T.questions.titre[lang].split('\n').map(l => <span key={l} style={{ display: 'block' }}>{l}</span>)}</h2>
      <div>{T.questions.liste.map((q, i) => <details key={q.q.fr} open={!i}><summary>{q.q[lang]}<Icone nom="plus" /></summary><p>{q.r[lang].replace('{x}', fourchette(devisProjet('portfolio').cuivre, lang))}</p></details>)}</div>
    </section>
    <Fin lang={lang} />
  </>
}
