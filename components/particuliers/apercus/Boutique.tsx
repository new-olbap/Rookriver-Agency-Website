'use client'
import { useState } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { euros } from '@/lib/prix'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Boutique.module.css'

const T = essais.boutique
/** Trois objets, un panier, une commande qui va jusqu'au bout. Les prix sont ceux de l'exemple, pas les nôtres. */
export default function Boutique({ lang }: { lang: Lang }) {
  const [n, setN] = useState<number[]>([0, 0, 0]), [fini, setFini] = useState(false)
  const total = T.objets.reduce((a, o, i) => a + o.p * n[i], 0), mettre = (i: number, d: number) => { if (fini || (d > 0 && n[i] >= T.objets[i].s)) return; jouer(d > 0 ? 'pierre' : 'goutte'); setN(a => a.map((x, k) => k === i ? x + d : x)) }
  const pris = T.objets.flatMap((o, i) => n[i] ? [{ ...o, i, q: n[i] }] : [])
  return (
    <div className={`${c.cadre} ${s.cadre}`}>
      <header><h3>{T.nom[lang]}</h3><p>{T.sous[lang]}</p></header>
      <ul className={s.rayon}>
        {T.objets.map((o, i) => { const reste = o.s - n[i]; return (
          <li key={o.id}>
            <button type="button" aria-disabled={!reste || fini} onClick={() => mettre(i, 1)} aria-label={T.ajouter[lang].replace('{n}', o.n[lang].toLowerCase())}>
              <img src={`/img/particuliers/${o.id}.avif`} width={480} height={480} alt="" loading="lazy" draggable={false} />
            </button>
            <p><b>{o.n[lang]}</b> {euros(o.p, lang)}<span>{reste ? T.reste[lang].replace('{n}', String(reste)) : T.fini[lang]}</span></p>
          </li>
        ) })}
      </ul>
      <div className={s.panier} aria-live="polite">
        <h4 tabIndex={-1} data-suite="">{T.panier[lang]}</h4>
        {fini ? <div className={s.merci}><p>{T.merci[lang]}</p><p>{T.poster[lang].replace('{liste}', pris.map(o => `${o.q} × ${o.n[lang].toLowerCase()}`).join(', '))}</p><button type="button" className={`${c.bouton} ${c.creux}`} onClick={() => { setN([0, 0, 0]); setFini(false) }}>{T.encore[lang]}</button></div>
          : !pris.length ? <p>{T.vide[lang]}</p> : <>
            <ul>{pris.map(o => <li key={o.id}><span>{o.n[lang]}</span><button type="button" onClick={() => mettre(o.i, -1)} aria-label={T.enlever[lang].replace('{n}', o.n[lang].toLowerCase())}>−</button><b>{o.q}</b><button type="button" aria-disabled={o.q >= o.s} onClick={() => mettre(o.i, 1)} aria-label={T.ajouter[lang].replace('{n}', o.n[lang].toLowerCase())}>+</button><span>{euros(o.p * o.q, lang)}</span></li>)}</ul>
            <p className={s.total}>{T.total[lang]} <b>{euros(total, lang)}</b></p>
            <button type="button" className={c.bouton} onClick={() => { jouer('reussite'); setFini(true) }}>{T.payer[lang]}</button>
          </>}
      </div>
    </div>
  )
}
