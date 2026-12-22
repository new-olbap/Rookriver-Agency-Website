import { useId } from 'react'
import { c } from './dessin'
import s from './enseigne.module.css'

/** Volant de vanne, au minium. Le mot gravé tourne avec lui. */
export function Volant({ grave }: { grave?: string }) {
  const M = 'var(--minium)', id = useId(), rayons = Array.from({ length: 5 }, (_, i) => `rotate(${i * 72})`)
  return (
    <svg viewBox="-250 -250 500 500" aria-hidden="true" fill="none" stroke="var(--encre)">
      {rayons.map(t => <path key={t} transform={t} d="M0-30C-34-90 34-130 0-196" strokeWidth={50} />)}
      <circle r={202} strokeWidth={76} /><circle r={202} stroke={M} strokeWidth={56} />
      {rayons.map(t => <path key={t} transform={t} d="M0-30C-34-90 34-130 0-184" stroke={M} strokeWidth={32} />)}
      <circle r={222} stroke="#f7694a" strokeWidth={7} /><circle r={181} stroke="#b22f10" strokeWidth={8} />
      <circle r={56} fill={M} strokeWidth={10} /><path d="M-15-26H15L30 0L15 26H-15L-30 0Z" fill="var(--papier)" strokeWidth={7} /><path d={c(0, 0, 9)} strokeWidth={5} />
      {grave && <><path id={id} d="M-190 0A190 190 0 0 1 190 0" stroke="none" /><text className={s.grave} fill="var(--papier)" stroke="none"><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{grave}</textPath></text>
      <path d="M116-167A203 203 0 0 1 184-84M193-114L185-80L157-100" stroke="var(--papier)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></>}
    </svg>
  )
}
