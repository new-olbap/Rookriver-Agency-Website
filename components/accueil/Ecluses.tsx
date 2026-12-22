'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ecluses as T } from '@/content/accueil'
import { RIVIERE, TOUR } from '@/content/marque'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { jouer } from '@/lib/son'
import { Titre } from '../Titre'
import { hasard } from '@/lib/hasard'
import { rangee } from './rive'
import s from './Ecluses.module.css'

/* Unité : u (une hauteur de dessin). W : longueur d'un sas. R : ce que monte chaque écluse. F : profondeur. */
const W = .8, R = .26, F = .17, PAR = 1.08, N = T.etapes.length, ENCRE = '#17302a'
const DEBUT = .42, FIN = .5, DUREE = DEBUT + N + FIN
type Sas = { mur: HTMLCanvasElement; berge: HTMLCanvasElement; loin: HTMLCanvasElement; pres: HTMLCanvasElement; u: number; l: number; h: number; d: number }

/** Un sas vu en coupe : le mur de pierre au fond, le radier, la terre hachurée dessous. Tous identiques, décalés de (W, R). */
function sas(u: number, d: number, haut: number) {
  const c = document.createElement('canvas'), H = haut + PAR + .1, px = u * d; c.width = Math.ceil(W * px); c.height = Math.ceil((H + F) * px)
  const g = c.getContext('2d')!, r = hasard(haut ? 5 : 9); g.scale(px, px); g.translate(0, haut + .1) // y = 0 : niveau bas, vers le bas positif
  const mur = g.createLinearGradient(0, -haut - .06, 0, F); mur.addColorStop(0, '#d9e2dc'); mur.addColorStop(.3, '#c3d1ca'); mur.addColorStop(.62, '#93b0a4'); mur.addColorStop(1, '#5f8577')
  g.fillStyle = mur; g.fillRect(0, -haut - .06, W, haut + .06 + F)
  g.lineWidth = .0016
  for (let y = -haut, k = 0; y < F; y += .043, k++) for (let x = -r() * .12; x < W; ) {
    const l = .09 + r() * .08; g.fillStyle = r() < .5 ? `rgb(255 255 255 / ${r() * .2})` : `rgb(12 40 33 / ${r() * .13})`; g.fillRect(x, y, l, .043)
    g.strokeStyle = 'rgb(18 44 37 / .42)'; g.strokeRect(x, y, l, .043)
    g.strokeStyle = 'rgb(18 44 37 / .16)'; for (let q = 0; q < 3; q++) { const a = x + r() * l, b = y + r() * .036; g.beginPath(); g.moveTo(a, b); g.lineTo(a + .012, b + .006); g.stroke() }
    x += l
  }
  for (let x = -.05; x < W; x += .2) { g.fillStyle = '#e9efeb'; g.fillRect(x, -haut - .06, .197, .058); g.strokeStyle = ENCRE; g.lineWidth = .0022; g.strokeRect(x, -haut - .06, .197, .058) } // couronnement
  g.fillStyle = 'rgb(12 40 33 / .3)'; g.fillRect(0, -haut - .002, W, .009)
  if (haut) { // échelle scellée dans le mur, bornes d'amarrage
    g.strokeStyle = ENCRE; g.lineWidth = .0048; for (const x of [.1, .138]) { g.beginPath(); g.moveTo(x, -haut - .06); g.lineTo(x, F); g.stroke() }
    g.lineWidth = .0034; for (let y = -haut - .03; y < F; y += .03) { g.beginPath(); g.moveTo(.1, y); g.lineTo(.138, y); g.stroke() }
    g.fillStyle = '#6d311a'; for (const x of [.3, .62]) { g.beginPath(); g.roundRect(x - .011, -haut - .096, .022, .037, .003); g.roundRect(x - .017, -haut - .1, .034, .011, .005); g.fill() }
  } else { g.strokeStyle = '#4d7a6a'; g.lineWidth = .003; for (let x = 0; x < W; x += .006) { const t = .012 + r() * .03; g.beginPath(); g.moveTo(x, -.058); g.quadraticCurveTo(x + .003, -.06 - t * .6, x + (r() - .4) * .02, -.06 - t); g.stroke() } }
  // la coupe : terre et maçonnerie hachurées à l'encre
  g.fillStyle = '#dfe8e3'; g.fillRect(0, F, W, PAR)
  g.save(); g.beginPath(); g.rect(0, F, W, PAR); g.clip(); g.strokeStyle = 'rgb(23 48 42 / .5)'; g.lineWidth = .0017
  for (let x = -PAR; x < W; x += .0133) { g.beginPath(); g.moveTo(x, F + PAR); g.lineTo(x + PAR, F); g.stroke() }
  g.fillStyle = '#c8d6cf'; g.fillRect(0, F, W, .05); g.strokeStyle = ENCRE; g.lineWidth = .002; for (let x = 0; x < W; x += .1) g.strokeRect(x, F, .1, .05)
  g.restore(); g.lineWidth = .0065; g.beginPath(); g.moveTo(0, F + PAR); g.lineTo(0, F); g.lineTo(W, F); g.stroke()
  return c
}

