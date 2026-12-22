import type { Ref } from 'react'
import s from './Volant.module.css'

/** Volant de cuivre : la lumière du cercle reste en place, seuls les rayons et la prise tournent. `--v` : ouverture, 0 à 1, un tour et quart. */
export const Volant = ({ ref }: { ref?: Ref<HTMLSpanElement> }) => (
  <span ref={ref} className={s.volant} aria-hidden="true">
    <svg className={s.rayons} viewBox="-100 -100 200 200">
      {[0, 1, 2, 3, 4].map(k => <g key={k} transform={`rotate(${k * 72})`}>
        <path className={s.ombre} d="M-7 -14C-13 -40 9 -54 -4 -86L8 -86C20 -54 -2 -42 7 -14Z" transform="translate(3 5)" />
        <path className={s.rayon} d="M-7 -14C-13 -40 9 -54 -4 -86L8 -86C20 -54 -2 -42 7 -14Z" /><path className={s.fil} d="M-5 -16C-10 -40 11 -54 -2 -85" />
      </g>)}
    </svg>
    <span className={s.cercle} />
    <svg className={s.rayons} viewBox="-100 -100 200 200">
      {Array.from({ length: 15 }, (_, k) => <path key={k} className={s.cran} d="M-1.500 -99V-82" transform={`rotate(${k * 24 + 12})`} />)}
      <path className={s.repere} d="M-8 -100H8L5 -80H-5Z" />
      <path className={s.moyeu} d="M0 -23L20 -11.500V11.500L0 23L-20 11.500V-11.500Z" /><path className={s.ecrou} d="M0 -12L10.400 -6V6L0 12L-10.400 6V-6Z" />
    </svg>
  </span>
)
