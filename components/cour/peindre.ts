import { N, PAS, type Cour, type Sens } from '@/lib/cour'
import { hasard } from '@/lib/hasard'
import { borner, lisser, melanger } from '@/lib/mouvement'
import { arbre, dallage, FOCALE, ombre, poser, toile, type Pt, type Vue } from '../creations/carte'

/** Le bassin à sec, vu du ciel. Une case vaut une unité, le sol de la cour est à z = 0, le fond du bassin à z = FOND. */
export const FOND = -1, ALTITUDE = 17
const PLEIN = -.3, RIVE = .72, TOUR = 1.5, K = .275
/** demi-largeurs des images de assets-src/cour.py */
const DEMI_TOUR = 1.74 * K, DEMI = .8

/** Vase sèche : des plaques séparées par des fentes, aux bords relevés par le soleil. */
function argile() {
  const T = 1024, G = 21, [c, g] = toile(T), I = g.createImageData(T, T), r = hasard(9), H = new Float32Array(T * T), V = new Float32Array(T * T)
  const P = Array.from({ length: (G + 4) ** 2 }, () => [r(), r(), r()])
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = x / T * G + 1 + .3 * Math.sin(y * .021) + .12 * Math.sin(y * .06 + 2), v = y / T * G + 1 + .3 * Math.sin(x * .019 + 1) + .12 * Math.sin(x * .055), a = Math.floor(u), b = Math.floor(v)
    let f1 = 9, f2 = 9, n = 0
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[Math.abs((b + j) * (G + 4) + a + i) % P.length], d = Math.hypot(a + i + q[0] - u, b + j + q[1] - v); if (d < f1) { f2 = f1; f1 = d; n = q[2] } else if (d < f2) f2 = d }
    const e = f2 - f1; H[y * T + x] = lisser(.015, .1, e) * (1 + .22 * (1 - lisser(.1, .5, e))); V[y * T + x] = n
  }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = y * T + x, h = H[i], pente = (H[y * T + Math.min(T - 1, x + 2)] - H[y * T + Math.max(0, x - 2)]) + (H[Math.min(T - 1, y + 2) * T + x] - H[Math.max(0, y - 2) * T + x])
    const damier = (Math.floor(x / T * N) + Math.floor(y / T * N)) % 2 ? 1.035 : .965, l = (.9 + V[i] * .13 + pente * .2 + (r() - .5) * .045) * damier * melanger(.42, 1, borner(h))
    I.data[i * 4] = 214 * l; I.data[i * 4 + 1] = 192 * l * (.98 + .02 * h); I.data[i * 4 + 2] = 154 * l * (.94 + .06 * h); I.data[i * 4 + 3] = 255
  }
  g.putImageData(I, 0, 0); return c
}
/** Lumière sur l'eau, répétable sans couture : des crêtes d'ondes croisées. */
function reflets() {
  const T = 256, [c, g] = toile(T), I = g.createImageData(T, T), w = Math.PI * 2 / T
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const X = x * w, Y = y * w, s = Math.sin(X * 2 + 1.5 * Math.sin(Y * 2 + 1.1 * Math.sin(X * 3))) + Math.sin(Y * 3 + 1.4 * Math.sin(X * 2 - Y)) + Math.sin(X * 3 - Y * 2 + Math.sin(Y * 3 + X))
    I.data.set([240, 255, 249, 255 * Math.max(0, 1 - Math.abs(s) * .95) ** 3], (y * T + x) * 4)
  }
  g.putImageData(I, 0, 0); return c
}
const charger = (nom: string) => { const i = new Image(); i.src = `/img/cour/${nom}.webp`; return i }

export type Monde = ReturnType<typeof monde>
export function monde() {
  const r = hasard(5), arbres: { x: number; y: number; t: number; k: number; h: number }[] = []
  for (let i = 0; i < 1500; i++) { // un verger autour du bassin ; Cour.tsx retire les arbres qui toucheraient le texte
    const x = -11 + r() * 24, y = -10 + r() * 34, t = .62 + r() * .5
    if ((x > -2.2 && x < N + 1.9 && y > -1.9 && y < N + 1.9) || arbres.some(a => Math.hypot(a.x - x, a.y - y) < (a.t + t) * .95)) continue
    arbres.push({ x, y, t, k: Math.floor(r() * 2), h: 1.3 + r() * .9 })
  }
  return {
    arbres, argile: argile(), reflets: reflets(), sol: dallage(), ombre: ombre(),
    sec: [arbre(1, ['#5d4b2e', '#94794b', '#c9b07e']), arbre(2, ['#6a4a30', '#a2764a', '#d5ae78'])], vif: [arbre(1, ['#1d4a3f', '#3a7a68', '#7fb5a3']), arbre(2, ['#28453a', '#4d7f66', '#a4c99b'])],
    tour: charger('tour'), source: charger('source'), blocs: [0, 1, 2, 3].map(i => charger('pierre-' + i)),
  }
}

