'use client'
import { useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { P } from './propos'
import s from './Poche.module.css'

const NEZ = [.4, 7.2, 11.1, 15, 18.9, 22.8, 26.7] // nez des gradins, comme dans modele.py
const LONG = 37.6

/** L'écran de téléphone, en vrai HTML : le plan pivoté, une lame qu'on tire au pouce, et la coupe transversale qui en découle. */
export function Poche({ lang }: { lang: Lang }) {
  const [x, poser] = useState(17), i = Math.max(0, NEZ.findLastIndex(n => x >= n)), z = -.75 * i, sous = 3.2 - z
  const jour = i > 0 && x > NEZ[i] + 1.3 && x < NEZ[i] + 2.6, dehors = x > 34.4
  const m = (v: number) => v.toLocaleString(lang, { minimumFractionDigits: 2 })
  // y va d'ouest en est ; en SVG l'altitude descend
  const r = (a: number, b: number, c: number, d: number) => `M${a} ${-c}H${b}V${-d}H${a}Z`
  const murs = r(-9, 24, -12, z) + r(0, .4, z, 3.95) + r(13.6, 14, z, 3.95) + (dehors ? '' : r(9.6, 9.9, z, 3.2)) + (jour ? r(0, .75, 3.2, 3.55) + r(9.25, 14, 3.2, 3.55) + r(.75, .95, 3.2, 5.3) + r(9.05, 9.25, 3.2, 5.3) + r(.75, 9.25, 5.1, 5.3) : r(0, 14, 3.2, 3.55))
  const rayons = dehors ? 0 : Math.floor((sous - .5) / .372)
  return (
    <div className={s.poche}>
      <div className={s.plan}>
        {['site', 'mobilier', 'structure'].map(n => <img key={n} src={`/img/projets/form/plan-${n}.svg`} alt="" width={12000} height={9000} loading="lazy" />)}
        {P.poche.lieux.map(([v, l]) => <span key={v} style={{ '--x': v } as React.CSSProperties}>{l[lang]}</span>)}
        <input type="range" min={.4} max={LONG} step={.1} value={x} onChange={e => poser(+e.target.value)} aria-label={P.poche.lame[lang]} aria-valuetext={`${m(sous)} m ${P.poche.plafond[lang]}`} />
      </div>
      <div className={s.coupe}>
        <p aria-hidden="true"><b>{m(sous)}</b> m {P.poche.plafond[lang]}</p>
        <svg viewBox="-3.6 -6 21.2 13" aria-hidden="true">
          <g className={s.vu}>
            {Array.from({ length: rayons }, (_, k) => <path key={k} d={`M9.3 ${-2.7 + k * .372}h.3`} />)}
            {!dehors && <path d={`M9.3 -2.7V${-z}M2.1 ${-z - .95}H6.86V${-z}M2.1 ${-z}V${-z - .95}M.4 ${-z - .3}H2`} />}
            {i > 0 && !dehors && <path d={`M10.4 ${-z}v-2.1h2.9v2.1M3 ${-z - .74}h3.2M3.2 ${-z}v-.74M6 ${-z}v-.74`} />}
            {dehors && <path d={`M-3.6 ${-z + .4}H24M4 ${-z + .3}h1.7`} />}
          </g>
          <path className={s.gens} d="M-.2 0L-.13 -.88L-.25 -.92L-.18 -1.36Q-.17 -1.44 -.06 -1.45H.06Q.17 -1.44 .18 -1.36L.25 -.92L.13 -.88L.2 0H.06L0 -.76L-.06 0ZM-.1 -1.6a.1 .115 0 1 1 .2 0a.1 .115 0 1 1 -.2 0Z" transform={`translate(8 ${-z})`} />
          <path className={s.murs} d={murs} />
        </svg>
      </div>
    </div>
  )
}
