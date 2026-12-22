'use client'
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Lang, L } from '@/lib/i18n'
import { borner, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { P } from './propos'
import s from './LigneDeSol.module.css'

/* dessin en mètres, altitude vers le haut */
const boite = (x: number, z: number, l: number, h: number) => `M${x} ${-z}h${l}v${-h}h${-l}z`
const ligne = (...p: number[]) => p.reduce((d, v, i) => d + (i % 2 ? `${-v} ` : `${i ? 'L' : 'M'}${v} `), '')
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')

type Batiment = { nom: L; usage: L; l: number; h: number; fort: string; moyen: string; fin: string; gens: number[] }
const BATIMENTS: Batiment[] = [
  { nom: { fr: 'Affût du guetteur', en: 'Lookout hut' }, usage: { fr: 'observer les oiseaux', en: 'bird watching' }, l: 5, h: 7.1, gens: [5.6],
    fort: boite(.4, 3.4, 4.2, 2.8) + ligne(0, 6.2, 5, 6.9, 5, 7.1, 0, 6.4, 0, 6.2) + boite(.7, 0, .18, 3.4) + boite(4.1, 0, .18, 3.4),
    moyen: boite(1, 4.7, 3, .55) + ligne(.8, .2, 4.2, 3.3) + ligne(4.2, .2, .8, 3.3) + ligne(2.2, 0, 2.2, 3.4) + ligne(2.8, 0, 2.8, 3.4),
    fin: serie(27, i => ligne(.55 + i * .15, 3.4, .55 + i * .15, i > 2 && i < 23 ? 4.7 : 6.2)) + serie(20, i => ligne(1.05 + i * .15, 5.25, 1.05 + i * .15, 6.2)) + serie(11, i => ligne(2.2, .3 + i * .3, 2.8, .3 + i * .3)) },
  { nom: { fr: 'Maison du passeur', en: 'Ferryman’s house' }, usage: { fr: 'habiter à deux', en: 'home for two' }, l: 9, h: 7.4, gens: [1.7, 9.6],
    fort: ligne(.4, 0, .4, 3.4, 0, 3.1, 0, 3.4, 4.5, 6.9, 9, 3.4, 9, 3.1, 8.6, 3.4, 8.6, 0) + boite(6.3, 5.5, .7, 1.9),
    moyen: boite(4, 0, 1, 2.15) + boite(1.2, 1, 1.5, 1.2) + boite(6.2, .4, 1.6, 1.8) + boite(3.7, 3.6, 1.6, 1.3) + ligne(.4, 3.4, 4.5, 6.6, 8.6, 3.4),
    fin: serie(16, i => ligne(.4, .2 + i * .2, i > 1 && i < 11 ? 1.2 : 4, .2 + i * .2)) + serie(16, i => ligne(5, .2 + i * .2, i > 0 && i < 10 ? 6.2 : 8.6, .2 + i * .2)) + ligne(1.95, 1, 1.95, 2.2) + ligne(1.2, 1.6, 2.7, 1.6) + ligne(7, .4, 7, 2.2) + ligne(4.5, 3.6, 4.5, 4.9) + serie(5, i => ligne(4.12 + i * .19, .1, 4.12 + i * .19, 2.05)) + serie(4, i => ligne(6.3, 5.9 + i * .4, 7, 5.9 + i * .4)) },
  { nom: { fr: 'Bibliothèque en pente', en: 'Library on a slope' }, usage: { fr: 'lire en descendant', en: 'reading your way down' }, l: 14, h: 8.45, gens: [4.1, 9, 15],
    fort: boite(0, 0, 14, 8.45) + boite(.4, 0, 9.2, 7.7) + ligne(0, 8.05, 14, 8.05),
    moyen: serie(6, i => ligne(1.71 + i * 1.314, 0, 1.71 + i * 1.314, 7.7)) + ligne(.4, 2.5, 9.6, 2.5) + ligne(.4, 5.12, 9.6, 5.12) + boite(10.6, .9, 2.4, 1.4) + boite(3.76, 0, 2.48, 2.44),
    fin: serie(6, i => ligne(2.2, .75 * (i + 1), 6.8, .75 * (i + 1))) + serie(17, i => ligne(8.7, .5 + i * .4, 9.6, .5 + i * .4)) + serie(26, i => ligne(8.72 + (i * 37 % 86) / 100, .5 + (i % 17) * .4, 8.72 + (i * 37 % 86) / 100, .8 + (i % 17) * .4)) + serie(20, i => ligne(10 + (i % 5) * .9, .4 + Math.floor(i / 5) * 2.05, 10 + (i % 5) * .9, .46 + Math.floor(i / 5) * 2.05)) + serie(9, i => ligne(-.34 * (i + 1), -.001, 0, -.001)) },
  { nom: { fr: 'Halle aux six voûtes', en: 'Six-vault market hall' }, usage: { fr: 'le marché du samedi', en: 'Saturday market' }, l: 42, h: 8.6, gens: [5, 9.3, 12.2, 20.4, 26, 27, 33.8, 37],
    fort: serie(6, i => `M${i * 7} -5.2q3.5 -6 7 0M${i * 7 + .15} -5.4q3.35 -5.6 6.7 0`) + serie(7, i => boite(i * 7 - .15, 0, .3, 5.2)) + ligne(-.4, 5.2, 42.4, 5.2),
    moyen: serie(6, i => ligne(i * 7 + .15, 4.8, i * 7 + 6.85, 4.8) + boite(i * 7 + 1.1, 0, 2.1, .95) + boite(i * 7 + 4, 0, 2, .95) + ligne(i * 7 + .8, 2.3, i * 7 + 1.5, 2.8, i * 7 + 5.6, 2.8, i * 7 + 6.3, 2.3, i * 7 + .8, 2.3)),
    fin: serie(6, i => serie(6, k => ligne(i * 7 + k + 1, 5.2, i * 7 + k + 1, 5.2 + 12 * (k + 1) / 7 * (1 - (k + 1) / 7) - .1)) + serie(12, k => ligne(i * 7 + .9 + k * .45, 2.3, i * 7 + 1.55 + k * .37, 2.8)) + serie(6, k => boite(i * 7 + 1.2 + k * .32, .95, .26, .16) + boite(i * 7 + 4.1 + k * .3, .95, .24, .22)) + ligne(i * 7 + 1.2, .95, i * 7 + 1.2, 2.3) + ligne(i * 7 + 5.9, .95, i * 7 + 5.9, 2.3)) },
  { nom: { fr: 'Belvédère', en: 'Belvedere' }, usage: { fr: 'voir la rivière en entier', en: 'seeing the whole river' }, l: 6.4, h: 21.2, gens: [7.2],
    fort: ligne(.6, 0, 1.1, 18, 5.3, 18, 5.8, 0) + boite(0, 18, 6.4, .3) + ligne(.1, 18.3, .1, 19.4, 6.3, 19.4, 6.3, 18.3) + ligne(0, 21, 3.2, 21.2, 6.4, 21) + boite(.9, 18.3, .12, 2.7) + boite(5.4, 18.3, .12, 2.7),
    moyen: serie(6, i => { const a = .6 + i * .083, b = 5.8 - i * .083; return ligne(a, i * 3, b - .083, i * 3 + 3) + ligne(b, i * 3, a + .083, i * 3 + 3) + ligne(a, i * 3, b, i * 3) }),
    fin: serie(12, k => serie(9, i => { const x = k % 2 ? 4.4 - i * .28 : 1.9 + i * .28, z = k * 1.5 + i * .165; return `M${x} ${-z}v-.165h${k % 2 ? -.28 : .28}` })) + serie(39, i => ligne(.2 + i * .157, 18.3, .2 + i * .157, 19.4)) },
  { nom: { fr: 'Passerelle', en: 'Footbridge' }, usage: { fr: 'passer d’une rive à l’autre', en: 'from one bank to the other' }, l: 48, h: 5.2, gens: [8, 9, 21.5, 30, 39.4],
    fort: boite(0, 1.6, 48, .35) + ligne(3, 1.95, 6, 5.2, 42, 5.2, 45, 1.95) + boite(1.2, 0, 1.6, 1.6) + boite(45.2, 0, 1.6, 1.6),
    moyen: serie(13, i => ligne(6 + i * 3, 1.95, 6 + i * 3, 5.2)) + serie(12, i => i < 6 ? ligne(6 + i * 3, 5.2, 9 + i * 3, 1.95) : ligne(6 + i * 3, 1.95, 9 + i * 3, 5.2)) + ligne(0, 3.05, 48, 3.05),
    fin: serie(160, i => ligne(.15 + i * .3, 1.95, .15 + i * .3, 3.05)) + serie(9, i => ligne(5 + i * 4.4, -.35, 7.6 + i * 4.4, -.35)) },
]
const CORPS = 'M-.2 0L-.13 -.88L-.25 -.92L-.18 -1.36Q-.17 -1.44 -.06 -1.45H.06Q.17 -1.44 .18 -1.36L.25 -.92L.13 -.88L.2 0H.06L0 -.76L-.06 0ZM-.1 -1.6a.1 .115 0 1 1 .2 0a.1 .115 0 1 1 -.2 0Z'

const PX = 96 / .0254 // pixels CSS par mètre : à 1:100, un mètre mesure un centimètre
const MIN = 60, MAX = 500, versN = (v: number) => MAX * (MIN / MAX) ** v, versV = (n: number) => Math.log(n / MAX) / Math.log(MIN / MAX)

/** L'index des projets : des façades posées sur la même ligne de sol, à une échelle qu'on règle. */
export function LigneDeSol({ lang }: { lang: Lang }) {
  const bande = useRef<HTMLDivElement>(null), curseur = useRef<HTMLInputElement>(null), sortie = useRef<HTMLOutputElement>(null)
  const e = useRef({ k: 0, but: PX / 150, vers: -1, x: 0, prise: false, bouge: 0 }), [choisi, choisir] = useState(-1)
  const fixe = usePrefs(p => p.reduit)
  const place = (i: number) => bande.current!.querySelectorAll<HTMLElement>('[data-bat]')[i]

  useImage(bande, (_, dt) => {
    const b = bande.current!, q = e.current, avant = q.k
    q.k = !avant || fixe ? q.but : suivre(avant, q.but, 7, dt)
    const loin = Math.abs(q.k - avant) > .004, milieu = (b.scrollLeft + b.clientWidth / 2) / b.scrollWidth
    if (loin) {
      b.style.setProperty('--k', q.k.toFixed(3))
      if (avant && q.vers < 0) b.scrollLeft = milieu * b.scrollWidth - b.clientWidth / 2
      const n = PX / q.k; sortie.current!.textContent = `1:${Math.round(n / 5) * 5}`; curseur.current!.setAttribute('aria-valuetext', sortie.current!.textContent)
      if (document.activeElement !== curseur.current) curseur.current!.value = String(versV(n))
    }
    if (q.vers >= 0) {
      const o = place(q.vers), but = o.offsetLeft + o.offsetWidth / 2 - b.clientWidth / 2, max = b.scrollWidth - b.clientWidth, x = borner(but, 0, max)
      b.scrollLeft = fixe ? x : suivre(b.scrollLeft, x, 8, dt)
      if (!loin && Math.abs(b.scrollLeft - x) < 2) q.vers = -1
    }
    return loin || q.vers >= 0
  })
  const viser = (i: number) => {
    const b = bande.current!, q = e.current, o = BATIMENTS[i]; choisir(i); q.vers = i
    q.but = borner(Math.min(b.clientWidth * .72 / o.l, (b.clientHeight - 170) * .82 / o.h), PX / MAX, PX / MIN)
  }
  const glisse = (v: PointerEvent<HTMLDivElement>) => { const q = e.current; if (q.prise) { bande.current!.scrollLeft -= v.clientX - q.x; q.bouge += Math.abs(v.clientX - q.x); q.x = v.clientX } }

  return (
    <div className={s.boite}>
      <div className={s.reglage}>
        <label htmlFor="form-echelle">{P.sol.echelle[lang]}</label>
        <output ref={sortie} htmlFor="form-echelle" aria-live="off">1:150</output>
        <input ref={curseur} id="form-echelle" type="range" min={0} max={1} step={.01} defaultValue={versV(150)} onChange={x => { e.current.vers = -1; e.current.but = PX / versN(+x.target.value); choisir(-1) }} />
      </div>
      <div ref={bande} className={s.bande} tabIndex={0} role="group" aria-label={P.sol.ligne[lang]} data-curseur={P.sol.glisser[lang]} style={{ '--k': PX / 150 } as CSSProperties}
        onPointerDown={v => { e.current.bouge = 0; if (v.pointerType === 'mouse') { e.current.prise = true; e.current.x = v.clientX; e.current.vers = -1 } }} onPointerMove={glisse} onPointerUp={() => { e.current.prise = false }} onPointerLeave={() => { e.current.prise = false }} onWheel={() => { e.current.vers = -1 }} onTouchStart={() => { e.current.vers = -1 }}>
        <ul>
          {BATIMENTS.map((b, i) => (
            <li key={b.l} data-bat data-choisi={choisi === i ? '' : undefined} style={{ '--l': b.l, '--h': b.h } as CSSProperties}>
              <svg viewBox={`0 ${-b.h} ${b.l} ${b.h}`} aria-hidden="true">
                <path className={s.fin} d={b.fin} /><path className={s.moyen} d={b.moyen} /><path className={s.fort} d={b.fort} />
                {b.gens.map((x, k) => <path key={x} className={s.gens} d={CORPS} transform={`translate(${x} ${b.l === 48 && x > 3 && x < 45 ? -1.95 : 0}) scale(${k % 3 === 1 ? '-.94 .94' : 1})`} />)}
              </svg>
              <button type="button" aria-current={choisi === i || undefined} onClick={v => { if (!v.detail || e.current.bouge < 6) viser(i) }}><b>{b.nom[lang]}</b><span>{b.h.toLocaleString(lang, { minimumFractionDigits: 2 })}&nbsp;m {P.sol.haut[lang]}, {b.usage[lang]}</span></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
