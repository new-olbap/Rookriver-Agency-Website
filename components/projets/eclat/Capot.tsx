import type { Lang } from '@/lib/i18n'
import { Fendu } from './Fendu'
import flacon from './flacon.json'
import { pente } from './lentille'
import s from './monde.module.css'
import { R, suivreRayon } from './tache'
import { capot as t } from './textes'

const f1 = (v: number) => v.toFixed(2)
/** De vrais rayons : la lampe, deux déviations dans le verre, la table. x = profondeur, y = hauteur (cm). */
function rayons() {
  const S = [0, 12, -11] as const, a = 2.1, n = 34
  return Array.from({ length: n }, (_, i) => {
    const y = 2.4 + 4.1 * (i + .5) / n, cible = 4.4 + 7.6 * ((i * 13) % n) / (n - 1), [p, q] = pente(0, y, a, S, 0, cible) // les facettes sont mélangées, comme sur le flacon
    return suivreRayon(S, a, 0, y, p, q) ? `M${S[2]} ${-S[1]}L${-a} ${f1(-y)}L${a} ${f1(-R[1])}L${f1(R[3])} 0` : ''
  })
}
export function Capot({ lang, faits }: { lang: Lang; faits: { t: string; d: string }[] }) {
  const c = flacon.cavite, k = Math.sqrt(1 - ((flacon.niveau - c.y) / c.h) ** 2) * c.k, x = f1(c.z * Math.min(1, k))
  const cavite = `M0 ${-(c.y - c.h)}C-1.1 ${-(c.y - c.h)} -1.4 -2.6 -1.4 -3.4V-6.1C-1.4 -6.9 -1.1 -7.65 0 -7.65S1.4 -6.9 1.4 -6.1V-3.4C1.4 -2.6 1.1 ${-(c.y - c.h)} 0 ${-(c.y - c.h)}Z`
  return (
    <section data-theme="ambre-nuit" className={`${s.section} ${s.capot} ${s.biais}`}>
      <header><Fendu>{t.titre[lang]}</Fendu><p>{t.intro[lang]}</p></header>
      <svg className={s.coupe} viewBox="-14 -13.4 31 14.4" role="img" aria-label={t.coupe[lang]} fill="none" stroke="#f8edd0" strokeWidth=".05" strokeLinejoin="round">
        <defs><clipPath id="eclat-liq"><path d={cavite} /></clipPath></defs>
        <path d="M-14 0H17" />
        <path d="M-1.72 0H1.72L2.1 -.5V-7.1L1.35 -8.4H-1.35L-2.1 -7.1V-.5Z" fill="#f0dba4" fillOpacity=".1" />
        <rect x="-1.4" y={-flacon.niveau} width="2.8" height="6" fill="#c07a19" fillOpacity=".75" stroke="none" clipPath="url(#eclat-liq)" /><path d={cavite} /><path d={`M-${x} ${-flacon.niveau}H${x}`} />
        <path d="M-1.4 -8.96V-10.6L1.4 -11.9V-8.96ZM-1.2 -8.4V-8.96M1.2 -8.4V-8.96" fill="#f0dba4" fillOpacity=".16" />
        <g stroke="#ffd98a" strokeWidth=".035" strokeOpacity=".7">{rayons().map((d, i) => <path key={i} d={d} />)}</g>
        <circle cx="-11" cy="-12" r=".5" fill="#fff8e6" stroke="none" />
        <path d="M4.4 .28H12" stroke="#ffd98a" strokeWidth=".16" />
      </svg>
      <dl className={s.faits}>{faits.map(x => <div key={x.t}><dt>{x.t}</dt><dd>{x.d}</dd></div>)}</dl>
    </section>
  )
}
