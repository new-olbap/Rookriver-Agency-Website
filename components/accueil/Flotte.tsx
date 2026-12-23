'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { flotte as T } from '@/content/accueil'
import { marque, projets } from '@/content/projets'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille, quandPolices, pointeur, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { jouer } from '@/lib/son'
import { Bouton } from '../Bouton'
import { LigneEau } from '../Eau'
import { Lien } from '../Lien'
import { apercus } from '../projets'
import { Titre } from '../Titre'
import { defilerVers } from '../Vie'
import { Poupe, Proue } from './Coque'
import { pieu, rangee } from './rive'
import s from './Flotte.module.css'
import { nommer } from '@/lib/navigation'

/** Largeur et hauteur de la cargaison de chaque péniche, en centièmes de hauteur d'écran. */
const TAILLES: Record<string, [number, number]> = { majstock: [106, 52], penelope: [86, 56], eclat: [66, 57], orbit: [104, 50], 'maison-aube': [90, 55], form: [112, 52], velocity: [122, 46], flow: [102, 52], individual: [68, 56] }
const PAS = 14
type Decor = { l: number; h: number; d: number; L: number; plans: { c: HTMLCanvasElement; v: number; l: number; h: number }[]; pieu: HTMLCanvasElement }
type Monde = { onde: Onde; tx: number; avant: number; barges: { el: HTMLElement; g: number; l: number; y: number; a: number; e: number; survol: boolean }[]; decor: Decor | null; py: number }

