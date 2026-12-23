import { hasard } from '@/lib/hasard'
import { borner, lisser, melanger, pointeur, suivre } from '@/lib/mouvement'

/** Coupe de la rivière derrière les questions : la sonde descend avec le lecteur, un banc d'ablettes l'accompagne. Unités : pixels, y = 0 à la surface. */
export type Cote = { y: number; m: number }
type Poisson = { x: number; y: number; vx: number; vy: number; t: number; f: number }
type Grain = { x: number; y: number; vx: number; vy: number; r: number; vie: number }

const TEINTES: [number, [number, number, number]][] = [[0, [143, 195, 177]], [1.9, [128, 184, 166]], [3.6, [66, 128, 113]], [4.7, [20, 68, 58]], [7.5, [11, 38, 33]], [12, [6, 21, 18]]]
const teinte = (m: number) => { const j = TEINTES.findIndex(q => q[0] > m), i = j < 0 ? 5 : Math.max(1, j), [a, A] = TEINTES[i - 1], [b, B] = TEINTES[i], k = borner((m - a) / (b - a)); return `rgb(${A.map((v, j) => Math.round(melanger(v, B[j], k))).join(' ')})` }

export function riviere(police: string) {
  const r = hasard(7), P: Poisson[] = [], B: Grain[] = [], V: Grain[] = []
  const galets = Array.from({ length: 90 }, () => [r(), r(), .4 + r(), r() * 3, r()]), herbes = Array.from({ length: 26 }, () => [r(), .5 + r(), r() * 6, .7 + r() * .6])
  let x = 0, vx = 0, y = 40, pose = false, bulle = 0
  return {
    /** une question s'ouvre : la ligne tressaille */
    secouer() { vx += 90 },
    dessiner(g: CanvasRenderingContext2D, o: { t: number; dt: number; l: number; h: number; d: number; haut: number; lit: number; clair: number; noir: number; cotes: Cote[]; etroit: boolean; langue: string }) {
      const { t, dt, l, h, d, haut, lit, clair, noir, cotes, etroit } = o, rx = etroit ? l - 25 : l * .8
      const metre = (yy: number) => { const i = Math.max(1, cotes.findIndex(c => c.y > yy)), a = cotes[i - 1] ?? cotes[cotes.length - 2], b = cotes[i] ?? cotes[cotes.length - 1]; return a.m + (yy - a.y) / (b.y - a.y) * (b.m - a.m) }
      // jusqu'à `clair`, le texte est sombre : l'eau reste assez claire pour lui, puis fonce avant `noir`, où le texte devient clair
      const fin = metre(clair) || 1, ombre = (yy: number) => { const m = metre(yy); return melanger(m / fin * 2.6, m, lisser(clair, noir, yy)) }
      g.setTransform(d, 0, 0, d, 0, 0)
      const f = g.createLinearGradient(0, 0, 0, h); for (let k = 0; k <= 32; k++) f.addColorStop(k / 32, teinte(ombre(haut + h * k / 32))); g.fillStyle = f; g.fillRect(0, 0, l, h)
      // la lumière entre par la surface et se perd ; la vague couvre les 56 premiers pixels
      const jour = 1 - lisser(.4, 3.4, ombre(haut))
      if (jour > 0) for (let k = 0; k < 6; k++) {
        const b = l * (.08 + k * .19) + Math.sin(t * .13 + k * 2) * l * .05, w = l * (.03 + (k * 37 % 5) * .012), n = h * 1.1, i = g.createLinearGradient(0, Math.max(0, 56 - haut), 0, n); i.addColorStop(0, 'rgb(244 255 248 / 0)'); i.addColorStop(.14, `rgb(244 255 248 / ${(jour * (.2 + .08 * Math.sin(t * .4 + k * 1.7))).toFixed(3)})`); i.addColorStop(1, 'rgb(244 255 248 / 0)')
        g.fillStyle = i; g.beginPath(); g.moveTo(b, 0); g.lineTo(b + w, 0); g.lineTo(b + w * 2.6 + h * .32, n); g.lineTo(b + h * .32 - w * .6, n); g.fill()
      }
      g.save(); g.translate(0, -haut)

      // le lit : sable, galets, herbes
      if (haut + h > lit - 260) {
        const sol = (X: number) => lit + Math.sin(X * .004 + 1) * 16 + Math.sin(X * .013) * 6
        for (const [plan, c, dy] of [[0, '#0c2b25', -26], [1, '#081b17', 0]] as const) {
          g.strokeStyle = plan ? '#17493d' : '#0f362e'; g.lineCap = 'round'
          herbes.forEach(([a, e, p, w], i) => { if (i % 2 !== plan) return; const X = a * l, H = (90 + e * 110) * (etroit ? .7 : 1); g.lineWidth = 3 + w * 3; g.beginPath(); g.moveTo(X, sol(X) + dy + 14); for (let k = 1; k <= 7; k++) g.lineTo(X + Math.sin(t * w + p + k * .5) * k * k * .55 + k * 3, sol(X) + dy + 14 - H * k / 7); g.stroke() })
          g.fillStyle = c; g.beginPath(); g.moveTo(0, sol(0) + dy); for (let X = 0; X <= l + 24; X += 24) g.lineTo(X, sol(X) + dy); g.lineTo(l + 24, haut + h + 60); g.lineTo(0, haut + h + 60); g.fill()
        }
        for (const [a, b, e, q, k] of galets) { const X = a * l, Y = sol(X) + 6 + b * 90, T = (5 + e * 11) * (.6 + b * .8); g.fillStyle = `rgb(${18 + k * 34} ${52 + k * 48} ${45 + k * 40})`; g.beginPath(); g.ellipse(X, Y, T, T * .55, Math.sin(q) * .2, 0, 7); g.fill(); g.fillStyle = 'rgb(200 232 219 / .1)'; g.beginPath(); g.ellipse(X - T * .2, Y - T * .2, T * .6, T * .2, 0, 0, 7); g.fill() }
      }

      // le banc suit le lecteur, évite la ligne et le doigt
      const N = etroit ? 9 : 20, mx = etroit ? l * .6 : l * .79, my = borner(haut + h * (.4 + .22 * Math.sin(t * .19)), cotes[0].y + 90, lit - 230)
      while (P.length < N) P.push({ x: mx + (r() - .5) * l * .4, y: my + (r() - .5) * 240, vx: -40, vy: 0, t: .75 + r() * .6, f: r() * 9 })
      if (Math.abs(P[0].y - my) > h * 1.6) P.forEach(p => { p.y += my - P[0].y - Math.sign(my - P[0].y) * h * .9 })
      for (const p of P) {
        g.fillStyle = ombre(p.y) > 4 ? 'rgb(143 195 177 / .36)' : `rgb(12 56 47 / ${etroit ? .26 : .42})`
        let ax = (mx + Math.cos(t * .23 + p.f * .2) * l * (etroit ? .4 : .17) - p.x) * .5, ay = (my + Math.sin(p.f * 2 + t * .3) * 95 - p.y) * .9
        for (const q of P) { const dx = p.x - q.x, dy = p.y - q.y, n = dx * dx + dy * dy; if (q !== p && n < 2300) { ax += dx * 1.6; ay += dy * 2.2 } }
        for (const [X, Y, R, F] of [[pointeur.x, pointeur.y + haut, 150, 900], [rx + x, y, 70, 400]]) { const dx = p.x - X, dy = p.y - Y, n = Math.hypot(dx, dy) || 1; if (n < R) { ax += dx / n * F * (1 - n / R); ay += dy / n * F * (1 - n / R) } }
        if (!etroit && p.x < l * .64) ax += (l * .64 - p.x) * 3
        p.vx += ax * dt; p.vy += ay * dt; const v = Math.hypot(p.vx, p.vy), max = 95 + Math.min(60, v * .2), k = v > max ? max / v : v < 26 ? 26 / Math.max(1, v) : 1; p.vx *= k; p.vy *= k * .985; p.x += p.vx * dt; p.y += p.vy * dt; p.f += dt * (3 + v * .06)
        // le corps ondule de la tête à la queue
        const a = Math.atan2(p.vy, p.vx), L = 30 * p.t, dos: number[][] = []; for (let k = 0; k <= 8; k++) { const u = k / 8; dos.push([(.5 - u) * L, Math.sin(p.f * 1.5 - u * 3.4) * u * u * L * .13, Math.sin(Math.min(1, u * 1.16 + .06) * Math.PI) ** .8 * L * .115 + .4]) }
        g.save(); g.translate(p.x, p.y); g.rotate(a); g.beginPath(); dos.forEach(([X, Y, e]) => g.lineTo(X, Y - e)); const q = dos[8]; g.lineTo(q[0] - L * .2, q[1] - L * .13); g.lineTo(q[0] - L * .12, q[1]); g.lineTo(q[0] - L * .2, q[1] + L * .13); dos.reverse().forEach(([X, Y, e]) => g.lineTo(X, Y + e)); g.closePath(); g.fill(); g.restore()
      }

      // la sonde
      const but = borner(haut + h * (etroit ? .5 : .6), 60, lit - 34), y0 = y; y = suivre(y, but, 3.2, dt); const vy = (y - y0) / Math.max(dt, .001)
      vx += (-x * 9 - vx * 1.1 + vy * .05 * Math.sin(t * 2.1) + Math.sin(t * .7) * 5) * dt; x += vx * dt
      const large = etroit ? 12 : l * .07; if (Math.abs(x) > large) { x = Math.sign(x) * large; vx *= -.3 } // la ligne ne passe jamais sur le texte
      const touche = y > lit - 40; if (touche && !pose) for (let k = 0; k < 26; k++) V.push({ x: rx + x + (r() - .5) * 30, y: lit - 4, vx: (r() - .5) * 90, vy: -10 - r() * 34, r: 8 + r() * 18, vie: 1 }); pose = touche
      bulle -= dt; if (vy > 160 && bulle < 0) { bulle = .09; B.push({ x: rx + x + (r() - .5) * 16, y: y - 20, vx: 0, vy: -50 - r() * 40, r: 1.6 + r() * 3.6, vie: 1 }) }
      g.lineWidth = 1.2; for (const b of B) { b.vie -= dt * .5; b.y += b.vy * dt; g.strokeStyle = `rgb(236 250 243 / ${(b.vie * .7).toFixed(2)})`; g.beginPath(); g.arc(b.x + Math.sin(b.y * .06) * 4, b.y, b.r, 0, 7); g.stroke() }
      for (const v of V) { v.vie -= dt * .45; v.x += v.vx * dt * v.vie; v.y += v.vy * dt * v.vie; v.r += dt * 16; g.fillStyle = `rgb(96 134 118 / ${(Math.max(0, v.vie) * .16).toFixed(3)})`; g.beginPath(); g.arc(v.x, v.y, v.r, 0, 7); g.fill() }
      for (const L of [B, V]) for (let k = L.length; k--;) if (L[k].vie <= 0) L.splice(k, 1)
      const X = rx + x, corde = (Y: number) => { const u = borner((Y - Math.max(0, haut - 40)) / Math.max(1, y - Math.max(0, haut - 40))); return rx + x * u * u }
      const profond = ombre(y) > 4
      g.strokeStyle = profond ? '#c9b48c' : '#4a3a20'; g.lineWidth = 2.4; g.beginPath(); for (let Y = Math.max(0, haut - 40); Y < y - 34; Y += 26) g.lineTo(corde(Y), Y); g.lineTo(X, y - 34); g.stroke()
      // un nœud par mètre, une lanière de cuir par étage
      g.font = `400 ${etroit ? 12 : 15}px ${police}`; g.textBaseline = 'middle'; g.textAlign = 'right'
      for (let i = 0; i < cotes.length - 1; i++) for (let m = Math.ceil(cotes[i].m) || 1; m < cotes[i + 1].m; m++) {
        const Y = cotes[i].y + (m - cotes[i].m) / (cotes[i + 1].m - cotes[i].m) * (cotes[i + 1].y - cotes[i].y); if (Y > y - 60 || Y < haut - 20) continue
        g.fillStyle = '#8a5a2c'; g.beginPath(); g.ellipse(corde(Y), Y, 4.4, 3.4, 0, 0, 7); g.fill()
        if (m === cotes[i].m) { g.beginPath(); g.moveTo(corde(Y) - 2, Y - 4); g.lineTo(corde(Y) - 30 + Math.sin(t + m) * 2, Y + 5); g.lineTo(corde(Y) - 28 + Math.sin(t + m) * 2, Y + 14); g.lineTo(corde(Y) - 1, Y + 4); g.fill() }
      }
      // le plomb : trois faces, un anneau de laiton
      g.save(); g.translate(X, y); g.rotate(-x * .004); g.scale(etroit ? .72 : 1, etroit ? .72 : 1)
      g.lineWidth = 3; g.strokeStyle = '#c99a4e'; g.beginPath(); g.arc(0, -38, 6, 0, 7); g.stroke()
      for (const [a, b, A, C, c] of [[-9, -3, -17, -6, '#5d6b6a'], [-3, 5, -6, 9, '#8b9997'], [5, 9, 9, 17, '#3d4a49']] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(a, -32); g.lineTo(b, -32); g.lineTo(C, 24); g.lineTo(C * .82, 32); g.lineTo(A * .82, 32); g.lineTo(A, 24); g.fill() }
      g.fillStyle = 'rgb(255 255 255 / .28)'; g.fillRect(-1.5, -30, 1.6, 52); g.fillStyle = '#c99a4e'; g.fillRect(-10, -33, 20, 3.4); g.fillStyle = 'rgb(6 24 20 / .35)'; g.fillRect(-13, 6, 26, 1.4); g.fillRect(-14.5, 13, 29, 1.4); g.restore()
      if (!etroit) { g.fillStyle = profond ? '#e8f3ee' : '#0c2520'; g.textAlign = 'left'; g.fillText(`${metre(y).toLocaleString(o.langue, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`, X + 30, y + 2) }
      g.restore()
    },
  }
}
