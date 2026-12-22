import { borner, lisser, melanger } from '@/lib/mouvement'
import type { Onde } from '@/lib/onde'

/** Cotes lues dans la page : les bassins sont de vrais éléments, le dessin s'aligne dessus. */
export type Cotes = { vw: number; vh: number; x0: number; w: number; pas: number; y0: number; d: number; mer: number }
export const N = 8
/** Une demande passe un bassin par unité de temps : elle tombe (0 à .2), l'eau travaille (.2 à .8), elle repart (.8 à 1). */
export const TRAVAIL = .64, FIN = N + TRAVAIL
export const plein = (i: number, p: number) => lisser(i + .2, i + .6, p)
const gauche = (c: Cotes, i: number) => c.x0 + i * c.w, haut = (c: Cotes, i: number) => c.y0 + i * c.pas
export const largeur = (c: Cotes, i: number) => i < N ? c.w : c.mer
export const surface = (c: Cotes, i: number, p: number) => haut(c, i) + c.d * (1 - melanger(.1, 1, plein(i, p)))

/** Où est la goutte, et dans quelle direction elle file. */
export function goutte(c: Cotes, p: number, ondes: Onde[]) {
  const i = Math.min(N, Math.floor(p)), f = p - i, W = largeur(c, i), x = gauche(c, i), y = surface(c, i, p), depuis = haut(c, i) - c.pas - (i ? 0 : 26)
  const vague = (u: number) => { const o = ondes[i]; return o.h[Math.round(borner(u) * (o.n - 1))] }
  if (f < .2) { const u = f / .2; return { i, x: melanger(x - 14, x + 78, u), y: melanger(depuis, y - 8, u * u), etire: u * .5, penche: melanger(1.2, .35, u) } }
  const repos = 78 / W, pousse = f < .8 ? melanger(repos, .74, lisser(.2, .8, f)) : melanger(.74, 1, ((f - .8) / .2) ** 1.6)
  return { i, x: x + W * pousse, y: Math.min(haut(c, i) + c.d - 24, y - 8 - borner(vague(pousse), -14, 14) + (f < .42 ? Math.sin((f - .2) / .22 * Math.PI) * 34 : 0)), etire: 0, penche: 0 }
}

