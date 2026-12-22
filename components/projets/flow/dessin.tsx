import type { CSSProperties, ReactNode, SVGProps } from 'react'
import s from './coupe.module.css'

/** Unités du dessin : 114 = 1 mètre. Point de fuite au repos, distance de l'œil au plan de coupe, profondeur où vivent les gens. */
export const VX = 948, VY = 360, OEIL = 1250, GENS = 185
/** deux épaisseurs de trait : ce qui fait silhouette, ce qui détaille */
export const GRAS = 2.8, FIN = 1.1

type P = [number, number]
const a = (x: number) => Math.round(x * 10) / 10
/** 0 au plan de coupe, tend vers 1 à l'infini */
export const prof = (z: number) => z / (OEIL + z)
export const pt = (x: number, y: number, z = 0) => { const k = prof(z); return `${a(x + k * (VX - x))} ${a(y + k * (VY - y))}` }

/** rectangle, cercle : de quoi écrire un objet entier dans un seul tracé */
export const r = (x: number, y: number, w: number, h: number) => `M${a(x)} ${a(y)}h${a(w)}v${a(h)}h${a(-w)}z`
export const c = (x: number, y: number, q: number) => `M${a(x - q)} ${a(y)}a${a(q)} ${a(q)} 0 1 0 ${a(2 * q)} 0a${a(q)} ${a(q)} 0 1 0 ${a(-2 * q)} 0z`
export const suite = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')

/** Dessin à plat posé à la profondeur z : il glisse d'autant plus que le point de fuite bouge et qu'il est loin. */
export function Plan({ z, className = '', style, ...p }: { z: number } & SVGProps<SVGGElement>) {
  return <g className={`${s.plan} ${className}`} style={{ '--k': prof(z).toFixed(4), ...style } as CSSProperties} {...p} />
}

/** Face qui fuit vers le fond : le segment AB de la coupe, tiré de z0 à z1. Elle se cisaille avec le point de fuite, sans recalculer un seul point.
 *  `trace` dessine dessus : on lui donne p(u, z), u allant de A à B. */
export function Fuite({ A, B, z: [z0, z1], trace, ...p }: { A: P; B: P; z: [number, number]; trace?: (p: (u: number, z: number) => string) => string } & Omit<SVGProps<SVGPathElement>, 'z'>) {
  const n: P = [B[1] - A[1], A[0] - B[0]], cste = n[0] * A[0] + n[1] * A[1], w = n[0] * VX + n[1] * VY - cste
  const q = (u: number, z: number) => pt(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, z)
  const v = (x: number) => (x / w).toPrecision(5)
  return <path className={s.fuite} style={{ '--a': v(n[0]), '--b': v(n[1]), '--c': v(-cste) } as CSSProperties} d={trace ? trace(q) : `M${q(0, z0)}L${q(1, z0)}L${q(1, z1)}L${q(0, z1)}z`} {...p} />
}

/** Volume simple : côtés, dessus (ou dessous) puis face. Les faces cachées sont recouvertes par la face avant. */
export function Boite({ x: [x0, x1], y: [y0, y1], z, face = 'var(--papier)', dessus = 'var(--eau-1)', cote = 'var(--eau-3)', trait = GRAS, children }: { x: P; y: P; z: P; face?: string; dessus?: string; cote?: string; trait?: number; children?: ReactNode }) {
  return (
    <g strokeWidth={trait}>
      <Fuite A={[x0, y0]} B={[x0, y1]} z={z} fill={cote} />
      <Fuite A={[x1, y0]} B={[x1, y1]} z={z} fill={cote} />
      {y0 > VY && <Fuite A={[x0, y0]} B={[x1, y0]} z={z} fill={dessus} />}
      {y1 < VY && <Fuite A={[x0, y1]} B={[x1, y1]} z={z} fill={cote} />}
      <Plan z={z[0]}><path d={r(x0, y0, x1 - x0, y1 - y0)} fill={face} /><g strokeWidth={FIN}>{children}</g></Plan>
    </g>
  )
}

/** Roue : pneu, jante, rayons, moyeu. `voile` déforme la jante, comme avant la réparation. */
export function Roue({ voile = 0 }: { voile?: number }) {
  const R = (q: number) => suite(33, i => { const t = i / 32 * Math.PI * 2, e = q + voile * Math.sin(t * 2 + .6); return `${i ? 'L' : 'M'}${a(e * Math.cos(t))} ${a(e * Math.sin(t))}` }) + 'z'
  return <>
    <path d={voile ? R(37) : c(0, 0, 37)} strokeWidth={4.6} />
    <path d={(voile ? R(32.5) : c(0, 0, 32.5)) + suite(18, i => { const t = i / 18 * Math.PI * 2, g = t + (i % 2 ? .22 : -.22); return `M${a(3 * Math.cos(g))} ${a(3 * Math.sin(g))}L${a(32 * Math.cos(t))} ${a(32 * Math.sin(t))}` })} strokeWidth={.8} />
    <circle r={3.6} fill="var(--encre)" stroke="none" />
  </>
}

/** Cadre et accessoires, repère au moyeu arrière, avant du vélo vers la droite. Les roues sont posées à part pour pouvoir tourner. */
export function Cadre({ teinte = 'var(--eau-5)', panier = true }: { teinte?: string; panier?: boolean }) {
  const tubes = 'M0 0L49.5 7.4L32.3-49.5M0 0L32.3-49.5L90-55.8M49.5 7.4L93.5-44', fourche = 'M93.5-45.5C97-28 103-10 114 0'
  return <>
    <path d={tubes} stroke="var(--encre)" strokeWidth={7.4} />
    <path d={fourche} stroke="var(--encre)" strokeWidth={6.6} />
    <path d={tubes} stroke={teinte} strokeWidth={4.2} />
    <path d={fourche} stroke={teinte} strokeWidth={3.6} />
    <path d="M89-60.5L94.5-40" stroke="var(--encre)" strokeWidth={7} />
    <path d="M32.3-49.5L28.8-61M87.5-61L86-68.5C92-71 100-70 101-65M84-68.5L73-66.5" strokeWidth={3} />
    <path d="M71-67H80" strokeWidth={5.5} />
    <path d="M14-63.5C22-67 34-65.5 46-63C44-59.5 36-60 30-58.5C24-57.5 16-59 14-63.5Z" fill="var(--encre)" strokeWidth={1.5} />
    <path d="M-41-9A42 42 0 0 1 14-39.6M76-18A42 42 0 0 1 143-30" strokeWidth={2.2} />
    <path d="M0-5L49-3M0 5L49 17" strokeWidth={1.4} />
    <circle cx={49.5} cy={7.4} r={10} fill="var(--papier)" strokeWidth={2} /><circle cx={49.5} cy={7.4} r={6} strokeWidth={.8} />
    <path d="M49.5 7.4L62 22M56 22.5H69" strokeWidth={3} />
    {panier && <><path d="M101-62H132L127-38H106Z" fill="var(--papier)" strokeWidth={2} /><path d="M103-54H130M105-46H128M109-62L111-38M116.5-62V-38M124-62L122-38" strokeWidth={.9} /></>}
  </>
}
