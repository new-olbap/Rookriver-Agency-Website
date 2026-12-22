'use client'
import { useRef, type CSSProperties } from 'react'
import { deroulement as T } from '@/content/sites'
import type { Lang } from '@/lib/i18n'
import { borner, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './Cours.module.css'

/** Le projet descend comme une rivière : elle touche votre rive, puis la nôtre. L'eau avance avec le défilement, et recule avec lui. */
export function Cours({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), n = T.etapes.length, reduit = usePrefs(p => p.reduit)
  useImage(ref, () => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty('--fil', borner((innerHeight * .68 - r.top) / r.height).toFixed(4)) }, !reduit)
  let d = 'M50 0C50 16 8 8 8 28'; for (let i = 0; i < n; i++) d += `C8 ${i * 100 + 54} 92 ${i * 100 + 52} 92 ${i * 100 + 78}` + (i < n - 1 ? `C92 ${i * 100 + 104} 8 ${i * 100 + 102} 8 ${i * 100 + 128}` : `C92 ${i * 100 + 92} 70 ${i * 100 + 92} 70 ${i * 100 + 100}`)
  return (
    <div ref={ref} className={s.cours}>
      <div className={s.rives} aria-hidden="true"><b>{T.vous[lang]}</b><b>{T.nous[lang]}</b></div>
      <svg className={s.lit} viewBox={`0 0 100 ${n * 100}`} preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg><svg className={s.eau} viewBox={`0 0 100 ${n * 100}`} preserveAspectRatio="none" aria-hidden="true"><path d={d} />{[-11, -4, 5, 12].map(x => <path key={x} d={d} style={{ translate: `${x * .16}px`, animationDuration: `${7 + x * .2}s` }} />)}</svg>
      <ol>{T.etapes.map((x, i) => <li key={i} style={{ '--i': i } as CSSProperties}><h3>{x.quand[lang]}</h3><p className={s.vous}><b>{T.vous[lang]}</b> {x.vous[lang]}</p><p className={s.nous}><b>{T.nous[lang]}</b> {x.nous[lang]}</p></li>)}</ol>
    </div>
  )
}
