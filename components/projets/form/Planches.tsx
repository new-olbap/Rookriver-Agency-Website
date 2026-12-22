import type { Lang } from '@/lib/i18n'
import { LigneDeSol } from './LigneDeSol'
import { Poche } from './Poche'
import { P } from './propos'
import { Remonter } from './Remonter'
import s from './Planches.module.css'

/** Ce que chaque décision change, dessiné. */
function Dessin({ nom, lang }: { nom: string; lang: Lang }) {
  if (nom === 'lettre') return <span className={s.lettre}>Rm</span>
  if (nom === 'bleu') return <svg viewBox="0 0 200 150"><path className={s.plein} d="M4 4H196V26H26V146H4Z" /><path d="M4 4H196V26H26V146H4ZM60 60H150V146M60 60V146M60 88H150M60 116H150M170 40V146" /></svg>
  if (nom === 'traits') return <svg viewBox="0 0 200 150">{P.decisions.traits[lang].map((m, i) => <g key={m}><path d={`M4 ${30 + i * 48}H196`} strokeWidth={[6, 2.4, .8][i]} style={{ strokeWidth: [6, 2.4, .8][i] }} /><text x="4" y={20 + i * 48}>{m}</text></g>)}</svg>
  if (nom === 'oeil') return <svg viewBox="0 0 200 150"><path className={s.fil} d="M4 73.6L196 72.6M4 73.6L196 74.6" /><path d="M4 73.6L142 4M4 73.6L142 146M30 60.5A30 30 0 0 1 30 87" /><text x="152" y="66">{lang === 'fr' ? '0,6°' : '0.6°'}</text><text x="76" y="24" textAnchor="end">56°</text></svg>
  return <svg viewBox="0 0 200 150"><path d="M6 8H72V46H6ZM6 20H72M40 8V46" /><path className={s.plein} d="M128 26H140V34H152V42H164V50H194V58H128Z" /><path d="M128 8H194V50H164V42H152V34H140V26H128Z" /><path d="M6 118L50 98L82 112L38 132ZM6 118V126L38 141V132M38 141L82 121V112" /><path d="M128 96H194V142H128ZM128 96L150 110H172L194 96M150 110V126H172V110M128 142L150 126M194 142L172 126" /></svg>
}

export function Planches({ lang }: { lang: Lang }) {
  const { question: q, decisions: d, sol, poche, dessous } = P, somme = (i: 0 | 1) => dessous.pesees.reduce((a, p) => a + p.ko[i], 0), ko = (v: number) => `${v.toLocaleString(lang)}\u00a0${dessous.ko[lang]}`
  return <>
    <section data-theme="chaux" className={s.question}>
      <h2>{q.titre[lang]}</h2>
      <p className={s.chapo}>{q.chapo[lang]}</p>
      <p className={s.pari}>{q.pari[lang]}</p>
    </section>

    <section data-theme="chaux" className={s.gradins}>
      <h2>{d.titre[lang]}</h2>
      <ol>
        {d.liste.map((x, i) => (
          <li key={x.dessin} style={{ '--i': i } as React.CSSProperties}>
            <div><h3>{x[lang][0]}</h3><p>{x[lang][1]}</p></div>
            <div className={s.dessin} aria-hidden="true"><Dessin nom={x.dessin} lang={lang} /></div>
          </li>
        ))}
      </ol>
    </section>

    <section data-theme="chaux" className={s.sol}>
      <div className={s.entete}>
        <h2>{sol.titre[lang]}</h2>
        <div><p className={s.chapo}>{sol.texte[lang]}</p><p>{sol.exemple[lang]}</p></div>
      </div>
      <LigneDeSol lang={lang} />
    </section>

    <section data-theme="chaux" className={s.poche}>
      <img className={`par ${s.fond}`} style={{ '--p': -.12 } as React.CSSProperties} src="/img/projets/form/travers.svg" alt="" width={5400} height={4600} loading="lazy" />
      <Poche lang={lang} />
      <div className={s.texte}>
        <h2>{poche.titre[lang]}</h2>
        <p className={s.chapo}>{poche.texte[lang]}</p>
        <ul>{poche.notes.map(n => <li key={n.fr}>{n[lang]}</li>)}</ul>
      </div>
    </section>

    <section data-theme="chaux" className={s.dessous}>
      <img src="/img/projets/form/coupe.svg" alt="" width={12000} height={4600} loading="lazy" />
      <div className={s.terre}>
        <h2>{dessous.titre[lang]}</h2>
        <p className={s.chapo}>{dessous.texte[lang]}</p>
        <dl>{dessous.liste.map(x => <div key={x.fr[0]}><dt>{x[lang][0]}</dt><dd>{x[lang][1]}</dd></div>)}</dl>
        <div className={s.pesee}>
          <table>
            <thead><tr><th scope="col">{dessous.poids[lang]}</th>{dessous.colonnes[lang].map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{dessous.pesees.map(p => <tr key={p.l.fr}><th scope="row">{p.l[lang]}</th><td>{ko(p.ko[0])}</td><td>{ko(p.ko[1])}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">{dessous.total[lang]}</th><td>{ko(somme(0))}</td><td>{ko(somme(1))}</td></tr></tfoot>
          </table>
          <p>{dessous.note[lang]}</p>
        </div>
        <div className={s.gestes}>
          <Remonter>{dessous.remonter[lang]}</Remonter>
          <a href="/img/projets/form/plan.svg" download="FORM-plan.svg">{dessous.emporter[lang]}</a>
        </div>
      </div>
    </section>
  </>
}
