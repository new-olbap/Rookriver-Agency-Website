'use client'
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { coulisses } from '@/content/coulisses'
import type { Lang } from '@/lib/i18n'
import { borner, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { jouer } from '@/lib/son'
import { TOUR } from '@/content/marque'
import { Titre } from '../Titre'
import s from './Vague.module.css'

const T = coulisses.vague, SITE = { tension: .22, amorti: .982, rappel: .006 }
type Cle = keyof typeof SITE
const BORNES: Record<Cle, [number, number, number]> = { tension: [.02, .6, .01], amorti: [.93, .998, .001], rappel: [0, .06, .001] }

/** Le vrai solveur du site, réglable. La ligne de code concernée s'allume pendant qu'on règle. */
export function Vague({ lang, code }: { lang: Lang; code: string }) {
  const bloc = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), [r, setR] = useState(SITE), [vu, setVu] = useState<Cle | null>(null), reduit = useReduit()
  const m = useRef({ o: new Onde(190), acc: 0, calme: 9, l: 0, h: 0, d: 1, tour: null as Path2D | null })
  const lignes = useMemo(() => code.trimEnd().split('\n'), [code])
  const change = (k: Cle, v: number) => { setR(a => ({ ...a, [k]: v })); setVu(k); m.current.o[k] = v }

  useImage(bloc, (t, dt) => {
    const M = m.current, C = toile.current!, l = C.clientWidth, h = C.clientHeight, d = Math.min(devicePixelRatio, 2), o = M.o, g = C.getContext('2d')!
    if (l !== M.l || h !== M.h) { M.l = l; M.h = h; M.d = d; C.width = l * d; C.height = h * d }
    M.calme += dt
    if (!reduit && M.calme > 3.2) { M.calme = .6; o.toucher(.18 + .5 * ((t * .37) % 1), 9 + 5 * Math.sin(t), .03) }
    for (M.acc = Math.min(M.acc + dt, .1); M.acc > 1 / 60; M.acc -= 1 / 60) { o.pas(); for (let i = 0; i < o.n; i++) o.h[i] = borner(o.h[i], -h * .42, h * .42) }
    const y0 = h * .52, X = (i: number) => i / (o.n - 1) * l, forme = (dy: number, k: number) => { g.beginPath(); g.moveTo(0, h); for (let i = 0; i < o.n; i++) g.lineTo(X(i), y0 + dy - o.h[i] * k); g.lineTo(l, h); g.fill() }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, l, h)
    g.fillStyle = 'rgb(143 195 177 / .28)'; forme(-9, .6)
    // une vraie tour flotte dessus : elle prend la pente de l'eau
    const q = l < 700 ? .74 : .82, j = Math.round(q * (o.n - 1)), pente = (o.h[j + 5] - o.h[j - 5]) / (X(j + 5) - X(j - 5)), H = Math.min(h * .4, l * .2), e = H / 100
    g.save(); g.translate(X(j), y0 - o.h[j] + H * .16); g.rotate(-Math.atan(pente) * .75); g.scale(e, e); g.translate(-50, -100); g.fillStyle = '#dd8f67'; g.fill(M.tour ??= new Path2D(TOUR)); g.restore()
    const f = g.createLinearGradient(0, y0 - 40, 0, h); f.addColorStop(0, '#2f7e6c'); f.addColorStop(1, '#0b2320'); g.fillStyle = f; forme(0, 1)
    g.strokeStyle = '#d8f1e7'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < o.n; i++) g.lineTo(X(i), y0 - o.h[i]); g.stroke()
  })
  const remuer = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect(), appui = e.type === 'pointerdown', v = appui ? -26 : borner(e.movementY * .5 + Math.abs(e.movementX) * .12, -9, 9)
    m.current.calme = 0; m.current.o.toucher((e.clientX - b.left) / b.width, v, appui ? .035 : .02); if (appui) jouer('goutte', (e.clientX / innerWidth) * 2 - 1)
  }
  return (
    <div ref={bloc} className={s.vague}>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <div className={s.bassin} onPointerMove={remuer} onPointerDown={remuer} data-curseur={T.aide[lang]}><canvas ref={toile} aria-hidden="true" /><p>{T.aide[lang]}</p></div>
      <div className={s.etabli}>
        <form onSubmit={e => e.preventDefault()}>
          {(Object.keys(SITE) as Cle[]).map(k => (
            <label key={k} onPointerEnter={() => setVu(k)} onPointerLeave={() => setVu(null)}>
              <span><b>{T.reglages[k].nom[lang]}</b> {T.reglages[k].dit[lang]}</span><output aria-hidden="true">{r[k].toLocaleString(lang, { minimumFractionDigits: 3 })}</output>
              <input type="range" min={BORNES[k][0]} max={BORNES[k][1]} step={BORNES[k][2]} value={r[k]} onChange={e => change(k, +e.target.value)} onFocus={() => setVu(k)} onBlur={() => setVu(null)} />
            </label>
          ))}
          <button type="button" aria-disabled={r === SITE} onClick={() => { setR(SITE); Object.assign(m.current.o, SITE) }}>{T.remettre[lang]}</button>
        </form>
        <figure>
          <figcaption>{T.fichier[lang]}{lang === 'fr' ? '\u00a0: ' : ': '}<code>lib/onde.ts</code></figcaption>
          <pre tabIndex={0} role="region" aria-label="lib/onde.ts"><code>{lignes.map((x, i) => <span key={i} data-vu={vu && x.includes(`this.${vu}`) ? '' : undefined}>{x || ' '}{'\n'}</span>)}</code></pre>
        </figure>
      </div>
    </div>
  )
}
