import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { dirigeant as D } from '@/content/professionnels'
import type { Lang } from '@/lib/i18n'
import s from './Suite.module.css'

/** Deux rives et une rivière qui s'écarte de celui qui travaille. */
export function Dirigeant({ lang }: { lang: Lang }) {
  const x = D.phases.map(p => 50 + (.5 - p.rive) * 32), n = x.length
  const trace = `M${x[0]} 0V68` + x.slice(1).map((v, i) => `C${x[i]} ${i * 100 + 104} ${v} ${i * 100 + 96} ${v} ${i * 100 + 132}V${i * 100 + 168}`).join('') + `V${n * 100}`
  return <Section theme="chaux" className={s.dirigeant}>
    <div className={s.tete}><Titre taille="geant">{D.titre[lang]}</Titre><p className="chapo">{D.chapo[lang]}</p></div>
    <div className={s.rives} style={{ '--a': `${x[0]}%`, '--b': `${x[n - 1]}%` } as React.CSSProperties}>
      <svg viewBox={`0 0 100 ${n * 100}`} preserveAspectRatio="none" aria-hidden="true"><path d={trace} /><path d={trace} /><path d={trace} transform="translate(5)" /></svg>
      <p className={s.cotes} aria-hidden="true"><span>{D.vous[lang]}</span><span>{D.nous[lang]}</span></p>
      <ol>{D.phases.map((p, i) => <li key={p.nom.fr} style={{ '--x': `${x[i]}%` } as React.CSSProperties}><h3>{p.nom[lang]}</h3><p className={s.vous}><strong>{D.vous[lang]}</strong>{p.vous[lang]}</p><p className={s.nous}><strong>{D.nous[lang]}</strong>{p.nous[lang]}</p></li>)}</ol>
    </div>
    <div className={s.questions}>{D.questions.map(q => <div key={q.q.fr}><h3>{q.q[lang]}</h3><div>{q.r[lang].map(r => <p key={r}>{r}</p>)}</div></div>)}</div>
  </Section>
}
