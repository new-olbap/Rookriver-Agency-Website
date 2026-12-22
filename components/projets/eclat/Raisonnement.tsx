import type { CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { Fendu } from './Fendu'
import s from './monde.module.css'
import { notes } from './notes'
import { question as q, raisons as r, temps as t } from './textes'

const css = (v: Record<string, string | number>) => v as CSSProperties

export function Question({ lang }: { lang: Lang }) {
  return (
    <section data-theme="ambre-feu" className={`${s.section} ${s.question}`}>
      <div className={s.lames} aria-hidden="true">
      <span className={`${s.lame} par`} style={css({ '--p': -.5, left: '52%', top: '-60%', width: '30%', height: '220%', clipPath: 'polygon(40% 0, 100% 0, 58% 100%, 0 100%)' })} />
      <span className={`${s.lame} par`} style={css({ '--p': .7, left: '66%', top: '-70%', width: '14%', height: '240%', clipPath: 'polygon(62% 0, 100% 0, 30% 100%, 0 100%)' })} />
      </div>
      <Fendu>{q.titre[lang]}</Fendu>
      <div className={s.dit}><p>{q.a[lang]}</p><p>{q.b[lang]}</p><p>{q.c[lang]}</p></div>
    </section>
  )
}

export function Temps({ lang }: { lang: Lang }) {
  return (
    <section data-theme="ambre-clair" className={`${s.section} ${s.temps} ${s.biais}`}>
      <header><Fendu>{t.titre[lang]}</Fendu><p>{t.intro[lang]}</p></header>
      <ol className={s.plaques}>
        {notes.map((n, i) => (
          <li key={i} className={`${s.plaque} ${s.ambre} par`} style={css({ '--d': [1.9, 4.4, 13][i], '--p': [.16, -.06, .1][i] })}>
            <h3>{n.nom[lang]}</h3>
            <p className={s.quand}>{n.quand[lang][0].toUpperCase() + n.quand[lang].slice(1)}</p>
            <p className={s.matieres}>{n.matieres[lang][0].toUpperCase() + n.matieres[lang].slice(1)}.</p>
            <p className={s.phrase}>{n.phrase[lang]}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

const N = 40, FIN = 30, ep = (x: number) => .4 + (FIN - .4) * x ** 1.5 // épaisseur du coin d'ambre, de gauche à droite
export function Raisons({ lang }: { lang: Lang }) {
  return (
    <section data-theme="ambre-miel" className={`${s.section} ${s.raisons} ${s.biaisDroit}`}>
      <div className={`${s.raison} ${s.lettre}`}>
        <Fendu decor className={s.demo}>{r.lettre.mot[lang]}</Fendu>
        <div><h3>{r.lettre.titre[lang]}</h3><p>{r.lettre.texte[lang]}</p></div>
      </div>
      <div className={`${s.raison} ${s.couleur}`}>
        <div className={s.coin}>
          <div aria-hidden="true">{Array.from({ length: N }, (_, i) => <i key={i} className={s.ambre} style={css({ '--d': ep((i + .5) / N).toFixed(2) })} />)}</div>
          <ul>{r.couleur.reperes.map(p => <li key={p.d} style={css({ '--x': (((p.d - .4) / (FIN - .4)) ** (1 / 1.5)).toFixed(3) })}>{p[lang]} <br />{p.d.toLocaleString(lang)} cm</li>)}</ul>
        </div>
        <div><h3>{r.couleur.titre[lang]}</h3><p>{r.couleur.texte[lang]}</p></div>
      </div>
      <div className={`${s.raison} ${s.geste}`}>
        <div><h3>{r.geste.titre[lang]}</h3><p>{r.geste.texte[lang]}</p></div>
        <ul className={s.allures}>{notes.map((n, i) => <li key={i} style={css({ '--v': ['1.7s', '4.1s', '10s'][i], '--k': i })}><i className={s.ambre} style={css({ '--d': n.dens * 1.6 })} /><b>{n.nom[lang]}</b></li>)}</ul>
      </div>
    </section>
  )
}