export function Flotte({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), piste = useRef<HTMLDivElement>(null), notes = useRef<HTMLDivElement>(null), fond = useRef<HTMLCanvasElement>(null), devant = useRef<HTMLCanvasElement>(null)
  const monde = useRef<Monde>(null)
  const [colle, setColle] = useState(false), [vues, setVues] = useState('')
  const reduit = useReduit()

  useEffect(() => {
    const large = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)')
    const mesurer = () => {
      const S = scene.current!, P = piste.current!, l = S.clientWidth, h = S.clientHeight, c = large.matches && !reduit
      setColle(c)
      bloc.current!.style.height = c ? `${h + P.scrollWidth - l}px` : ''
      const m = monde.current, barges = [...P.querySelectorAll<HTMLElement>('article')].map((el, i) => ({ el, g: el.offsetLeft, l: el.offsetWidth, y: 0, a: 0, e: 0, survol: m?.barges[i]?.survol ?? false }))
      const d = Math.min(2, devicePixelRatio), H = h * .8, L = h * Number(getComputedStyle(S).getPropertyValue('--eau')) / 100, dl = Math.max(1200, l * 1.15)
      const decor = m?.decor?.l === l && m.decor.h === h ? m.decor : { l, h, d, L, pieu: pieu(h * 1.1, Math.min(1.5, d)), plans: [
        { c: rangee(dl, H, d, { couleur: '#2f6257', brume: '#4c8072', ecart: h * .055, haut: h * .2, graine: 3, lueur: '#8fc3b1', tour: dl * .7 }), v: .07, l: dl, h: H },
        { c: rangee(dl, H, d, { couleur: '#1b463d', brume: '#3a6b5f', ecart: h * .13, haut: h * .36, graine: 11, lueur: '#7fb5a3' }), v: .16, l: dl, h: H },
        { c: rangee(dl, H, d, { couleur: '#0c2a25', brume: '#1d483f', ecart: h * .34, haut: h * .62, graine: 29, lueur: '#5f9d8c' }), v: .34, l: dl, h: H },
      ] }
      monde.current = { onde: new Onde(Math.ceil((P.scrollWidth + 2 * l) / PAS), .24, .986, .0022), tx: m?.tx ?? 0, avant: m?.avant ?? 0, barges, decor, py: 0 }
      for (const k of [fond.current!, devant.current!]) { k.width = Math.round(l * d); k.height = Math.round(h * d) }
    }
    mesurer()
    const ro = observerTaille(mesurer); ro.observe(scene.current!); large.addEventListener('change', mesurer)
    quandPolices(scene.current!, mesurer)
    return () => { ro.disconnect(); large.removeEventListener('change', mesurer) }
  }, [reduit, colle]) // `colle` change la largeur du quai : on remesure une fois la nouvelle mise en page posée

  useImage(bloc, (temps, dt) => {
    const m = monde.current, D = m?.decor
    if (!m || !D) return
    const { l, h, d, L } = D, t = reduit ? 0 : temps, o = m.onde
    const p = colle ? progression(bloc.current!, 'collant') : 0
    m.tx = colle ? (piste.current!.scrollWidth - l) * p : piste.current!.scrollLeft
    const v = m.tx - m.avant; m.avant = m.tx
    if (colle) piste.current!.style.transform = `translate3d(${-m.tx.toFixed(1)}px,0,0)`
    notes.current!.style.transform = `translate3d(${-m.tx.toFixed(1)}px,0,0)`

    // l'eau vit dans le monde : on la traverse, elle ne nous suit pas
    const x = (e: number) => (e + l) / PAS / (o.n - 1), houle = (e: number) => Math.sin(e * .0042 + t * .85) * h * .0062 + Math.sin(e * .0113 - t * 1.3) * h * .0026
    const eau = (e: number) => houle(e) - o.h[borner(Math.round((e + l) / PAS), 0, o.n - 1)]
    if (!reduit) {
      if (Math.abs(v) > 1.5) o.toucher(x(m.tx + l * (v > 0 ? .86 : .14)), borner(v * .035, -2.2, 2.2), 9 / o.n)
      const S = scene.current!.getBoundingClientRect(), py = pointeur.y - S.top - L
      if (m.py && Math.sign(py) !== Math.sign(m.py) && Math.abs(py - m.py) < 300) { o.toucher(x(m.tx + pointeur.x - S.left), Math.sign(m.py - py) * Math.min(9, 2 + Math.abs(pointeur.vy) * .25), 3 / o.n); jouer('goutte', pointeur.nx) }
      m.py = py
      o.pas()
    }
    const vu: number[] = []
    m.barges.forEach((b, i) => {
      const e = b.g - m.tx
      if (e > l * 1.6 || e + b.l < -l * .6) return
      vu.push(e + b.l * .62 > 0 && e + b.l * .38 < l ? i : -i - 1)
      const g = eau(b.g + b.l * .14), q = eau(b.g + b.l * .86)
      b.e = suivre(b.e, b.survol ? h * .011 : 0, 5, dt)
      b.y = suivre(b.y, (g + q) / 2 + b.e, 5, dt); b.a = suivre(b.a, borner(Math.atan2(q - g, b.l * .72) * .8, -.035, .035), 4, dt)
      b.el.style.transform = `translateY(${b.y.toFixed(2)}px) rotate(${b.a.toFixed(5)}rad)`
    })
    const cle = vu.join(); if (cle !== vues) setVues(cle)

    // derrière : le ciel, trois rangées de peupliers à trois vitesses, leur reflet
    const F = fond.current!.getContext('2d')!; F.setTransform(d, 0, 0, d, 0, 0)
    const ciel = F.createLinearGradient(0, 0, 0, L); ciel.addColorStop(0, '#0b2320'); ciel.addColorStop(.55, '#2b5c51'); ciel.addColorStop(1, '#86b5a3')
    const R = L - h * .035
    F.fillStyle = ciel; F.fillRect(0, 0, l, h)
    const lx = l * .74 - m.tx * .025, ly = h * .2, halo = F.createRadialGradient(lx, ly, h * .03, lx, ly, h * .75); halo.addColorStop(0, 'rgb(222 240 222 / .5)'); halo.addColorStop(.12, 'rgb(190 222 204 / .24)'); halo.addColorStop(1, 'rgb(190 222 204 / 0)')
    F.fillStyle = halo; F.fillRect(0, 0, l, R)
    F.fillStyle = '#eef5e4'; F.beginPath(); F.arc(lx, ly, h * .034, 0, 7); F.fill()
    F.fillStyle = '#3f7567'; F.fillRect(0, R, l, h - R)
    D.plans.forEach((q, k) => {
      const dec = -((m.tx * q.v) % q.l), base = R + k * h * .006
      for (let a = dec; a < l; a += q.l) {
        F.drawImage(q.c, a, base - q.h, q.l, q.h)
        F.save(); F.globalAlpha = .34; F.translate(a, base * 2); F.scale(1, -1); F.drawImage(q.c, 0, base - q.h, q.l, q.h); F.restore()
      }
      const brume = F.createLinearGradient(0, base - h * .16, 0, base); brume.addColorStop(0, 'rgb(150 194 178 / 0)'); brume.addColorStop(1, `rgb(150 194 178 / ${.42 - k * .13})`)
      F.fillStyle = brume; F.fillRect(0, base - h * .16, l, h * .16)
    })

    // devant : l'eau du premier plan, les reflets des coques, les pieux
    const G = devant.current!.getContext('2d')!; G.setTransform(d, 0, 0, d, 0, 0); G.clearRect(0, 0, l, h)
    const crete = (dy: number, k: number) => { for (let a = -PAS; a <= l + PAS; a += PAS) G.lineTo(a, L + dy + eau(a + m.tx) * k + Math.sin((a + m.tx) * .031 + t * 2.1 + dy) * 1.1) }
    const nappe = G.createLinearGradient(0, L, 0, h); nappe.addColorStop(0, 'rgb(60 116 101 / .84)'); nappe.addColorStop(.3, 'rgb(24 66 57 / .97)'); nappe.addColorStop(1, '#081d1a')
    G.fillStyle = nappe; G.beginPath(); G.moveTo(-PAS, h); crete(0, 1); G.lineTo(l + PAS, h); G.fill()
    G.fillStyle = '#e6f2df' // la lune se défait dans l'eau
    for (let k = 1, n = Math.round((h - L) / 6); k < n; k++) { const f = k / n, w = h * (.02 + f * .05) * (.5 + .5 * Math.sin(k * 2.3 + t * 2.7)); G.globalAlpha = (1 - f) * .42; G.fillRect(lx - w + Math.sin(k * .9 + t * 1.7) * k * .5, L + 4 + k * 6, w * 2, 1.8 + f) }
    m.barges.forEach((b, i) => {
      const e = b.g - m.tx, q = projets[i]
      if (e > l || e + b.l < 0) return
      for (let k = 1, n = Math.round((h - L) / 5); k < n; k++) {
        const f = k / n, w = b.l * (.95 + .05 * Math.sin(k * 1.1 - t * 1.9)) * (1 - f * .05), dx = Math.sin(k * .62 + t * 2.3 + i) * (1.5 + k * .55)
        G.globalAlpha = (1 - f) ** 1.7 * .5; G.fillStyle = k < 5 ? q.accent : q.fond; G.fillRect(e + (b.l - w) / 2 + dx, L + 3 + k * 5 + b.y * .4, w, 2.6 + f * 1.4)
      }
    })
    G.globalAlpha = .55; G.strokeStyle = '#cfe6dc'; G.lineWidth = 1.2; G.beginPath(); crete(0, 1); G.stroke()
    G.globalAlpha = .16; for (const [dy, k] of [[h * .03, 1.5], [h * .075, 2.1], [h * .13, 2.8]]) { G.beginPath(); crete(dy, k); G.stroke() }
    G.globalAlpha = 1
    const kp = Math.min(1, .2 + l / h * .62), hp = h * 1.1 * kp, lp = hp * .18
    // les pieux passent 1,42 fois plus vite ; au doigt, aucun ne s'arrête devant une péniche centrée
    const b0 = m.barges[0], pasp = colle ? l * 1.62 : (m.barges[1].g - b0.g) * 1.42, dep = colle ? l * 1.49 : (b0.g + b0.l / 2 - l / 2) * 1.42 - l * .24
    for (let k = 0; k < 12; k++) { const a = dep + k * pasp - m.tx * 1.42; if (a > -lp && a < l) G.drawImage(D.pieu, a, h * (1.1 - kp + (k % 2) * .12), lp, hp) }
  })

  const indices = vues ? vues.split(',').map(Number) : [], pres = new Set(indices.map(i => i < 0 ? -i - 1 : i)), actifs = new Set(indices.filter(i => i >= 0))
  /** au clavier, la péniche visée vient au milieu de l'écran */
  const venir = (i: number) => {
    const b = monde.current?.barges[i], l = scene.current!.clientWidth
    if (!b) return
    const x = borner(b.g + b.l / 2 - l / 2, 0, piste.current!.scrollWidth - l)
    if (colle) defilerVers(bloc.current!.offsetTop + x); else piste.current!.scrollTo({ left: x, behavior: 'smooth' })
  }
  const pierre = (e: React.MouseEvent) => {
    const m = monde.current, r = scene.current!.getBoundingClientRect()
    if (!m || reduit || (e.target as Element).closest('a') || e.clientY - r.top < (m.decor?.L ?? 0) - 40) return
    m.onde.toucher((m.tx + e.clientX - r.left + r.width) / PAS / (m.onde.n - 1), 13, 3 / m.onde.n); jouer('goutte')
  }

  return (
    <section ref={bloc} className={s.flotte} data-theme="nuit" data-colle={colle || undefined} aria-labelledby="flotte-titre" onClick={pierre}>
      <LigneEau calme />
      <div ref={scene} className={s.scene}>
        <canvas ref={fond} className={s.toile} aria-hidden="true" />
        <div ref={piste} className={s.piste}>
          <div className={s.quai}>
            <Titre taille={1} id="flotte-titre">{T.titre[lang]}</Titre>
            <p className="chapo">{T.texte[lang]}</p>
            <p><Lien vers="creations">{T.toutes[lang]}</Lien></p>
          </div>
          {projets.map((p, i) => {
            const [l, h] = TAILLES[p.slug] ?? [80, 52], Apercu = apercus[p.slug]
            return (
              <article key={p.slug} className={s.barge} style={{ '--l': l, '--h': h, '--n': p.nom.length, background: 'none', '--c': p.accent, '--f': p.fond, '--e': p.texte } as CSSProperties}>
                <Lien vers="creations" slug={p.slug} passage="projet" trait="nu" className={s.bord} data-curseur={T.monter[lang]} aria-label={`${p.nom} ${marque(p)[lang]}, ${p.genre[lang]}`}
                  onFocus={e => { if (e.currentTarget.matches(':focus-visible')) venir(i) }}
                  onPointerEnter={() => { const b = monde.current?.barges[i]; if (b) b.survol = true }} onPointerLeave={() => { const b = monde.current?.barges[i]; if (b) b.survol = false }}
                  onClick={e => { nommer(e.currentTarget.querySelector('strong')!) }}>
                  <span className={s.cargaison} aria-hidden="true">{pres.has(i) && <Apercu lang={lang} actif={actifs.has(i)} />}</span>
                  <span className={s.coque} aria-hidden="true"><Proue className={s.proue} /><Poupe className={s.poupe} /><strong>{p.nom}</strong><span className={s.port} data-reel={p.reel}>{marque(p)[lang]}</span></span>
                </Lien>
              </article>
            )
          })}
          <div className={s.libre}>
            <Titre niveau={3} taille={2}>{T.libre[lang]}</Titre>
            <p>{T.libreTexte[lang]}</p>
            <Bouton vers="configurateur" grand>{T.amarrer[lang]}</Bouton>
          </div>
        </div>
        <canvas ref={devant} className={`${s.toile} ${s.devant}`} aria-hidden="true" />
        <div ref={notes} className={s.notes} aria-hidden="true">
          <span className={s.quai} />
          {projets.map(p => { const [l] = TAILLES[p.slug] ?? [80]; return <p key={p.slug} className={s.note} style={{ '--l': l } as CSSProperties}>{p.resume[lang]}</p> })}
          <span className={s.libre} />
        </div>
      </div>
    </section>
  )
}