/** Tout ce qui ne bouge jamais : le dallage et la margelle du bassin, gravée comme un échiquier. Redessiné seulement quand la fenêtre change. */
export function sol(M: Monde, v: Vue, l: number, h: number, d: number, police: string) {
  const [c, g] = toile(Math.ceil(l * d), Math.ceil(h * d)), s = FOCALE * v.m / v.a, r = hasard(21)
  g.setTransform(s * d, 0, 0, s * d, (v.px - v.x * s) * d, (v.py - v.y * s) * d)
  const p = g.createPattern(M.sol, 'repeat')!; p.setTransform(new DOMMatrix().scale(1 / 128)); g.fillStyle = p; const x0 = v.x - v.px / s, y0 = v.y - v.py / s; g.fillRect(x0, y0, l / s, h / s)
  for (let w = .1; w < 1.1; w += .1) { g.fillStyle = 'rgb(48 38 20 / .03)'; g.fillRect(-RIVE + .1, -RIVE + .1, N + 2 * RIVE + w * .7, N + 2 * RIVE + w * .6) }
  const pierre = (x: number, y: number, a: number, b: number) => {
    const n = r(); g.fillStyle = `rgb(${224 + n * 14} ${219 + n * 14} ${204 + n * 14})`; g.fillRect(x, y, a, b)
    for (let k = 0; k < 26; k++) { g.fillStyle = `rgb(${r() < .5 ? '255 255 250' : '96 88 66'} / ${r() * .13})`; g.beginPath(); g.ellipse(x + r() * a, y + r() * b, r() * .05, r() * .03, r() * 3, 0, 7); g.fill() }
    g.lineWidth = .03; g.strokeStyle = 'rgb(255 255 250 / .9)'; g.beginPath(); g.moveTo(x + .02, y + b - .02); g.lineTo(x + .02, y + .02); g.lineTo(x + a - .02, y + .02); g.stroke()
    g.strokeStyle = 'rgb(74 64 42 / .5)'; g.beginPath(); g.moveTo(x + a - .01, y + .02); g.lineTo(x + a - .01, y + b - .01); g.lineTo(x + .02, y + b - .01); g.stroke()
  }
  for (const y of [-RIVE, N]) for (let x = 0; x < N; x++) pierre(x, y, 1, RIVE)
  for (const x of [-RIVE, N]) { for (let y = 0; y < N; y++) pierre(x, y, RIVE, 1); for (const y of [-RIVE, N]) pierre(x, y, RIVE, RIVE) }
  g.font = `.34px ${police}`; g.textAlign = 'center'; g.textBaseline = 'middle'
  const graver = (t: string, x: number, y: number) => { g.fillStyle = 'rgb(255 255 250 / .95)'; g.fillText(t, x + .018, y + .022); g.fillStyle = 'rgb(96 78 48 / .85)'; g.fillText(t, x, y) }
  for (let i = 0; i < N; i++) { graver('abcdefgh'[i], i + .5, N + RIVE * .52); graver(String(N - i), -RIVE * .5, i + .52) }
  g.setTransform(d, 0, 0, d, 0, 0); const o = g.createRadialGradient(v.px, v.py, s * 5, v.px, v.py, Math.hypot(l, h) * .75); o.addColorStop(0, 'rgb(60 44 18 / 0)'); o.addColorStop(1, 'rgb(60 44 18 / .22)'); g.fillStyle = o; g.fillRect(0, 0, l, h)
  return c
}

export type Trajet = { de: Pt; a: Pt; l: number; u: number }
/** `eau` : 0 à sec, 1 bassin rempli. `depuis` : instant où la source s'est ouverte. */
export type Etat = { c: Cour; T: Trajet[]; ou: Pt; eau: number; depuis: number; vise: Sens | null; arrets: (Pt | null)[]; choc: number }
export const milieu = (i: number): Pt => [i % N + .5, Math.floor(i / N) + .5]

