'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { LIT, RIVIERE, TOUR } from '@/content/marque'
import { trait as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { animer, borner, lisser, melanger } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { demeler } from './trace'
import s from './Trait.module.css'

const DUREE = 6.5, RETOUR = .8, FIN_TOUR = .56
/** Le monogramme se construit sous la main : lignes de construction, droites une à une, puis la goutte qui roule le long de sa courbe en s'élargissant. */
export function Trait({ lang }: { lang: Lang }) {
  const droites = useMemo(() => demeler(TOUR).droites.map(d => (d.match(/-?[\d.]+/g) as string[]).map(Number) as [number, number, number, number]), [])
  const [p, setP] = useState(1), [cercles, setCercles] = useState<[number, number, number][]>([])
  const lit = useRef<SVGPathElement>(null), stop = useRef<(() => void) | null>(null), ou = useRef(1)

  const aller = (v: number) => { ou.current = v; setP(v) }
  const arreter = () => { stop.current?.(); stop.current = null }
  const jouerTout = () => {
    arreter()
    // le dessin se défait d'abord, d'où qu'il soit : jamais de saut
    let defait = false
    stop.current = animer((_, dt) => {
      if (reduit()) { aller(1); return arreter() }
      aller(defait ? Math.min(1, ou.current + dt / DUREE) : Math.max(0, ou.current - dt / RETOUR))
      if (!ou.current) defait = true
      if (defait && ou.current === 1) arreter()
    })
  }
  useEffect(() => {
    const l = lit.current!, L = l.getTotalLength()
    setCercles(Array.from({ length: 23 }, (_, i) => { const u = i / 22, c = l.getPointAtLength(u * L); return [c.x, c.y, melanger(5.8, 10.5, u)] }))
    jouerTout()
    return arreter
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const n = droites.length, a = borner(p / FIN_TOUR) * n, r = borner((p - FIN_TOUR) / (.92 - FIN_TOUR)), plein = lisser(.9, 1, p)
  const goutte = cercles[Math.min(22, Math.round(r * 22))]
  return (
    <section className={s.trait} data-theme="nuit">
      <svg className={s.dessin} viewBox="-14 -8 128 116" aria-hidden="true">
        <g className={s.regle} style={{ opacity: 1 - plein * .72 }}>
          {droites.map(([x, y, u, v], i) => { const k = borner(a - i + 1), L = Math.hypot(u - x, v - y), dx = (u - x) / L * 160 * k, dy = (v - y) / L * 160 * k; return k > 0 && <line key={i} x1={x - dx} y1={y - dy} x2={u + dx} y2={v + dy} /> })}
          {cercles.map(([x, y, q], i) => i / 22 <= r && r > 0 && <circle key={i} cx={x} cy={y} r={q} />)}
        </g>
        <path d={TOUR} className={s.tour} style={{ opacity: plein }} />
        <mask id="lit-trait" maskUnits="userSpaceOnUse" x="38" y="-5" width="80" height="110"><path d={LIT} pathLength={1} fill="none" stroke="#fff" strokeWidth="27" strokeDasharray="1 2" strokeDashoffset={1.02 - r * 1.03} /></mask>
        <path d={RIVIERE} className={s.riviere} mask="url(#lit-trait)" />
        <path ref={lit} d={LIT} className={s.axe} style={{ opacity: 1 - plein }} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - r} />
        <g className={s.aretes}>{droites.map(([x, y, u, v], i) => { const k = borner(a - i); return k > 0 && <line key={i} x1={x} y1={y} x2={melanger(x, u, k)} y2={melanger(y, v, k)} /> })}</g>
        <g className={s.points} style={{ opacity: 1 - plein }}>{droites.map(([x, y], i) => a > i && <rect key={i} x={x - .7} y={y - .7} width="1.4" height="1.4" />)}</g>
        {goutte && r > 0 && r < 1 && <circle className={s.goutte} cx={goutte[0]} cy={goutte[1]} r={goutte[2]} />}
      </svg>
      <div className={s.texte}>
        <h1>{T.titre[lang]}</h1>
        <p className="chapo">{T.chapo[lang]}</p>
      </div>
      <div className={s.reglage}>
        <input type="range" min={0} max={1} step={.005} value={p} aria-label={T.curseur[lang]} aria-valuetext={T.compte[lang].replace('{n}', String(Math.floor(a))).replace('{total}', String(n)).replace('{c}', r >= 1 ? '1' : '0')}
          onPointerDown={arreter} onKeyDown={arreter} onChange={e => { const v = +e.target.value; if (Math.floor(borner(v / FIN_TOUR) * n) !== Math.floor(a)) jouer('pierre'); aller(v) }} />
        <p aria-hidden="true">{T.compte[lang].replace('{n}', String(Math.floor(a))).replace('{total}', String(n)).replace('{c}', r >= 1 ? '1' : '0')}</p>
        <Bouton genre="ligne" icone="rejouer" onClick={jouerTout}>{T.retracer[lang]}</Bouton>
      </div>
    </section>
  )
}