/** Ce que le bateau transporte : votre projet, de l'idée en pointillés à la tour qui coule. */
function charge(g: CanvasRenderingContext2D, a: number, t: number) {
  const tour = new Path2D(TOUR), k = .0024
  g.save(); g.translate(-31 * k, -90 * k); g.scale(k, k); g.lineJoin = 'round'
  if (a < 2) { g.setLineDash(a < 1 ? [3, 3.4] : []); g.lineWidth = 1.7; g.strokeStyle = ENCRE; g.globalAlpha = borner(a * 2.4); if (a < 1) g.lineDashOffset = -t * 5; g.stroke(tour) }
  if (a > 1 && a < 2.4) { g.setLineDash([7, 2, 1.4, 2]); g.lineWidth = .6; g.strokeStyle = '#7c3c20'; g.globalAlpha = borner((a - 1) * 3) * borner((2.4 - a) * 3); for (const x of [8, 31, 54]) { g.beginPath(); g.moveTo(x, -4); g.lineTo(x, 96); g.stroke() } for (const y of [10, 35, 70]) { g.beginPath(); g.moveTo(-6, y); g.lineTo(68, y); g.stroke() } }
  g.setLineDash([]); g.globalAlpha = 1
  if (a >= 2) {
    const haut = 90 - 80 * lisser(2, 2.95, a)
    g.save(); g.beginPath(); g.rect(0, haut, 100, 100); g.clip(); g.fillStyle = '#c9764d'; g.fill(tour); g.clip(tour)
    g.fillStyle = 'rgb(255 226 200 / .45)'; g.fillRect(6, 0, 11, 100); g.fillStyle = 'rgb(60 20 6 / .3)'; g.fillRect(40, 0, 20, 100)
    g.strokeStyle = 'rgb(70 26 10 / .55)'; g.lineWidth = .7; for (let y = 90; y > 8; y -= 5) { g.beginPath(); g.moveTo(4, y); g.lineTo(60, y); g.stroke(); for (let x = (y / 5) % 2 ? 6 : 11; x < 58; x += 10) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 5); g.stroke() } }
    g.restore(); g.strokeStyle = ENCRE; g.lineWidth = 1.7; g.globalAlpha = haut > 11 ? .35 : 1; g.stroke(tour); g.globalAlpha = 1
  }
  if (a > 3) {
    const e = lisser(3.05, 3.4, a); g.globalAlpha = e; g.fillStyle = '#ffe0a3'; for (const [x, y] of [[24, 42], [34, 42], [24, 56], [34, 56]]) { g.beginPath(); g.roundRect(x, y, 5, 8.5, [2.5, 2.5, 0, 0]); g.fill() }
    g.beginPath(); g.rect(40, 0, 62, 10 + 82 * lisser(3.25, 3.85, a)); g.clip(); g.fillStyle = '#4b9680'; g.fill(new Path2D(RIVIERE)); g.strokeStyle = '#e8f5ef'; g.lineWidth = 1; g.setLineDash([5, 9]); g.lineDashOffset = -t * 26; g.stroke(new Path2D('M57.5 15.8C72 15.8 84 20 84 31C84 40 77 43.4 70.5 46.2C63.5 49.2 57.6 53 57.6 60.5C57.6 73 74 79.5 97 79.5'))
  }
  g.restore()
}

