import type { ReactNode } from 'react'
import { suivre } from '@/lib/mouvement'
import { c } from './dessin'
import { VANNE_PAULE, VANNE_SAMI, type Geste, type Place, type Qui } from './journee'

const E = 'var(--encre)', W = 'var(--papier)', e1 = 'var(--eau-1)', e3 = 'var(--eau-3)', e4 = 'var(--eau-4)', e5 = 'var(--eau-5)', e6 = 'var(--eau-6)', M = 'var(--minium)'

const TORSE = 'M-12 4C-14-18-15-42-10-56Q-6-66 4-66Q13-65 14-55C17-38 15-16 13 4Z'
/** Chacun se reconnaît à sa coiffure et à son vêtement : aucun visage. Repère : la hanche pour le buste, le cou pour la tête. */
const looks: Record<Qui, { peau: string; haut: string; bas: string; tete: ReactNode; buste?: ReactNode }> = {
  ines: { peau: W, haut: W, bas: e6, buste: <path d="M-13-10H14M-14-19H15M-14-28H15M-14-37H15M-12-46H15M-11-55H14" stroke={e6} strokeWidth={3} />, tete: <><path d={c(-13, -36, 7)} fill={E} /><path d="M-11-26C-13-41 5-43 13-35C7-33 5-30 4-25C-1-24-3-18-5-11C-10-13-12-20-11-26Z" fill={E} /></> },
  paule: { peau: e1, haut: e5, bas: E, buste: <path d="M6-65L8 3M3-58l3 6 5-5" />, tete: <path d="M-12-24C-13-42 9-43 15-33C9-32 7-30 6-25C5-16 4-12-1-6C-9-6-13-14-12-24Z" fill={W} strokeWidth={2} /> },
  sami: { peau: e4, haut: W, bas: e6, buste: <><path d="M-13 3C-14-12-14-24-12-34H13C15-22 14-10 13 3Z" fill={e6} strokeWidth={2} /><path d="M-9-34L-6-64M10-34L8-64" stroke={e6} strokeWidth={5} /><path d="M0-26H11V-14H0Z" stroke={W} /></>, tete: <><path d="M-11-22C-12-14-9-9-5-7L-3-20Z" fill={E} /><path d="M-12-25C-13-41 15-42 17-27L30-25Q29-21 17-21H-12Z" fill={E} /></> },
  camille: { peau: W, haut: W, bas: E, buste: <><path d="M-13 2C-15 10-15 16-15 22H16C16 14 14 8 13 2Z" fill={W} strokeWidth={2} /><path d="M7-64L9 21M-4-6H5" /><path d="M-14-52C-26-50-27-22-24-12L-13-10Z" fill={e4} strokeWidth={2} /></>, tete: <><path d="M-10-20C-14-8-12-4-7-3L-2-18Z" fill={E} /><path d="M-13-24C-14-43 16-45 19-27L23-23H-13Z" fill={e5} strokeWidth={2} /><path d="M-6-34l6 10M2-38l4 14M10-37l1 13M4-23L6-8" /></> },
  client: { peau: e3, haut: e4, bas: e6, buste: <><path d="M-13 2C-15 12-15 20-15 26H15C16 16 14 8 13 2Z" fill={e4} strokeWidth={2} /><path d="M8-64L9 25M-5-4H4" /></>, tete: <path d="M-12-21C-19-30-10-43-2-40C4-46 17-40 15-31C8-32 6-28 4-24C0-24-4-18-5-10C-12-11-13-17-12-21Z" fill={E} /> },
  livreur: { peau: W, haut: E, bas: e4, buste: <path d="M-13-30H15" stroke={e4} strokeWidth={5} />, tete: <><path d="M-11-22C-12-14-9-9-5-7L-3-20Z" fill={E} /><path d="M-12-25C-13-41 15-42 17-27L30-25Q29-21 17-21H-12Z" fill={e5} strokeWidth={2} /></> },
}
const outils: Partial<Record<Geste, [string, string]>> = {
  ecrire: ['M-3 2L7-13', M], craie: ['M-2 0L4-12', W], telephoner: ['M-5-8h7v17h-7z', E], message: ['M-3-15h11v18h-11z', e5], lire: ['M-4-20L20-17L17 9L-6 5Z', W],
  cafe: ['M-4-6h12v11h-12zM8-4q6 1 0 7', W], reparer: ['M-2 3L13-13M10-17a5 5 0 1 0 7 6', W],
}
const CHAUSSURE = 'M-7 0V-8H4Q6-4 15-3Q18-2 18 0Z'

