'use client'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { jouer } from '@/lib/son'
import { c } from './dessin'
import s from './enseigne.module.css'

const T = {
  fr: { titre: 'Écrit une fois.\nL’eau fait le reste.', texte: 'Une journée dans un petit atelier de vélos, vécue deux fois : d’abord avec des papiers, puis avec de l’eau.', ouvrir: 'Ouvrir la vanne', fermer: 'Fermer la vanne', geste: 'Tourner', grave: 'OUVRIR',
    h2: 'Voici l’atelier', intro: 'Inès tient le comptoir, Paule le bureau, Sami l’atelier. Camille apporte un vélo dont la roue est voilée. D’abord la journée telle qu’elle se passe : suivez les papiers. Ensuite la même, avec de l’eau dans les tuyaux.' },
  en: { titre: 'Written once.\nWater does the rest.', texte: 'One day in a small bicycle workshop, lived twice: first with paper, then with water.', ouvrir: 'Open the valve', fermer: 'Close the valve', geste: 'Turn', grave: 'OPEN',
    h2: 'Here is the workshop', intro: 'Inès runs the counter, Paule the office, Sami the workshop. Camille brings in a bike with a buckled wheel. First, the day as it usually goes: follow the papers. Then the same day, with water in the pipes.' },
}

/* Les lettres sont des tuyaux coupés : trait d'encre pour la paroi, papier pour le vide, bleu pour l'eau. */
const F = 'M112 562V40M112 110H392M112 309H352', L = 'M500 58V430A78 78 0 0 0 578 508H792', W = 'M1286 58L1372 508L1482 200L1592 508L1678 58'
const ENTONNOIR = 'M60 62V30L-16-62H240L164 30V62'
type Bride = [number, number, number]
const BRIDES: Record<string, Bride[]> = { F: [[112, 566, 0], [396, 110, 90], [352, 309, 90]], L: [[500, 54, 0], [796, 508, 90]], W: [[1285, 54, -10.8], [1679, 54, 10.8]] }
function Brides({ de }: { de: Bride[] }) {
  return <>{de.map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-70-11H70V11H-70Z" fill="var(--papier)" strokeWidth={6} /><path d="M-60-18h13v7h-13zM47-18h13v7h-13zM-60 11h13v7h-13zM47 11h13v7h-13z" fill="var(--encre)" /></g>)}</>
}
/** Une lettre : `eau` dit laquelle des deux surfaces d'eau la remplit. */
function Lettre({ d, nom, clip, x = 0, y = 0 }: { d: string; nom: string; clip: string; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d={d} strokeWidth={106} /><path d={d} stroke="var(--papier)" strokeWidth={82} />
      <g clipPath={`url(#${clip})`}><path d={d} stroke="var(--eau-5)" strokeWidth={82} /><path d={d} stroke="var(--eau-4)" strokeWidth={9} className={s.filet} transform="translate(-20 0)" /><path d={d} stroke="var(--eau-3)" strokeWidth={5} className={s.filet} transform="translate(17 6)" style={{ animationDelay: '-1.1s' }} /></g>
      <Brides de={BRIDES[nom]} />
    </g>
  )
}
/** raccord mince qui enfile les lettres ; [tracé, ordre de mise en eau] */
const Raccord = ({ d, classe }: { d: string; classe?: string }) => <><path d={d} strokeWidth={42} strokeLinejoin="round" /><path d={d} stroke="var(--papier)" strokeWidth={28} strokeLinejoin="round" /><path d={d} stroke="var(--eau-5)" strokeWidth={28} strokeLinejoin="round" pathLength={1} className={classe} /></>

function Mot({ mobile = false }: { mobile?: boolean }) {
  const k = mobile ? 'm' : 'b', dy = mobile ? 620 : 0
  return (
    <svg viewBox={mobile ? '-24 -90 890 1296' : '-20 -90 1786 690'} className={mobile ? s.mobile : s.bureau} fill="none" stroke="var(--encre)" aria-hidden="true">
      <defs><clipPath id={`niveau-${k}`}><path data-niveau={mobile ? 620 : 0} /></clipPath><clipPath id={`plein-${k}`}><path data-surface="" d="M-100-34H900V1400H-100Z" /></clipPath></defs>
      {mobile ? <><Raccord d="M352 309H500" /><Raccord d="M792 508H832V600H20V929H215" /><Raccord d="M215 929H480" classe={s.apresVanne} /></>
        : <><Raccord d="M352 309H985" /><Raccord d="M985 309H1330" classe={s.apresVanne} /></>}
      <path d={ENTONNOIR} fill="var(--papier)" stroke="none" />
      <g clipPath={`url(#plein-${k})`}><path d={ENTONNOIR} fill="var(--eau-5)" stroke="none" /></g>
      <Lettre d={F} nom="F" clip={`plein-${k}`} />
      <path d={ENTONNOIR} strokeWidth={12} /><path d="M-30-66H-4M228-66H254" strokeWidth={14} strokeLinecap="round" />
      <Lettre d={L} nom="L" clip={`plein-${k}`} />
      <Lettre d={W} nom="W" clip={`niveau-${k}`} x={mobile ? -866 : 0} y={dy} />
      {/* corps de vanne, derrière le volant */}
      <g transform={mobile ? 'translate(-770 620)' : undefined} strokeWidth={6}><path d="M905 262h160v94h-160z" fill="var(--papier)" /><path d="M897 244h22v130h-22zM1051 244h22v130h-22z" fill="var(--papier)" /><path d="M892 256h-6M892 362h-6M1084 256h-6M1084 362h-6" strokeWidth={12} strokeLinecap="round" /></g>
    </svg>
  )
}

/** Volant de vanne, au minium. Le mot gravé tourne avec lui. */
function Volant({ grave }: { grave: string }) {
  const M = 'var(--minium)', rayons = Array.from({ length: 5 }, (_, i) => `rotate(${i * 72})`)
  return (
    <svg viewBox="-250 -250 500 500" aria-hidden="true" fill="none" stroke="var(--encre)">
      {rayons.map(t => <path key={t} transform={t} d="M0-30C-34-90 34-130 0-196" strokeWidth={50} />)}
      <circle r={202} strokeWidth={76} /><circle r={202} stroke={M} strokeWidth={56} />
      {rayons.map(t => <path key={t} transform={t} d="M0-30C-34-90 34-130 0-184" stroke={M} strokeWidth={32} />)}
      <circle r={222} stroke="#f7694a" strokeWidth={7} /><circle r={181} stroke="#b22f10" strokeWidth={8} />
      <circle r={56} fill={M} strokeWidth={10} /><path d="M-15-26H15L30 0L15 26H-15L-30 0Z" fill="var(--papier)" strokeWidth={7} /><path d={c(0, 0, 9)} strokeWidth={5} />
      <path id="flow-grave" d="M-190 0A190 190 0 0 1 190 0" stroke="none" /><text className={s.grave} fill="var(--papier)" stroke="none"><textPath href="#flow-grave" startOffset="50%" textAnchor="middle">{grave}</textPath></text>
      <path d="M116-167A203 203 0 0 1 184-84M193-114L185-80L157-100" stroke="var(--papier)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** feuilles volantes : largeur, retard, dérive */
const FEUILLES = Array.from({ length: 9 }, (_, i) => ({ w: [96, 64, 120, 78, 56, 104, 70, 88, 60][i], ph: i / 9, a: [.1, .7, .35, .9, .5, .05, .62, .25, .8][i] }))
const H2O = 40 // points de la surface

export default function Enseigne({ lang }: { lang: Lang }) {
  const F_ = T[lang], reduit = useReduit()
  const racine = useRef<HTMLDivElement>(null), mot = useRef<HTMLDivElement>(null), volant = useRef<HTMLButtonElement>(null), papiers = useRef<HTMLDivElement>(null), conduite = useRef<SVGSVGElement>(null)
  const [ouverte, setOuverte] = useState(false)
  const e = useRef({ angle: 0, but: 0, v: 0, niveau: 0, tete: 0, queue: 0, long: 1, drag: null as null | { a: number; bouge: number }, touchee: false, ouverte: false, onde: new Onde(H2O, .3, .97, .01), surf: new Onde(24, .3, .96, .02), pas: FEUILLES.map(() => 0) })
  const regler = (o: boolean) => { const k = e.current; if (k.ouverte === o) return; k.ouverte = o; k.but = o ? 270 : 0; setOuverte(o); jouer(o ? 'vague' : 'pierre') }

  // le tuyau mince : du bout du W jusqu'à la citerne, un seul tracé en pixels
  useEffect(() => {
    const tracer = () => {
      const R = racine.current!, r = R.getBoundingClientRect(), svg = [...mot.current!.querySelectorAll('svg')].find(x => x.clientWidth && x.parentElement === mot.current)!, b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, u = b.width / vb.width
      const petit = vb.width < 1000, x0 = b.left - r.left + ((petit ? 812 : 1679) - vb.x) * u, y0 = b.top - r.top + ((petit ? 674 : 54) - vb.y) * u, yb = b.bottom - r.top + (petit ? 14 : 26) * Math.max(.5, u), xd = Math.min(r.width - 14, x0 + 78 * u), xg = parseFloat(getComputedStyle(R.parentElement!).getPropertyValue('--citerne')) || r.width * .236, q = Math.min(26, 40 * u + 8)
      const d = `M${x0} ${y0 - 10 * u}V${y0 - 40 * u + q > y0 ? y0 : y0 - 22 * u}Q${x0} ${y0 - 58 * u} ${x0 + q} ${y0 - 58 * u}H${xd - q}Q${xd} ${y0 - 58 * u} ${xd} ${y0 - 58 * u + q}V${yb - q}Q${xd} ${yb} ${xd - q} ${yb}H${xg + q}Q${xg} ${yb} ${xg} ${yb + q}V${r.height}`
      conduite.current!.style.setProperty('--w', `${Math.max(11, 34 * u)}px`)
      conduite.current!.querySelectorAll('path').forEach(p => p.setAttribute('d', d))
      e.current.long = conduite.current!.querySelector('path')!.getTotalLength()
    }
    tracer(); const ro = new ResizeObserver(tracer); ro.observe(racine.current!); document.fonts.ready.then(tracer)
    return () => ro.disconnect()
  }, [])

  useImage(racine, (t, dt) => {
    const k = e.current, haut = -racine.current!.getBoundingClientRect().top / innerHeight
    if (!k.touchee && !k.ouverte && haut > .1) regler(true)
    if (reduit) { k.angle = k.but; k.v = 0 } else if (!k.drag) { k.v += ((k.but - k.angle) * 60 - k.v * 11) * dt; k.angle += k.v * dt }
    volant.current!.style.setProperty('--a', `${(k.angle + (reduit || k.touchee || k.ouverte ? 0 : 7 * Math.max(0, Math.sin(t * 1.1)) ** 8 * Math.sin(t * 22))).toFixed(2)}deg`)
    const debit = borner(k.angle / 270)
    k.niveau = reduit ? (k.ouverte ? 1 : 0) : borner(k.niveau + (debit > .08 ? debit * .62 : -.5) * dt, 0, 1)
    mot.current!.style.setProperty('--passe', lisser(.02, .2, k.niveau).toFixed(3)); mot.current!.style.setProperty('--debit', debit.toFixed(2))
    // surface dans le W : elle ondule tant que l'eau monte
    if (k.niveau > 0 && k.niveau < 1 && Math.random() < dt * 14) k.onde.toucher(Math.random(), 1.6 * debit, .08)
    k.onde.pas()
    mot.current!.querySelectorAll('[data-niveau]').forEach(p => { const y = 566 - 540 * k.niveau; let d = `M1200 1400V${y}`; for (let i = 0; i < H2O; i++) d += `L${1200 + i / (H2O - 1) * 560} ${(y + k.onde.h[i] * 5).toFixed(1)}`; p.setAttribute('d', d + 'V1400z') })
    k.surf.pas()
    mot.current!.querySelectorAll('[data-surface]').forEach(p => { let d = 'M-100 1400V-34'; for (let i = 0; i < 24; i++) d += `L${-20 + i / 23 * 264} ${(-34 + k.surf.h[i] * 6).toFixed(1)}`; p.setAttribute('d', d + 'H900V1400z') })
    // l'eau descend vers l'atelier
    const plein = k.niveau > .985, vit = innerHeight * 1.1 * dt
    if (reduit) { k.tete = plein ? k.long : 0; k.queue = 0 }
    else if (plein) { if (k.queue > 0 && k.tete >= k.long) { k.tete = 0; k.queue = 0 } k.tete = Math.min(k.long, Math.max(k.tete + vit, haut > .1 ? k.tete + (haut + .75) * innerHeight * dt * 1.6 : 0)) }
    else if (k.tete > 0) { k.queue = Math.min(k.long, k.queue + vit); if (k.queue >= k.tete) k.queue = k.tete = 0 }
    const eau = conduite.current!.lastElementChild as SVGPathElement
    eau.style.strokeDasharray = `0 ${k.queue.toFixed(0)} ${(k.tete - k.queue).toFixed(0)} ${k.long + 20}`

    // les feuilles tournoient, puis l'entonnoir les avale
    const boite = mot.current!.getBoundingClientRect(), svg = [...mot.current!.children].find(x => x.clientWidth && x.tagName === 'svg') as SVGSVGElement | undefined
    if (!svg) return
    const vb = svg.viewBox.baseVal, u = boite.width / vb.width, fx = (112 - vb.x) * u, fy = (-50 - vb.y) * u
    FEUILLES.forEach((f, i) => {
      const el = papiers.current!.children[i] as HTMLElement, cycle = reduit ? .16 + f.ph * .5 : (t * (.052 + .03 * debit) + f.ph) % 1, p = cycle < .78 ? cycle / .78 : 1, chute = lisser(.62, 1, p)
      const rx = boite.width * (.34 + .74 * (1 - p) + .1 * Math.sin(f.a * 40 + p * 7)), ry = boite.height * (.2 * f.a - .02) + Math.sin(p * 9 + f.a * 20) * boite.height * .08
      const x = rx + (fx - rx) * chute + Math.sin(chute * Math.PI) * 60 * u, y = ry + (fy + 26 * u - ry) * chute ** 2 - Math.sin(chute * Math.PI) * 120 * u
      const vent = pointeur.actif && !reduit ? Math.exp(-(((pointeur.x - boite.left - x) / 130) ** 2 + ((pointeur.y - boite.top - y) / 130) ** 2)) : 0
      const taille = f.w * Math.max(.46, Math.min(1, boite.width / 1300)) / 100 * (1 - .72 * lisser(.8, 1, p)), op = lisser(0, .06, p) * (1 - lisser(.95, 1, p))
      el.style.transform = `translate3d(${(x + vent * pointeur.vx * 4).toFixed(1)}px, ${(y + vent * pointeur.vy * 4).toFixed(1)}px, 0) rotate3d(${(.4 + f.a).toFixed(2)}, 1, ${(.3 - f.a).toFixed(2)}, ${(reduit ? 24 + f.a * 30 : t * (38 + f.a * 34) + f.a * 360).toFixed(1)}deg) scale(${taille.toFixed(3)})`
      el.style.opacity = op.toFixed(2)
      if (p > .97 && k.pas[i] <= .97 && !reduit) k.surf.toucher(.35 + f.a * .3, 2.2, .12)
      k.pas[i] = p
    })
  })

  const angle = (ev: PointerEvent) => { const r = volant.current!.getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) * 180 / Math.PI }
  const tourner = (ev: PointerEvent) => {
    const k = e.current
    if (ev.type === 'pointerdown') { k.touchee = true; k.drag = { a: angle(ev), bouge: 0 }; volant.current!.setPointerCapture(ev.pointerId) }
    else if (k.drag && ev.type === 'pointermove') {
      const a = angle(ev), d = (a - k.drag.a + 540) % 360 - 180
      k.drag.a = a; k.drag.bouge += Math.abs(d); k.angle = borner(k.angle + d, -20, 300); k.v = d / .016
    } else if (k.drag) { const bouge = k.drag.bouge; k.drag = null; if (bouge > 6) { const o = k.angle > (k.ouverte ? 180 : 70); if (o === k.ouverte) k.but = o ? 270 : 0; else regler(o); k.touchee = true } else k.v = 0; volant.current!.dataset.tourne = bouge > 6 ? '1' : '' }
  }

  return (
    <div ref={racine} className={s.ciel}>
      <svg ref={conduite} className={s.conduite} aria-hidden="true" fill="none"><path stroke="var(--encre)" /><path stroke="var(--papier)" /><path stroke="var(--eau-5)" /></svg>
      <header className={s.enseigne}>
        <div ref={mot} className={s.mot} style={{ viewTransitionName: 'projet' } as CSSProperties}>
          <h1 className="vh">Flow</h1>
          <Mot /><Mot mobile />
          <button ref={volant} className={s.volant} aria-pressed={ouverte} aria-label={ouverte ? F_.fermer : F_.ouvrir} data-curseur={F_.geste} onPointerDown={tourner} onPointerMove={tourner} onPointerUp={tourner} onPointerCancel={tourner}
            onClick={() => { const v = volant.current!; if (v.dataset.tourne) { v.dataset.tourne = ''; return } e.current.touchee = true; regler(!e.current.ouverte) }}><Volant grave={F_.grave} /></button>
          <div ref={papiers} className={s.papiers} aria-hidden="true">{FEUILLES.map((f, i) => <span key={i} data-genre={i % 3} />)}</div>
        </div>
        <div className={s.pied}>
          <p className={s.accroche}>{F_.titre}</p>
          <p className={s.texte}>{F_.texte}</p>
          <p className={s.plaque}>{ui.marqueConcept[lang]}</p>
        </div>
      </header>
      <div className={s.intro}><h2>{F_.h2}</h2><p>{F_.intro}</p></div>
    </div>
  )
}