type Eclat = { x: number; y: number; vx: number; vy: number }
export function dessiner(g: CanvasRenderingContext2D, c: Cotes, cam: { x: number; y: number }, p: number, t: number, ondes: Onde[], eclats: Eclat[], coule: boolean) {
  const bas = cam.y + c.vh
  g.clearRect(0, 0, c.vw, c.vh); g.save(); g.translate(-cam.x, -cam.y)
  const vus = Array.from({ length: N + 1 }, (_, i) => i).filter(i => gauche(c, i) < cam.x + c.vw + 40 && gauche(c, i) + largeur(c, i) > cam.x - 40)

  // fond des bassins, à l'ombre
  for (const i of vus) { const x = gauche(c, i), y = haut(c, i); const d = g.createLinearGradient(0, y - 10, 0, y + c.d); d.addColorStop(0, 'rgb(8 23 20 / .10)'); d.addColorStop(1, 'rgb(8 23 20 / .26)'); g.fillStyle = d; g.fillRect(x, y + 2, largeur(c, i), c.d) }

  // l'eau de chaque bassin
  for (const i of vus) {
    const x = gauche(c, i), W = largeur(c, i), y = surface(c, i, p), fond = haut(c, i) + c.d, o = ondes[i], d = g.createLinearGradient(0, haut(c, i), 0, fond)
    d.addColorStop(0, '#22695a'); d.addColorStop(1, '#103a32'); g.fillStyle = d
    g.beginPath(); g.moveTo(x, fond); for (let k = 0; k < o.n; k++) g.lineTo(x + W * k / (o.n - 1), Math.min(fond - 5, y - o.h[k])); g.lineTo(x + W, fond); g.fill()
    g.strokeStyle = '#d9efe6'; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k < o.n; k++) g.lineTo(x + W * k / (o.n - 1), Math.min(fond - 5, y - o.h[k])); g.stroke()
  }

  // la pierre, en coupe
  const mur = new Path2D(); mur.moveTo(cam.x - 50, haut(c, 0) - c.pas); mur.lineTo(c.x0, haut(c, 0) - c.pas); mur.lineTo(c.x0, haut(c, 0) + c.d)
  for (let i = 0; i <= N; i++) { const x = gauche(c, i) + largeur(c, i), y = haut(c, i); mur.lineTo(x - (i < N ? 22 : 0), y + c.d); if (i < N) { mur.lineTo(x - 22, y + 2); mur.lineTo(x, y + 2); mur.lineTo(x, y + c.pas + c.d) } }
  mur.lineTo(gauche(c, N) + c.mer, bas + 60); mur.lineTo(cam.x - 50, bas + 60); mur.closePath()
  g.fillStyle = '#e2eae6'; g.fill(mur); g.save(); g.clip(mur)
  g.strokeStyle = 'rgb(8 23 20 / .2)'; g.lineWidth = 1.5; g.beginPath()
  for (let r = Math.floor(cam.y / 36); r * 36 < bas; r++) { const y = r * 36 + 8; g.moveTo(cam.x, y); g.lineTo(cam.x + c.vw, y); for (let k = Math.floor(cam.x / 104) - 1; k * 104 < cam.x + c.vw; k++) { const x = k * 104 + (r % 2 ? 52 : 0); g.moveTo(x, y); g.lineTo(x, y + 36) } }
  g.stroke(); g.restore()
  g.strokeStyle = '#081714'; g.lineWidth = 2.5; g.lineJoin = 'bevel'; g.stroke(mur)

  // les chutes : une seule courbe chacune, qui s'amincit une fois la demande passée
  for (const i of vus) {
    const debit = lisser(i - .24, i + .05, p) * melanger(1, .42, lisser(i + .6, i + 1.2, p)); if (debit < .02) continue
    const x = gauche(c, i), y = haut(c, i) - c.pas + (i ? 2 : -26), y2 = surface(c, i, p) + 4
    const trait = () => { g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 2, y); g.quadraticCurveTo(x + 34, y, x + 40, y2) }
    g.lineCap = 'butt'; g.strokeStyle = '#22695a'; g.lineWidth = 3 + debit * 13; trait(); g.stroke()
    g.strokeStyle = '#bfe3d6'; g.lineWidth = 1 + debit * 2.5; g.setLineDash([16, 13]); g.lineDashOffset = -t * 170; trait(); g.stroke(); g.setLineDash([])
    if (coule) ondes[i].toucher(40 / largeur(c, i), -.11 * debit, .03)
  }
  // le bec de la première chute sort de la feuille
  if (vus[0] === 0) { const y = haut(c, 0) - c.pas - 26; g.fillStyle = '#7c3c20'; g.strokeStyle = '#081714'; g.beginPath(); g.moveTo(c.x0 - 46, y - 13); g.lineTo(c.x0 + 4, y - 13); g.lineTo(c.x0 + 4, y + 13); g.lineTo(c.x0 - 46, y + 13); g.closePath(); g.fill(); g.stroke() }

  g.fillStyle = '#d9efe6'; for (const e of eclats) { g.beginPath(); g.arc(e.x, e.y, 3.2, 0, 7); g.fill() }

  if (p > 0 && p < FIN) {
    const { x, y, etire, penche } = goutte(c, p, ondes), r = 19 * (1 - lisser(N + .3, FIN, p))
    g.save(); g.translate(x, y); g.rotate(-penche); g.scale(1 - etire * .3, 1 + etire * .6)
    g.beginPath(); g.moveTo(0, -r * 1.7); g.bezierCurveTo(r * .5, -r * .8, r, -r * .4, r, r * .15); g.arc(0, r * .15, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .4, -r * .5, -r * .8, 0, -r * 1.7)
    g.fillStyle = '#f4f8f6'; g.fill(); g.strokeStyle = '#081714'; g.lineWidth = 2.5; g.stroke()
    g.strokeStyle = '#4fa08a'; g.lineWidth = 3; g.beginPath(); g.arc(0, r * .15, r * .58, .3, 1.5); g.stroke(); g.restore()
  }
  g.restore()
}
export type { Eclat }