/** Marionnette de profil. Les membres sont des tubes : un trait d'encre, un trait de couleur par-dessus. `data-m` : les pièces que le moteur anime, dans cet ordre. */
export function Personne({ qui }: { qui: Qui }) {
  const l = looks[qui]
  const membre = (couleur: string, w: number) => <><path data-m="" strokeWidth={w + 5} /><path data-m="" stroke={couleur} strokeWidth={w} /></>
  return (
    <g data-gens={qui}>
      {membre(l.haut, 8.4)}<circle data-m="" r={5.4} fill={l.peau} strokeWidth={2.2} />
      <path data-m="" d={CHAUSSURE} fill={E} />{membre(l.bas, 12)}
      <path data-m="" d={CHAUSSURE} fill={E} />{membre(l.bas, 12)}
      <g data-m="">
        <g data-m=""><path d="M-3 4V-8H5V4" fill={l.peau} strokeWidth={2.2} /><circle cx={3} cy={-21} r={14.5} fill={l.peau} strokeWidth={2.4} />{l.tete}</g>
        <path d={TORSE} fill={l.haut} strokeWidth={2.4} />{l.buste}
      </g>
      <path data-m="" strokeWidth={2} />
      {membre(l.haut, 8.4)}<circle data-m="" r={5.4} fill={l.peau} strokeWidth={2.2} />
    </g>
  )
}

/** Deux os et une cible : renvoie l'articulation et l'extrémité atteinte. */
function plier(ox: number, oy: number, tx: number, ty: number, a: number, b: number, s: number) {
  let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || 1
  const max = a + b - .05
  if (d > max) { dx *= max / d; dy *= max / d; d = max }
  const q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q))
  return [ox + (dx * q - s * dy * h) / d, oy + (dy * q + s * dx * h) / d, ox + dx, oy + dy]
}
const n = (x: number) => x.toFixed(1)
const { sin, cos, PI, max, min } = Math

/** Où vont les deux mains, l'inclinaison du buste et celle de la tête, en degrés. Repère : la hanche, vers l'avant et vers le bas. */
function pose(g: Geste, qui: Qui, T: number): [number, number, number, number, number, number] {
  const assise = qui === 'paule'
  switch (g) {
    case 'parler': return [27 + 4 * sin(T * 2.6), -38 + 7 * sin(T * 1.9), 9, 0, 2, 3 * sin(T * 1.3)]
    case 'attendre': return [17, -31, 15, -36, -3, 4 * sin(T * .7)]
    case 'ecrire': return qui === 'ines' ? [37 + 4 * sin(T * 9), -20 + 1.6 * sin(T * 15), 25, -18, 12, 16] : [26 + 3 * sin(T * 9), -26 + 1.6 * sin(T * 15), 24, -16, 8, 20]
    case 'craie': return [16 + 6 * sin(T * 7), -112 + 4 * sin(T * 11), 8, 0, -2, -14]
    case 'taper': return [47 + 2.5 * sin(T * 17), -36 + 2.5 * sin(T * 23), 40 + 2.5 * sin(T * 19 + 1), -36 + 2.5 * sin(T * 21 + 2), 9, 9]
    case 'tendre': return [47, -36, 10, -4, 5, 4]
    case 'telephoner': return [9, -82, 12 + 3 * sin(T * 2), -12 + 4 * sin(T * 1.4), 0, 5]
    case 'message': return [24, -36, 20, -30, 2, 20]
    case 'lire': return assise ? [30, -42, 34, -36, 5, 14] : [24, -36, 28, -30, 0, 16]
    case 'reparer': return [48 + 7 * cos(T * 3), -24 + 9 * sin(T * 3), 44, -44, 13, 12]
    case 'devoiler': return [28 + 2 * sin(T * 2), -28, 33, -2 + 3 * sin(T * 2.4), 9, 14]
    case 'pousser': return [19, -15, 23, -14, 5, 0]
    case 'porter': return [27, -12, 30, -10, -4, 0]
    case 'ranger': return [22 + 3 * sin(T * 1.6), -92 + 6 * sin(T * 1.6), 28 + 3 * sin(T * 1.6), -82 + 6 * sin(T * 1.6), 0, -12]
    case 'cafe': return [17, -48 - 12 * max(0, sin(T * .8)), 6, assise ? -20 : 3, 0, -4 * max(0, sin(T * .8))]
    case 'content': return [17, -108 + 5 * sin(T * 6), -9, -106 + 5 * sin(T * 6 + 1), -3, -8]
    default: return [7 + sin(T * 1.1), 3, 1, 4, 0, 2 * sin(T * .6)]
  }
}

export type Corps = { el: SVGGElement; m: SVGElement[]; v: number[]; peau: string; /** main de devant, en unités du dessin */ main: [number, number]; vu: boolean; outil: string }
export function reveiller(el: SVGGElement): Corps {
  const m = [...el.querySelectorAll<SVGElement>('[data-m]')]
  return { el, m, v: [], peau: looks[el.dataset.gens as Qui].peau, main: [0, 0], vu: false, outil: '' }
}

