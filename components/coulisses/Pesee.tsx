'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { coulisses } from '@/content/coulisses'
import type { Lang } from '@/lib/i18n'
import { useImage } from '@/lib/mouvement'
import { Titre } from '../Titre'
import { trier, type Pese } from './peser'
import s from './Pesee.module.css'

const T = coulisses.pesee

/** Ce que cette page a vraiment fait venir, lu dans le navigateur du visiteur. Chaque lot est une assise de pierre, large comme son poids. */
export function Pesee({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLDivElement>(null), [m, setM] = useState<Pese | null>(null), ips = useRef<HTMLElement>(null), c = useRef({ n: 0, t: 0 })
  useEffect(() => {
    let attente: ReturnType<typeof setTimeout>
    const lire = () => { clearTimeout(attente); attente = setTimeout(() => setM(trier(performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')) as PerformanceResourceTiming[], location.host, document.getElementsByTagName('*').length)), 400) }
    const o = new PerformanceObserver(lire); o.observe({ type: 'resource', buffered: true }); lire()
    return () => { clearTimeout(attente); o.disconnect() }
  }, [])
  useImage(bloc, (_, dt) => { const k = c.current; k.n++; k.t += dt; if (k.t > .8) { if (ips.current) ips.current.textContent = String(Math.round(k.n / k.t)); k.n = k.t = 0 } })
  const n = (v: number) => v.toLocaleString(lang), max = Math.max(1, ...(m?.lots.map(l => l.ko) ?? []))
  return (
    <div ref={bloc} className={s.pesee}>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      {m ? <>
        <table className={s.table}>
          <caption className="vh">{T.legende[lang]}</caption>
          <thead className="vh"><tr><th scope="col">{T.quoi[lang]}</th><th scope="col">{T.poids[lang]}</th></tr></thead>
          <tbody>{m.lots.map((l, i) => (
            <tr key={l.cle} style={{ '--l': l.ko / max, '--i': i } as CSSProperties}>
              <th scope="row">{T.lots[l.cle][lang]} <small>{l.n}</small></th>
              <td><i aria-hidden="true" /><b>{n(l.ko)}{'\u00a0'}{lang === 'fr' ? 'ko' : 'KB'}</b></td>
            </tr>))}</tbody>
          <tfoot><tr><th scope="row">{T.total[lang]}</th><td><b>{n(m.total)}{'\u00a0'}{lang === 'fr' ? 'ko' : 'KB'}</b>{m.garde > 0 && <p>{T.cache[lang][0]} {n(m.garde)}{'\u00a0'}{lang === 'fr' ? 'ko' : 'KB'} {T.cache[lang][1]}</p>}</td></tr></tfoot>
        </table>
        <dl className={s.faits}>
          <div><dt>{T.faits.ailleurs[lang]}</dt><dd>{m.ailleurs}</dd></div>
          <div><dt>{T.faits.ips[lang]}</dt><dd ref={ips}>…</dd></div>
          <div><dt>{T.faits.elements[lang]}</dt><dd>{n(m.elements)}</dd></div>
        </dl>
      </> : <p className={s.attente}>{T.attente[lang]}</p>}
    </div>
  )
}