export function peindre(g: CanvasRenderingContext2D, M: Monde, fond: HTMLCanvasElement, v: Vue, E: Etat, t: number, d: number) {
  const plan = (z: number) => { const s = FOCALE * v.m / (v.a - z); g.setTransform(s * d, 0, 0, s * d, (v.px - v.x * s) * d, (v.py - v.y * s) * d); return s }
  const ecran = () => g.setTransform(d, 0, 0, d, 0, 0), q = (x: number, y: number, z: number) => poser(v, x, y, z)
  const quad = (...P: (readonly [number, number, number])[]) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill() }
  const niveau = melanger(FOND, PLEIN, lisser(.25, 1, E.eau)), bas = E.eau > .25 ? niveau : FOND
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(fond, 0, 0)
  // la poussière teinte la cour ; elle s'en va avec le retour de l'eau
  g.globalCompositeOperation = 'multiply'; const k = lisser(.3, 1, E.eau); g.fillStyle = `rgb(${melanger(246, 255, k)} ${melanger(231, 255, k)} ${melanger(197, 255, k)})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'

  // le bassin : quatre parois, le fond, l'ombre du bord (le soleil est en haut à gauche)
  ecran()
  for (const [a, b, c] of [[[0, 0], [N, 0], '#8d8268'], [[0, N], [0, 0], '#9a8f74'], [[N, 0], [N, N], '#e2d8bd'], [[N, N], [0, N], '#d9ceb1']] as [Pt, Pt, string][]) {
    g.fillStyle = c; quad(q(...a, 0), q(...b, 0), q(...b, FOND), q(...a, FOND)); g.strokeStyle = 'rgb(62 50 28 / .3)'; g.lineWidth = 1
    g.beginPath(); for (const z of [-.34, -.67]) { g.moveTo(q(...a, z)[0], q(...a, z)[1]); g.lineTo(q(...b, z)[0], q(...b, z)[1]) } for (let i = 0; i <= N; i++) { const x = melanger(a[0], b[0], i / N), y = melanger(a[1], b[1], i / N); g.moveTo(q(x, y, 0)[0], q(x, y, 0)[1]); g.lineTo(q(x, y, FOND)[0], q(x, y, FOND)[1]) } g.stroke()
  }
  plan(FOND); g.drawImage(M.argile, 0, 0, N, N)
  for (let w = .3; w < .72; w += .06) { g.fillStyle = 'rgb(58 42 18 / .075)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(N, 0); g.lineTo(N, w * .82); g.lineTo(w, w * .82); g.lineTo(w, N); g.lineTo(0, N); g.closePath(); g.fill() }
  const S = milieu(E.c.source), la = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0; if (la(M.source)) g.drawImage(M.source, S[0] - DEMI, S[1] - DEMI, DEMI * 2, DEMI * 2)
  if (E.eau < .02) { g.strokeStyle = '#a34a1c'; g.lineWidth = .045; g.setLineDash([.16, .12]); g.lineDashOffset = -t * .12; g.beginPath(); g.arc(S[0], S[1], .58, 0, 7); g.stroke(); g.setLineDash([]) }

  // l'eau : une suite de flaques qui se touchent, gonflées par la source quand elle s'ouvre
  const flaques = (f: number, dx = 0, dy = 0) => {
    const p = new Path2D(); let n = 0
    for (const T of E.T) for (let i = 0, fin = Math.floor(T.l * 7 * T.u ** 1.5); i <= fin; i++, n++) {
      const x = melanger(T.de[0], T.a[0], i / T.l / 7) + dx, y = melanger(T.de[1], T.a[1], i / T.l / 7) + dy, R = (.3 + .075 * Math.sin(n * 2.4) * Math.sin(n * .7) + .02 * Math.sin(t * 1.9 + n)) * f + lisser(0, 1, E.eau * 1.35 - Math.hypot(x - S[0], y - S[1]) * .035) * 5.2
      p.moveTo(x + R, y); p.arc(x, y, R, 0, 7)
    }
    return p
  }
  if (E.T.length) {
    g.save(); plan(bas); g.beginPath(); g.rect(0, 0, N, N); g.clip()
    const lit = flaques(1); g.lineWidth = .2; g.strokeStyle = 'rgb(82 58 26 / .42)'; g.stroke(lit)
    g.fillStyle = 'rgb(255 244 214 / .8)'; g.fill(flaques(1.04, .035, .04)); g.fillStyle = '#1c4a40'; g.fill(lit); g.fillStyle = '#2f7363'; g.fill(flaques(.86, .025, .03)); g.fillStyle = '#4b9680'; g.fill(flaques(.55, .03, .04))
    g.clip(lit)
    for (const [e, vx, vy, a] of [[2.7, .16, .07, .34], [4.1, -.1, .12, .3]]) { const p = g.createPattern(M.reflets, 'repeat')!; p.setTransform(new DOMMatrix().translate(t * vx, t * vy).scale(e / 256)); g.globalAlpha = a; g.fillStyle = p; g.fillRect(0, 0, N, N) }
    g.globalAlpha = 1; for (let w = .2; w < .6; w += .07) { g.fillStyle = 'rgb(6 34 28 / .06)'; g.fillRect(0, 0, N, w * .82); g.fillRect(0, w * .82, w, N) }
    // ondes : autour de la tour qui avance, puis autour de la source
    const age = t - E.depuis
    for (const [X, Y, f, R] of [[...E.ou, 1, 1.1], ...(E.eau > 0 ? [[...S, 1.6, 3.4]] : [])]) for (let i = 0; i < 3; i++) { const u = (t * .32 * f + i / 3) % 1; g.strokeStyle = `rgb(236 252 245 / ${(1 - u) * .55})`; g.lineWidth = .035; g.beginPath(); g.arc(X, Y, .42 + u * R, 0, 7); g.stroke() }
    if (E.eau > 0) { const f = lisser(0, .5, age); g.fillStyle = `rgb(232 250 243 / ${.75 * f})`; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(S[0] + Math.cos(i * 2.4 + t * 2) * .13, S[1] + Math.sin(i * 2.4 + t * 1.7) * .13, .1 + .05 * Math.sin(t * 7 + i), 0, 7); g.fill() } }
    g.restore()
  }

  // les coups possibles, comme sur un échiquier
  if (E.eau === 0) {
    plan(bas)
    E.arrets.forEach((A, s) => {
      if (!A) return
      const vu = E.vise === s, [dx, dy] = PAS[s], [x, y] = [E.ou[0] + dx * .66, E.ou[1] + dy * .66]
      g.strokeStyle = g.fillStyle = vu ? '#a34a1c' : 'rgb(122 58 24 / .78)'; g.lineWidth = .075; g.lineCap = g.lineJoin = 'round'
      g.beginPath(); g.moveTo(x - dy * .13 - dx * .1, y - dx * .13 - dy * .1); g.lineTo(x, y); g.lineTo(x + dy * .13 - dx * .1, y + dx * .13 - dy * .1); g.stroke()
      if (vu) { g.lineWidth = .05; g.setLineDash([.1, .13]); g.beginPath(); g.moveTo(x, y); g.lineTo(...A); g.stroke(); g.setLineDash([]) }
      g.beginPath(); g.arc(A[0], A[1], vu ? .17 : .1, 0, 7); g.fill()
    })
  }

  // ombres portées, puis les volumes du plus loin au plus près
  const h0 = bas - FOND; plan(bas); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = 'rgb(52 38 16 / .1)'
  for (const i of E.c.pierres) { const [x, y] = milieu(i), e = (1.12 - h0) * .42; for (const w of [.8, .9, 1]) { g.beginPath(); g.moveTo(x - .44, y + .44); g.lineTo(x - .44 + e * w, y + .44 + e * w * .8); g.lineTo(x + .44 + e * w, y + .44 + e * w * .8); g.lineTo(x + .44 + e * w, y - .44 + e * w * .8); g.lineTo(x + .44, y - .44); g.closePath(); g.fill() } }
  for (const w of [.62, .72, .82]) { g.lineWidth = w; g.beginPath(); g.moveTo(...E.ou); g.lineTo(E.ou[0] + (TOUR - bas) * .36, E.ou[1] + (TOUR - bas) * .29); g.stroke() }
  ecran()
  const volume = (x: number, y: number, cotes: number, R: number, haut: number, clair: number[], tour0 = 0) => {
    for (let i = 0; i < cotes; i++) {
      const a = i * Math.PI * 2 / cotes + tour0, nx = Math.cos(a), ny = Math.sin(a); if ((v.x - x) * nx + (v.y - y) * ny < R) continue
      const e = Math.PI / cotes, C = R / Math.cos(e), p = [a - e, a + e].map(b => [x + Math.cos(b) * C, y + Math.sin(b) * C]), jour = .5 + Math.max(0, -nx * .78 - ny * .63) * .5
      const [b1, b2, h2, h1] = [q(p[0][0], p[0][1], bas), q(p[1][0], p[1][1], bas), q(p[1][0], p[1][1], haut), q(p[0][0], p[0][1], haut)], o = g.createLinearGradient((b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2, (h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2)
      const ton = (f: number) => `rgb(${clair.map(c => Math.round(c * jour * f)).join(' ')})`; o.addColorStop(0, ton(.55)); o.addColorStop(.4, ton(.9)); o.addColorStop(1, ton(1)); g.fillStyle = o; quad(b1, b2, h2, h1)
      g.strokeStyle = 'rgb(50 40 20 / .28)'; g.lineWidth = Math.max(.6, h1[2] * .012); g.beginPath(); for (let z = bas + .42; z < haut - .1; z += .42) { const m = q(p[0][0], p[0][1], z), w = q(p[1][0], p[1][1], z); g.moveTo(m[0], m[1]); g.lineTo(w[0], w[1]) } g.moveTo(b1[0], b1[1]); g.lineTo(h1[0], h1[1]); g.stroke()
    }
  }
  const image = (i: HTMLImageElement, x: number, y: number, z: number, R: number, a = 0) => { if (!la(i)) return; const [X, Y, s] = q(x, y, z); g.save(); g.translate(X, Y); g.rotate(a); g.drawImage(i, -R * s, -R * s, R * s * 2, R * s * 2); g.restore() }
  const loin = (p: Pt) => -Math.hypot(p[0] - v.x, p[1] - v.y)
  const pieces: [number, () => void][] = [...E.c.pierres].map(i => { const [x, y] = milieu(i), a = ((i * 37) % 11 - 5) * .014, z = .12 + (i * 13 % 5) * .035; return [loin([x, y]), () => { volume(x, y, 4, .43, z, [226, 218, 198], a); image(M.blocs[i * 7 % 4], x, y, z, DEMI * .87, a) }] })
  const [X, Y] = [E.ou[0] + Math.sin(t * 60) * E.choc * .03, E.ou[1] + Math.cos(t * 53) * E.choc * .03]
  pieces.push([loin(E.ou), () => { volume(X, Y, 8, 1.5 * K, TOUR - .1, [232, 225, 207]); image(M.tour, X, Y, TOUR, DEMI_TOUR) }])
  pieces.sort((a, b) => a[0] - b[0]).forEach(p => p[1]())

  // le jet de la source
  if (E.eau > 0) {
    const age = t - E.depuis, force = melanger(1.5, .62, lisser(1.4, 5, age))
    for (let i = 0; i < 46; i++) {
      const T = .9 * force, u = ((age + i * .217) % T), n = Math.floor((age + i * .217) / T); if (age < u) continue
      const a = i * 2.399 + n * 1.7, e = .25 + (i * 7 % 10) * .07, z = niveau + 4.9 * u * (T - u) * 1.35, p = q(S[0] + Math.cos(a) * e * u, S[1] + Math.sin(a) * e * u, z), R = p[2] * (.02 + (i % 4) * .008)
      g.fillStyle = i % 3 ? 'rgb(226 248 240 / .9)' : 'rgb(120 190 170 / .9)'; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fill()
    }
  }
  // le verger passe au-dessus de la cour
  for (const a of M.arbres) {
    plan(0); g.globalAlpha = .9; g.drawImage(M.ombre, a.x + a.h * .36 - a.t * 1.35, a.y + a.h * .29 - a.t * 1.35, a.t * 2.7, a.t * 2.7); ecran()
    const [x, y, s] = q(a.x + Math.sin(t * .8 + a.x) * .02, a.y, a.h), w = a.t * 1.2 * s, frais = lisser(.35, 1, E.eau * 1.3 - Math.hypot(a.x - 4, a.y - 4) * .03)
    g.globalAlpha = 1; if (frais < 1) g.drawImage(M.sec[a.k], x - w, y - w, w * 2, w * 2); if (frais > 0) { g.globalAlpha = frais; g.drawImage(M.vif[a.k], x - w, y - w, w * 2, w * 2); g.globalAlpha = 1 }
  }
}