/** Pose une marionnette. T : temps réel, pour les petits gestes ; les mains rejoignent leur cible en douceur, quelle que soit la vitesse du curseur. */
export function articuler(b: Corps, qui: Qui, p: Place, T: number, dt: number) {
  const assis = !p.allure && (qui === 'paule' ? p.x === 330 : qui === 'camille' && p.x === 24) ? 1 : 0
  const cible = pose(p.geste, qui, T + qui.length * 1.7)
  const phi = p.d / 88 * 2 * PI, marche = p.allure * (p.geste === 'pousser' ? .8 : 1)
  if (marche && p.geste === 'repos') { cible[0] = 5 - 19 * marche * sin(phi); cible[1] = 0; cible[2] = 5 + 19 * marche * sin(phi); cible[3] = 0; cible[4] = 4 * marche }
  if (!b.v.length) b.v = [...cible, p.sens, assis]
  const v = b.v
  // v : main proche x y, main lointaine x y, buste, tête, sens, assise
  cible.forEach((x, i) => { v[i] = suivre(v[i], x, 13, dt) })
  v[6] = suivre(v[6], p.sens, 15, dt); v[7] = suivre(v[7], assis, 9, dt)
  const bas = 92 - 42 * v[7] - marche * 2 * Math.abs(cos(phi)), hy = -bas, inc = v[4] * PI / 180
  if (p.geste === 'vanne') { const [vx, vy] = qui === 'paule' ? VANNE_PAULE : VANNE_SAMI, a = T * 3; const k = 1 - Math.exp(-16 * dt); v[0] += ((vx - p.x) * p.sens + 8 * cos(a) - v[0]) * k; v[1] += (vy - p.y - hy + 8 * sin(a) - v[1]) * k }
  const ep = (dx: number) => [dx * cos(inc) + 57 * sin(inc), hy - 57 * cos(inc) + dx * sin(inc)]
  const bras = (dx: number, x: number, y: number) => { const [ox, oy] = ep(dx); return [ox, oy, ...plier(ox, oy, x, hy + y, 31, 31, 1)] }
  const jambe = (k: number) => {
    const u = ((phi / (2 * PI) + k * .5) % 1 + 1) % 1, S = 46
    const fx = u < .55 ? S / 2 - S * u / .55 : -S / 2 + S * (u - .55) / .45, leve = u < .55 ? 0 : 15 * sin(PI * (u - .55) / .45), pied = u < .1 ? -14 * (1 - u / .1) : u > .42 && u < .8 ? 34 * sin(PI * (u - .42) / .38) : 0
    const x = marche * fx + (1 - marche) * (k ? 7 : -6) + v[7] * (k ? 40 : 34), y = p.pente * marche * fx - marche * leve
    return { x, y, a: pied * marche, os: plier(k ? 2 : -2, hy, x, y - 7, 45, 44, -1) }
  }
  const m = b.m, d = (i: number, s: string) => { m[i].setAttribute('d', s); m[i + 1].setAttribute('d', s) }, pose2 = (i: number, x: number, y: number, a = 0) => m[i].setAttribute('transform', `translate(${n(x)} ${n(y)})${a ? ` rotate(${n(a)})` : ''}`)
  const B = bras(5, v[2], v[3]), A = bras(0, v[0], v[1])
  d(0, `M${n(B[0])} ${n(B[1])}L${n(B[2])} ${n(B[3])}L${n(B[4])} ${n(B[5])}`); pose2(2, B[4], B[5])
  ;[jambe(1), jambe(0)].forEach((j, i) => { const o = 3 + i * 3; pose2(o, j.x, j.y, j.a); d(o + 1, `M${i ? -2 : 2} ${n(hy)}L${n(j.os[0])} ${n(j.os[1])}L${n(j.os[2])} ${n(j.os[3])}`) })
  pose2(9, 0, hy, v[4]); m[10].setAttribute('transform', `translate(3 -66) rotate(${n(v[5] - v[4] * .5)})`)
  const cle = p.allure ? '' : p.geste
  if (cle !== b.outil) { b.outil = cle; const o = outils[cle as Geste]; m[11].setAttribute('d', o?.[0] ?? ''); m[11].setAttribute('fill', cle === 'ecrire' || cle === 'craie' ? 'none' : o?.[1] ?? 'none'); m[11].setAttribute('stroke', cle === 'ecrire' || cle === 'craie' ? o![1] : E); m[11].setAttribute('stroke-width', cle === 'ecrire' || cle === 'craie' ? '4' : '2'); m[14].setAttribute('fill', ['ecrire', 'craie', 'taper', 'vanne'].includes(cle) ? M : b.peau); m[2].setAttribute('fill', cle === 'taper' ? M : b.peau) }
  pose2(11, A[4], A[5]); d(12, `M${n(A[0])} ${n(A[1])}L${n(A[2])} ${n(A[3])}L${n(A[4])} ${n(A[5])}`); pose2(14, A[4], A[5])
  b.el.setAttribute('transform', `translate(${n(p.x)} ${n(p.y)}) scale(${min(1, max(-1, v[6])).toFixed(3)} 1)`)
  b.main = [p.x + p.sens * A[4], p.y + A[5]]
}
