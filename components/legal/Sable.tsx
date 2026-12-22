'use client'
import { useEffect, useRef } from 'react'
import { hasard } from '@/lib/hasard'
import { borner, lisser, observerTaille, pointeur, useImage, useReduit } from '@/lib/mouvement'
import s from './Traces.module.css'

const toile = (l: number, h: number) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c }

/** Une semelle dans la vase humide : creux sombre, bourrelet clair du côté de la lumière. */
function empreinte(taille: number) {
  const c = toile(taille * 2, taille * 2), g = c.getContext('2d')!, T = taille; g.translate(T, T)
  const forme = (k: number) => { g.beginPath(); g.ellipse(0, -T * .34, T * .21 * k, T * .33 * k, 0, 0, 7); g.closePath(); g.moveTo(T * .16 * k, T * .42); g.ellipse(0, T * .42, T * .16 * k, T * .2 * k, 0, 0, 7) }
  g.filter = `blur(${T * .035}px)`; g.fillStyle = 'rgb(255 252 240 / .55)'; g.save(); g.translate(T * .035, T * .045); forme(1.14); g.fill(); g.restore()
  g.fillStyle = 'rgb(74 66 48 / .5)'; forme(1.02); g.fill(); g.filter = 'none'
  g.fillStyle = 'rgb(88 79 58 / .5)'; forme(.9); g.fill(); g.strokeStyle = 'rgb(60 53 38 / .3)'; g.lineWidth = T * .035
  for (let y = -.56; y < -.1; y += .11) { g.beginPath(); g.moveTo(-T * .15, T * y); g.lineTo(T * .15, T * (y - .03)); g.stroke() }
  return c
}

