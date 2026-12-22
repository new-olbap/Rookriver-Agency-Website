'use client'
import { useEffect, useState } from 'react'
import { confidentialite as T } from '@/content/legal'
import type { Lang } from '@/lib/i18n'
import { Traces } from '../Traces'
import s from './Traces.module.css'

/** Montre au visiteur, mot pour mot, ce que le site garde dans son navigateur. */
export function Notes({ lang }: { lang: Lang }) {
  const [v, setV] = useState<Record<string, string | null>>({}), A = T.appareil
  useEffect(() => {
    const lire = () => { try { setV(Object.fromEntries(A.notes.map(n => [n.cle, localStorage.getItem(n.cle)]))) } catch { /* stockage refusé : rien n'est gardé, l'écran le dit */ } }
    lire(); const i = setInterval(lire, 1500); addEventListener('rr-effacer', lire)
    return () => { clearInterval(i); removeEventListener('rr-effacer', lire) }
  }, [A.notes])
  return <>
    <ul className={s.notes}>
      {A.notes.map(n => {
        const x = v[n.cle]
        return (
          <li key={n.cle} data-pleine={x ? '' : undefined}>
            <h3>{n.nom[lang]}</h3>
            <p>{n.quoi[lang]}</p>
            <p className={s.etat}>{x ? A.garde[lang].replace('{n}', String(new Blob([x]).size)) : A.rien[lang]}</p>
            {x && <details><summary>{A.voir[lang]}</summary><pre tabIndex={0}>{(() => { try { return JSON.stringify(JSON.parse(x), null, 1).replace(/[{}"[\],]/g, '').replace(/\n\s*\n/g, '\n').trim() } catch { return x } })()}</pre></details>}
          </li>
        )
      })}
    </ul>
    <Traces />
  </>
}
