'use client'
import { useEffect, useRef } from 'react'
import { portes as T } from '@/content/accueil'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { jouer } from '@/lib/son'
import { Lien } from '../Lien'
import { defilerVers } from '../Vie'
import s from './Portes.module.css'

type Goutte = { x: number; y: number; vx: number; vy: number; r: number; vie: number }

/** Une écluse vue d'en bas. En défilant, les vantelles lâchent l'eau, le niveau monte, puis les deux portes s'ouvrent sur les réponses. */
export function Portes({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLElement>(null), toile = useRef<HTMLCanvasElement>(null), quais = useRef<HTMLDivElement>(null)
  const eau = useRef<{ o: Onde; g: Goutte[]; n: number; ouv: number }>(null)
  const reduit = useReduit()
  useEffect(() => { eau.current = { o: new Onde(160, .24, .984, .004), g: [], n: .07, ouv: 0 } }, [])

  useImage(bloc, (t, dt) => {
    const e = eau.current!, c = toile.current!, l = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio)
    if (c.width !== Math.round(l * d) || c.height !== Math.round(h * d)) { c.width = Math.round(l * d); c.height = Math.round(h * d) }
    const p = progression(bloc.current!, 'collant'), but = .07 + .15 * lisser(.02, .28, p) - (l < h ? .16 : .1) * lisser(.4, .75, p) - .14 * lisser(.86, 1, p), o = lisser(.22, .82, p)
    if (e.ouv < .02 && o >= .02) jouer('pierre')
    e.ouv = o; bloc.current!.style.setProperty('--o', o.toFixed(4)); quais.current!.style.pointerEvents = o > .3 ? '' : 'none'
    const flux = borner((but - e.n) * 14); e.n = suivre(e.n, but, 1.6, dt)
    const L = h * (1 - e.n), bouche = [.31, .69]
    for (const b of bouche) if (flux > .04) {
      e.o.toucher(b + (Math.random() - .5) * .07, (Math.random() - .42) * 3.4 * flux, .016)
      for (let k = 0; k < 5 * flux; k++) if (e.g.length < 260) e.g.push({ x: (b + (Math.random() - .5) * .075) * l, y: L + Math.random() * 8, vx: (Math.random() - .5) * 150, vy: -Math.random() * 210 * flux, r: 1 + Math.random() * 3.4, vie: 1 })
    }
    if (o > .02 && o < .96) e.o.toucher(Math.random(), Math.random() * 1.6, .05)
    e.o.pas()

    const g = c.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, l, h)
    // filets d'eau entre les deux portes, tant qu'elles se touchent
    const fuite = 1 - lisser(0, .06, o)
    if (fuite > 0) for (let k = 0; k < 9; k++) {
      const y0 = h * (.16 + ((k * .137) % .56)), sens = k % 2 ? 1 : -1, v = 16 + (k * 37) % 46, vif = (.6 + .4 * Math.sin(t * 7 + k * 2)) * fuite
      for (const [gros, a] of [[7 + k % 4 * 2, .1], [3, .2], [1, .6]]) {
        g.strokeStyle = `rgb(226 243 236 / ${a * vif})`; g.lineWidth = gros; g.beginPath(); g.moveTo(l / 2, y0)
        for (let q = 0; q <= 1; q += .08) g.lineTo(l / 2 + sens * v * Math.sqrt(q) * (1 + .05 * Math.sin(t * 13 + q * 9 + k)), y0 + (L - y0) * q * q)
        g.stroke()
      }
    }
    const y = (u: number) => L - borner(e.o.h[Math.round(borner(u) * (e.o.n - 1))], -22, 30) - Math.sin(u * 14 + t * 1.3) * 2.4 - Math.sin(u * 31 - t * 1.9) * 1.1
    const nappe = g.createLinearGradient(0, L, 0, h); nappe.addColorStop(0, 'rgb(62 122 106 / .82)'); nappe.addColorStop(.35, 'rgb(24 70 60 / .95)'); nappe.addColorStop(1, '#0b2320')
    g.fillStyle = nappe; g.beginPath(); g.moveTo(0, h); for (let k = 0; k <= 160; k++) g.lineTo(k / 160 * l, y(k / 160)); g.lineTo(l, h); g.fill()
    g.strokeStyle = 'rgb(220 240 231 / .7)'; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k <= 160; k++) g.lineTo(k / 160 * l, y(k / 160)); g.stroke()
    g.fillStyle = '#eef7f2'
    e.g = e.g.filter(q => {
      q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt
      const s0 = y(q.x / l); if (q.y > s0 && q.vy > 0) { q.y = s0; q.vy = 0; q.vx *= .94; q.vie -= dt * .9 }
      g.globalAlpha = borner(q.vie) * .75; g.beginPath(); g.ellipse(q.x, q.y, q.r * (q.vy ? 1 : 1.9), q.r * (q.vy ? 1 : .6), 0, 0, 7); g.fill()
      return q.vie > 0
    })
    g.globalAlpha = 1
  }, !reduit)

  /** au clavier, les portes s'ouvrent devant le lien visé */
  const ouvrir = (e: React.FocusEvent) => { const b = bloc.current!; if (!reduit && e.target.matches(':focus-visible') && progression(b, 'collant') < .8) defilerVers(b.offsetTop + (b.offsetHeight - innerHeight) * .84) }

  return (
    <section key={String(reduit)} ref={bloc} className={s.portes} data-theme="chaux" aria-labelledby="portes-titre">
      <div className={s.ecluse}>
        <h2 id="portes-titre" className="vh">{T.titre[lang].join(' ').replace(/\n/g, ' ')}</h2>
        <div ref={quais} className={s.quais} onFocus={ouvrir}>
          {T.cotes.map(c => (
            <div key={c.route} className={s.quai}>
              <h3><Lien vers={c.route}>{c.titre[lang]}</Lien></h3>
              <p>{c.texte[lang]}</p>
              <ul data-n={c.liste.length}>{c.liste.map(([id, nom]) => <li key={id}><Lien vers={c.route} suite={`?${c.cle}=${id}`} trait="nav">{nom[lang]}</Lien></li>)}</ul>
            </div>
          ))}
        </div>
        <div className={s.vantaux} aria-hidden="true">
          {T.titre[lang].map((t, i) => <div key={i} className={i ? s.droite : s.gauche}><i /><b>{t}</b></div>)}
        </div>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
      </div>
    </section>
  )
}