/** La grève : chaque pas laisse une trace, chaque vague l'efface. */
export function Sable() {
  const ref = useRef<HTMLCanvasElement>(null), M = useRef<{ sol: HTMLCanvasElement; pas: HTMLCanvasElement; pied: HTMLCanvasElement; mouille: number; d: number; l: number; h: number; k: number } | null>(null)
  const marche = useRef({ x: 0, y: 0, cote: 1, auto: 0, ax: 0, ay: 0 })
  const reduit = useReduit()

  useEffect(() => {
    const c = ref.current!, mesurer = () => {
      const l = c.clientWidth, h = c.clientHeight, d = Math.min(1.5, devicePixelRatio), r = hasard(11); if (!l) return
      c.width = Math.round(l * d); c.height = Math.round(h * d)
      const sol = toile(c.width, c.height), g = sol.getContext('2d')!; g.scale(d, d)
      const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#e6e2d3'); f.addColorStop(.55, '#d8d2bf'); f.addColorStop(1, '#bfb9a4'); g.fillStyle = f; g.fillRect(0, 0, l, h)
      // rides laissées par l'eau, puis grains, puis galets
      g.lineCap = 'round'
      for (let k = 0, n = l * h / 5200; k < n; k++) { // chaque ride : une crête claire, son creux juste dessous
        const y = h * (.1 + .9 * r()), x = r() * l * 1.1 - l * .05, w = 26 + r() * 96, c = 5 + r() * 9, a = (r() - .5) * .3, e = 1.4 + r() * 3
        for (const [dy, t, f] of [[0, '255 253 243', .3], [e * .9, '112 101 74', .13]] as const) { g.strokeStyle = `rgb(${t} / ${f})`; g.lineWidth = e; g.beginPath(); g.moveTo(x, y + dy); g.quadraticCurveTo(x + w / 2, y + dy + c + a * w, x + w, y + dy + a * w); g.stroke() }
      }
      for (let k = 0, n = l * h / 160; k < n; k++) { const v = r(); g.fillStyle = v < .5 ? 'rgb(92 82 58 / .22)' : v < .8 ? 'rgb(255 254 247 / .5)' : 'rgb(124 60 32 / .2)'; const t = .5 + r() * 1.1; g.fillRect(r() * l, r() * h, t, t) }
      for (let k = 0; k < l / 34; k++) { const x = r() * l, y = h * (.12 + .8 * r()), t = 2 + r() ** 4 * 15, a = r() * 3; g.fillStyle = 'rgb(70 62 44 / .26)'; g.beginPath(); g.ellipse(x + t * .22, y + t * .34, t, t * .62, a, 0, 7); g.fill(); const v = r(); g.fillStyle = v < .5 ? '#a9b7ae' : v < .8 ? '#c7c3b6' : '#8f8f80'; g.beginPath(); g.ellipse(x, y, t, t * .62, a, 0, 7); g.fill(); g.fillStyle = 'rgb(255 255 255 / .35)'; g.beginPath(); g.ellipse(x - t * .2, y - t * .18, t * .5, t * .2, a, 0, 7); g.fill() }
      const vieux = M.current?.pas, pas = toile(c.width, c.height); if (vieux) pas.getContext('2d')!.drawImage(vieux, 0, 0)
      M.current = { sol, pas, pied: empreinte(Math.round((l < 700 ? 26 : 38) * d)), mouille: 0, d, l, h, k: borner((.86 - (c.parentElement!.querySelector('p')!.getBoundingClientRect().bottom - c.getBoundingClientRect().top) / h) / .62, .25) } // k : la vague s'arrête sous le texte
      if (reduit) { // image fixe : quelques pas, l'eau au repos
        const G = c.getContext('2d')!; G.drawImage(sol, 0, 0); for (let k = 0; k < 9; k++) poser(G, l * (.5 + k * .055), h * (.2 + .05 * Math.sin(k)), 1.35, k % 2 ? 1 : -1, 1 - k * .07); eau(G, () => h * .8, l, h, d, 0)
      }
    }
    const ro = observerTaille(mesurer); ro.observe(c); return () => ro.disconnect()
  }, [reduit])

  const poser = (g: CanvasRenderingContext2D, x: number, y: number, a: number, cote: number, force = 1) => {
    const m = M.current!, L = m.pied.width; g.save(); g.setTransform(1, 0, 0, 1, x * m.d, y * m.d); g.rotate(a + cote * .1); g.translate(cote * L * .17, 0); g.globalAlpha = force; g.scale(cote, 1); g.drawImage(m.pied, -L / 2, -L / 2); g.restore()
  }
  const eau = (g: CanvasRenderingContext2D, bord: (x: number) => number, l: number, h: number, d: number, recul: number) => {
    const chemin = (dy: number) => { g.beginPath(); g.moveTo(-20, h + 20); for (let x = -20; x <= l + 20; x += 14) g.lineTo(x, bord(x) + dy); g.lineTo(l + 20, h + 20); g.closePath() }
    g.setTransform(d, 0, 0, d, 0, 0)
    const top = h * .3, f = g.createLinearGradient(0, top, 0, h); f.addColorStop(0, 'rgb(143 195 177 / .5)'); f.addColorStop(.5, 'rgb(143 195 177 / .84)'); f.addColorStop(1, '#8fc3b1'); g.fillStyle = f; chemin(0); g.fill()
    // écume : un liseré franc, puis une dentelle qui traîne
    g.save(); chemin(0); g.clip(); g.lineCap = 'round'
    for (const [dy, e, a] of [[3, 7, .92], [15, 3, .5], [31, 2, .34], [56, 1.6, .2]]) { g.strokeStyle = `rgb(250 253 250 / ${a * (1 - recul * .45)})`; g.lineWidth = e; g.setLineDash(dy > 3 ? [34 + dy, 9 + dy * .4, 12, 14] : []); g.beginPath(); for (let x = -20; x <= l + 20; x += 10) g.lineTo(x, bord(x) + dy + Math.sin(x * .045 + dy) * dy * .13 + Math.sin(x * .013 + dy * 2) * dy * .2); g.stroke() }
    g.setLineDash([]); g.restore()
  }

  useImage(ref, (t, dt) => {
    const m = M.current; if (!m) return
    const g = ref.current!.getContext('2d')!, p = m.pas.getContext('2d')!, { l, h, d } = m, b = ref.current!.getBoundingClientRect(), W = marche.current
    // la vague monte vite, redescend lentement ; une sur trois va plus loin
    const T = 8.4, u = (t % T) / T, n = Math.floor(t / T), v = u < .3 ? lisser(0, .3, u) : 1 - lisser(.3, 1, u), loin = [.44, .62, .28][n % 3] * m.k, recul = u < .3 ? 0 : lisser(.3, .7, u)
    const bord = (x: number) => h * (.97 - loin * v) + Math.sin(x * .0052 + n * 2.1 + t * .15) * h * .055 * (.4 + v) + Math.sin(x * .017 - t * .5 + n) * 7 * (.3 + v) + Math.sin(x * .05 + n * 5) * 2.5
    const pas = (x: number, y: number) => {
      const dx = x - W.x, dy = y - W.y, D = Math.hypot(dx, dy), e = l < 700 ? 42 : 60; if (D > 400) { W.x = x; W.y = y; return } if (D < e) return
      W.cote = -W.cote; W.x += dx / D * e; W.y += dy / D * e; if (W.y < bord(W.x) - 4) poser(p, W.x, W.y, Math.atan2(dy, dx) + Math.PI / 2, W.cote)
    }
    const X = pointeur.x - b.left, Y = pointeur.y - b.top
    if (pointeur.actif && Y > 0 && Y < h && Math.hypot(pointeur.vx, pointeur.vy) > .5) { W.auto = t + 5; for (let k = 0; k < 6; k++) pas(X, Y) }
    else if (t > W.auto) { // quelqu'un se promène quand personne ne marche
      const k = (t * .042) % 1.3; if (k < W.ax) { W.x = -90; W.y = h * .6 } W.ax = k; pas(l * (k - .1), h * (l < 700 ? .56 + .04 * Math.sin(k * 9) : .6 - .24 * lisser(.2, .8, k) + .03 * Math.sin(k * 11)))
    }
    // l'eau efface ce qu'elle recouvre
    p.setTransform(d, 0, 0, d, 0, 0); p.globalCompositeOperation = 'destination-out'; p.fillStyle = `rgb(0 0 0 / ${borner(dt * 5)})`; p.beginPath(); p.moveTo(-20, h + 20); for (let x = -20; x <= l + 20; x += 20) p.lineTo(x, bord(x) + 5); p.lineTo(l + 20, h + 20); p.fill(); p.globalCompositeOperation = 'source-over'
    m.mouille = Math.max(0, m.mouille + dt * h * .13 * (u < .3 ? -2 : 1) * (m.mouille > h * .3 && u >= .3 ? 0 : 1))
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m.sol, 0, 0)
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = 'rgb(92 98 74 / .06)'
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-20, h + 20); for (let x = -20; x <= l + 20; x += 20) g.lineTo(x, bord(x) - m.mouille - k * 13 - Math.sin(x * .021 + k) * 5); g.lineTo(l + 20, h + 20); g.fill() }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m.pas, 0, 0)
    eau(g, bord, l, h, d, recul)
  }, !reduit)

  return <canvas ref={ref} className={s.sable} aria-hidden="true" />
}