export function Ecluses({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLElement>(null), toile = useRef<HTMLCanvasElement>(null)
  const vif = useRef<{ S: Sas | null; o: Onde[]; x: number; y: number; dernier: number; a: number }>(null)
  const [etape, setEtape] = useState(-1)
  const reduit = useReduit()
  useEffect(() => { vif.current = { S: null, o: Array.from({ length: N + 3 }, () => new Onde(48, .24, .98, .004)), x: NaN, y: 0, dernier: 0, a: 0 } }, [])

  useImage(bloc, (temps, dt) => {
    const V = vif.current!, c = toile.current!, l = c.clientWidth, h = c.clientHeight, t = reduit ? 0 : temps
    if (reduit && V.S?.l === l) return // sans mouvement : un seul dessin, l'escalier entier
    if (V.S?.l !== l || V.S.h !== h) {
      const d = Math.min(2, devicePixelRatio), etroit = l < h * 1.1, u = reduit ? Math.min(h * .8, l / (N * W + 1.3)) : etroit ? h * .82 : h, dm = Math.min(d, 1.5); c.width = Math.round(l * d); c.height = Math.round(h * d)
      const arbres = (couleur: string, brume: string, ecart: number, haut: number, graine: number) => rangee(Math.max(1100, l), h, d, { couleur, brume, lueur: '#f4f8f6', ecart: h * ecart, haut: h * haut, graine })
      V.S = { mur: sas(u, dm, R), berge: sas(u, dm, 0), loin: arbres('#bdd3ca', '#dbe6e1', .07, .26, 21), pres: arbres('#8db3a5', '#c3d6ce', .19, .46, 33), u, l, h, d }
    }
    const S = V.S!, { u, d } = S, T0 = reduit ? DUREE : progression(bloc.current!, 'collant') * DUREE, q = borner(T0 - DEBUT, 0, N + FIN), i = Math.min(N - 1, Math.floor(q)), f = q >= N ? 1 : q - i
    const affiche = T0 < DEBUT * .62 ? -1 : i
    if (affiche !== V.dernier) { if (affiche > V.dernier && affiche > 0) jouer('goutte'); V.dernier = affiche; setEtape(affiche) }
    // mécanique : la péniche entre, la porte se ferme, le sas se remplit, la suivante s'ouvre
    const centre = (k: number) => (k + .5) * W, entree = lisser(0, .34, f)
    const bx = q >= N ? melanger(centre(N - 1), centre(N) + .1, lisser(0, FIN, q - N)) : melanger(i ? centre(i - 1) : -.52 * W, centre(i), entree)
    const niveau = (k: number) => k < 0 ? 0 : k >= N ? N * R : (k + (k < i ? 1 : k === i ? lisser(.42, .8, f) : 0)) * R
    const ouverte = (k: number) => q >= N ? +(k === N) : Math.max(k === i ? 1 - lisser(.34, .42, f) : 0, k === i + 1 ? lisser(.82, .98, f) : 0)
    const dans = Math.floor(bx / W), remplit = !reduit && f > .42 && f < .8 && q < N
    V.o.forEach((o, k) => { const n = k - 1; if (remplit && n === i) for (let z = 0; z < 2; z++) o.toucher(.72 + Math.random() * .28, (Math.random() - .35) * 1.5, .05); else if (n === dans && Math.random() < .2) o.toucher((bx / W) % 1, .4, .1); o.pas() })
    const surface = (x: number, k: number) => { const o = V.o[borner(k + 1, 0, N + 2)]; return -niveau(k) - borner(o.h[Math.round(borner(x / W - k) * (o.n - 1))], -14, 14) / 900 - (Math.sin(x * 26 + t * 1.3) + Math.sin(x * 61 - t * 1.9) * .5) * .0016 }
    const by = surface(bx, dans)
    const etr = l < h * 1.1, cx = reduit ? N * W * .5 : bx, cy = reduit ? -N * R * .5 - .1 : -niveau(dans) * .55 + by * .45, ox = reduit ? .5 : etr ? .5 : .66, oy = reduit ? .5 : etr ? .7 : h < 800 ? .73 : .64
    V.x = Number.isNaN(V.x) || reduit ? cx : suivre(V.x, cx, 5, dt); V.y = Number.isNaN(V.y) || reduit ? cy : suivre(V.y, cy, 4, dt)

    const g = c.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, l, h)
    for (const [img, v, bas, sol] of [[S.loin, .1, .1, '#dbe6e1'], [S.pres, .26, .2, '#c3d6ce']] as const) { const L = img.width / d, x0 = -((((V.x * u * v) % L) + L) % L), y0 = h * oy + h * bas - h - V.y * u * v * .5 - h * .02; for (let x = x0; x < l; x += L) g.drawImage(img, x, y0, L, h); g.fillStyle = sol; g.fillRect(0, y0 + h - 1, l, h) }
    g.translate(l * ox, h * oy); g.scale(u, u); g.translate(-V.x, -V.y)
    const x0 = V.x - l * ox / u, x1 = x0 + l / u, k0 = Math.max(-3, Math.floor(x0 / W)), k1 = Math.min(N + 3, Math.floor(x1 / W))
    const mod = (k: number) => { const m = k >= N ? S.berge : S.mur, H = k >= N ? 0 : R, y = -borner(k, -1, N) * R; g.drawImage(m, k * W, y - H - .1, W + .0015, H + PAR + .1 + F) }
    // porte : fermée on voit sa tranche, ouverte elle se plaque contre le mur
    const porte = (k: number) => {
      const o = ouverte(k), w = melanger(.03, .2, o), haut = -Math.min(k + 1, N) * R - .045, bas = -k * R + F, x = k * W
      g.fillStyle = '#7a4a2c'; g.fillRect(x - .012, haut, w, bas - haut); g.fillStyle = `rgb(20 10 4 / ${.12 + o * .2})`; g.fillRect(x - .012, haut, w, bas - haut)
      g.strokeStyle = 'rgb(30 14 6 / .6)'; g.lineWidth = .0022; for (let a = .03; a < w; a += .03) { g.beginPath(); g.moveTo(x - .012 + a, haut); g.lineTo(x - .012 + a, bas); g.stroke() }
      g.fillStyle = '#4b9680'; for (let y = haut + .03; y < bas; y += .085) g.fillRect(x - .012, y, w, .011)
      g.strokeStyle = ENCRE; g.lineWidth = .0048; g.strokeRect(x - .012, haut, w, bas - haut)
      g.fillStyle = '#5b341d'; g.beginPath(); g.moveTo(x + .012, haut - .03); g.lineTo(x - melanger(.2, .06, o), haut - .042); g.lineTo(x - melanger(.2, .06, o), haut - .012); g.lineTo(x + .012, haut); g.fill(); g.stroke() // balancier
      g.fillStyle = '#f4f8f6'; g.fillRect(x - melanger(.2, .06, o), haut - .042, melanger(.03, .012, o), .03)
    }
    for (let k = k0; k <= k1; k++) mod(k)
    for (let k = 0; k <= N; k++) if (ouverte(k) > .02) porte(k)
    // la péniche
    g.save(); g.translate(bx, by + .012); g.rotate(borner((surface(bx + .12, dans) - surface(bx - .12, dans)) * 2.2, -.03, .03)); g.lineJoin = 'round'
    g.save(); g.translate(.02, -.042); charge(g, reduit ? 4 : borner(q, 0, 4), t); g.restore()
    g.fillStyle = '#f4ecd8'; g.fillRect(-.165, -.098, .062, .06); g.fillStyle = '#3a2214'; g.fillRect(-.172, -.106, .076, .01); g.fillStyle = '#ffd68a'; for (const x of [-.158, -.136]) g.fillRect(x, -.088, .017, .02)
    g.strokeStyle = ENCRE; g.lineWidth = .004; g.strokeRect(-.165, -.098, .062, .06)
    g.beginPath(); g.moveTo(-.2, -.042); g.lineTo(.15, -.042); g.quadraticCurveTo(.19, -.044, .222, -.064); g.quadraticCurveTo(.205, -.01, .17, .036); g.lineTo(-.184, .036); g.closePath(); g.fillStyle = '#1f6355'; g.fill(); g.stroke()
    g.strokeStyle = 'rgb(255 255 255 / .5)'; g.lineWidth = .003; g.beginPath(); g.moveTo(-.197, -.032); g.lineTo(.15, -.032); g.quadraticCurveTo(.187, -.034, .214, -.05); g.stroke()
    g.restore()
    // l'eau de chaque bief
    for (let k = k0; k <= k1; k++) {
      const a = k * W, b = a + W, bas = -borner(k, -1, N) * R + F, n = niveau(k), G = g.createLinearGradient(0, -n, 0, bas); G.addColorStop(0, 'rgb(94 168 146 / .72)'); G.addColorStop(1, 'rgb(24 84 71 / .88)')
      g.fillStyle = G; g.beginPath(); g.moveTo(a, bas); for (let z = 0; z <= 40; z++) g.lineTo(a + z / 40 * W, surface(a + z / 40 * W, k)); g.lineTo(b, bas); g.fill()
      g.strokeStyle = '#f0f8f4'; g.lineWidth = .003; g.beginPath(); for (let z = 0; z <= 40; z++) g.lineTo(a + z / 40 * W, surface(a + z / 40 * W, k)); g.stroke()
      g.strokeStyle = 'rgb(240 248 244 / .2)'; g.lineWidth = .0016; for (let y = -n + .03; y < bas - .01; y += .022) for (let z = 0; z < 5; z++) { const x = a + ((z * .19 + y * 7.3 + t * .012 * (1 + z % 2)) % 1 + 1) % 1 * W, L = .03 + ((z * 7) % 4) * .018; g.beginPath(); g.moveTo(x, y); g.lineTo(Math.min(b, x + L), y); g.stroke() }
    }
    if (remplit) { // l'eau entre par la porte d'amont
      const X = (i + 1) * W - .015, Y = -(i + .35) * R, n = -niveau(i); g.fillStyle = 'rgb(240 250 245 / .8)'
      if (Y < n) for (let z = 0; z < 26; z++) { const v = (z / 26 + t * 1.7) % 1, x = X - .17 * v * (.7 + ((z * 7) % 5) * .1), y = Y + (n - Y) * v * v; g.beginPath(); g.ellipse(x, y, .004 + v * .005, .0035, 0, 0, 7); g.fill() }
      for (let z = 0; z < 22; z++) { const x = X - .02 - ((z * .37 + t * .3) % 1) * .3; g.globalAlpha = .75 - (X - x) * 2; g.beginPath(); g.ellipse(x, surface(x, i) + ((z * 13) % 7) * .002, .011, .0042, 0, 0, 7); g.fill() } g.globalAlpha = 1
    }
    for (let k = 0; k <= N; k++) if (ouverte(k) <= .02) porte(k)
  })

  return (
    <section ref={bloc} className={s.ecluses} data-theme="chaux" aria-labelledby="ecluses-titre" style={{ '--duree': DUREE } as CSSProperties}>
      <div className={s.scene}>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
        <div className={s.textes}>
          <div className={s.titre} data-la={etape < 0 || undefined}><Titre taille={1} id="ecluses-titre">{T.titre[lang]}</Titre></div>
          <ol>
            {T.etapes.map((e, i) => (
              <li key={i} data-la={etape === i || undefined}>
                <h3>{e.nom[lang]}</h3>
                <dl><div><dt>{T.vous[lang]}</dt><dd>{e.vous[lang]}</dd></div><div><dt>{T.nous[lang]}</dt><dd>{e.nous[lang]}</dd></div></dl>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
