import type { CSSProperties, ReactNode, SVGProps } from 'react'
import type { Metier } from '@/content/sites'

/** Un dessin par métier, en trois plans (fond, sujet, avant) et quatre encres (--a à --d). Chaque style le redessine à sa façon par le CSS :
 *  aplats, contours, trames, profondeur. `pathLength` permet de tracer tous les contours à la même allure. */
type S = SVGProps<SVGPathElement>
const P = (p: S) => <path pathLength={1} {...p} />
const C = ({ x, y, r, ...p }: Omit<S, 'x' | 'y' | 'r'> & { x: number; y: number; r: number }) => <P d={`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`} {...p} />
const a = 'var(--a)', b = 'var(--b)', c = 'var(--c)', d = 'var(--d)', trait = { fill: 'none', stroke: 'var(--trait)', strokeWidth: 3 }
const fond = <P d="M-400-300H800V800H-400Z" fill={a} />
const fenetre = (x: number, y: number, allumee: boolean) => <g key={`${x}${y}`}><P d={`M${x} ${y + 62}V${y + 20}a19 19 0 0 1 38 0V${y + 62}Z`} fill={allumee ? d : c} /><P d={`M${x + 19} ${y + 2}V${y + 62}M${x} ${y + 34}H${x + 38}`} {...trait} strokeWidth={2} /></g>
const tournesol = (x: number, y: number, r: number, bas: number) => <g key={x}>
  <P d={`M${x} ${y}C${x + 14} ${y + 90} ${x - 12} ${y + 150} ${x} ${bas}`} {...trait} strokeWidth={6} />
  <P d={`M${x} ${y + 120}C${x + 50} ${y + 70} ${x + 76} ${y + 96} ${x + 84} ${y + 78}C${x + 84} ${y + 126} ${x + 40} ${y + 146} ${x} ${y + 134}Z`} fill={c} />
  {Array.from({ length: 13 }, (_, i) => <P key={i} transform={`rotate(${i * 27.7} ${x} ${y})`} d={`M${x} ${y - r * .3}C${x - r * .42} ${y - r * .8} ${x - r * .1} ${y - r * 1.2} ${x} ${y - r * 1.3}C${x + r * .1} ${y - r * 1.2} ${x + r * .42} ${y - r * .8} ${x} ${y - r * .3}`} fill={b} />)}
  <C x={x} y={y} r={r * .46} fill={c} />
</g>

const dessins: Record<Metier, [ReactNode, ReactNode, ReactNode]> = {
  restaurant: [<>{fond}<P d="M-400 170L800-10V430L-400 610Z" fill={c} /><P d="M-400 212L800 32M-400 568L800 388" {...trait} stroke={a} strokeWidth={5} /></>,
    <><C x={206} y={258} r={150} fill={d} /><C x={206} y={258} r={112} {...trait} strokeWidth={2} />
      <P d="M126 250C120 200 176 176 204 206C238 180 292 210 276 256C292 306 240 330 208 308C168 332 122 306 126 250Z" fill={a} /><C x={200} y={256} r={30} fill={b} />
      {[[142, 200, 19], [270, 196, 16], [290, 300, 20], [150, 326, 17], [214, 345, 14]].map(([x, y, r]) => <g key={x}><C x={x} y={y} r={r} fill={c} /><C x={x} y={y} r={r * .55} {...trait} stroke={d} /></g>)}
      <P d="M232 220C262 150 330 160 336 132C348 190 296 232 240 232Z" fill={c} /><P d="M238 228C272 196 306 184 328 152" {...trait} stroke={d} strokeWidth={2} /></>,
    <><P d="M24 96V176C24 204 38 214 44 216V420C44 434 58 434 58 420V216C66 214 78 204 78 176V96H70V170H56V96H46V170H32V96Z" fill={b} /><P d="M372 88C392 130 394 210 382 262H378V420C378 434 362 434 362 420V88Z" fill={b} /></>],
  artisan: [<>{fond}<P d="M-400 396H800V800H-400Z" fill={c} /><P d="M30 40L176 80V330L30 310Z" fill={d} /><P d="M103 60V320M30 175L176 196" {...trait} stroke={a} strokeWidth={6} /><P d="M60 500L210 410H400L300 500Z" fill={d} opacity={.35} /></>,
    <><P d="M262 292L276 292L290 424L278 424ZM138 312L150 312L132 440L120 440Z" fill={c} /><P d="M132 96L147 94L156 322L140 322ZM262 80L277 82L280 300L265 300Z" fill={b} />
      <P d="M126 86C176 58 240 48 284 72L282 112C236 92 178 98 130 124Z" fill={b} /><P d="M167 108L178 106L182 306L171 308ZM199 101L210 100L212 304L201 306ZM231 98L242 98L243 300L232 302Z" fill={b} />
      <P d="M124 316L280 290L322 338L148 372Z" fill={b} /><P d="M148 372L322 338V354L148 390Z" fill={c} /><P d="M150 386L166 384L172 486L158 488ZM304 356L320 352L330 452L317 454Z" fill={b} /></>,
    <><P d="M66 452C40 430 62 396 92 408C122 420 112 460 84 456C66 452 70 430 86 430" {...trait} stroke={d} strokeWidth={9} /><P d="M352 470C330 452 344 426 366 434C388 444 380 470 362 466" {...trait} stroke={d} strokeWidth={8} /><P d="M214 478C250 460 270 492 300 474" {...trait} stroke={d} strokeWidth={8} /></>],
  photographe: [<>{fond}<C x={268} y={168} r={58} fill={d} /><P d="M-400 262C-160 220-40 230 90 246C220 262 300 214 420 226C560 236 700 200 800 214V800H-400Z" fill={d} opacity={.5} /></>,
    <><P d="M-400 330C-200 300-60 330 60 300C150 276 196 218 236 214C300 252 340 300 430 306C600 316 700 270 800 290V800H-400Z" fill={b} /><P d="M236 214C224 262 262 288 246 330C230 378 160 392 150 460C146 500 170 520 180 800H800V290C700 270 600 316 430 306C340 300 300 252 236 214Z" fill={c} /></>,
    <><P d="M-400 420C-240 372-80 420 40 410C170 400 240 440 400 420C560 400 700 430 800 412V800H-400Z" fill={b} /><P d="M-400 420C-240 372-80 420 40 410C110 404 90 446 150 462C230 484 160 560 200 800H-400Z" fill={d} opacity={.28} /><P d="M322 424L326 388C322 380 324 372 330 372C336 372 338 380 334 388L340 424Z" fill={c} /></>],
  cabinet: [<>{fond}<P d="M46 420V178a88 88 0 0 1 176 0V420Z" fill={d} /><P d="M46 420V178a88 88 0 0 1 60-84V420Z" fill={c} opacity={.5} /><P d="M222 210L400 60V-10L222 130Z" fill={d} opacity={.45} /></>,
    <><P d="M-400 800V462H40V422H92V382H144V342H196V302H248V262H300V222H352V182H800V800Z" fill={b} /><P d="M40 462V422H92V382H144V342H196V302H248V262H300V222H352V182H366V196H314V236H262V276H210V316H158V356H106V396H54V462Z" fill={d} /><P d="M66 330L378 90M66 330V422M170 250V342M274 170V262M378 90V182" {...trait} strokeWidth={6} /></>,
    <><P d="M-60-300H26V800H-60Z" fill={c} /><P d="M-14-300V800M8-300V800" {...trait} stroke={a} strokeWidth={3} /><P d="M400 500V356C350 372 336 420 350 500ZM400 420C370 330 330 340 312 322C314 390 350 430 400 440Z" fill={c} /></>],
  boutique: [<>{fond}<P d="M-400 418H800V800H-400Z" fill={c} /><P d="M250-300H800V418H250Z" fill={d} opacity={.55} /></>,
    <><P d="M262 176H330L340 418H252Z" fill={c} /><P d="M333 206C378 202 384 306 337 312" {...trait} stroke={c} strokeWidth={13} /><P d="M262 176L246 160H330V176Z" fill={c} />
      <P d="M112 418C44 350 60 252 120 218C132 210 130 188 112 166H190C172 188 170 210 182 218C242 252 258 350 190 418Z" fill={b} /><P d="M112 418C44 350 60 252 120 218C132 210 130 188 112 166H138C142 200 150 214 140 226C96 262 92 350 142 418Z" fill={d} opacity={.35} /><P d="M70 300C110 282 190 322 231 296" {...trait} stroke={d} strokeWidth={7} />
      <P d="M208 356H344C344 404 312 418 276 418C240 418 208 404 208 356Z" fill={d} /><P d="M209 372C250 384 300 360 343 374" {...trait} stroke={b} strokeWidth={6} /></>,
    <><P d="M152 190C140 120 178 80 158 16M156 112C176 96 196 98 210 84M158 74C140 62 124 64 112 50" {...trait} strokeWidth={5} />{[[158, 16], [214, 80], [108, 46], [186, 94], [132, 58]].map(([x, y]) => <P key={x} transform={`rotate(${x * 3} ${x} ${y})`} d={`M${x} ${y + 16}C${x - 18} ${y + 2} ${x - 8} ${y - 18} ${x} ${y - 24}C${x + 8} ${y - 18} ${x + 18} ${y + 2} ${x} ${y + 16}Z`} fill={b} />)}</>],
  association: [<>{fond}<C x={86} y={110} r={46} fill={d} /><P d="M-400 350C-200 290-40 300 80 330C200 356 300 290 420 300C560 312 700 290 800 300V800H-400Z" fill={d} /><P d="M250 300V216L300 178L350 216V300Z" fill={c} /><P d="M238 224L300 172L362 224" {...trait} strokeWidth={7} /></>,
    <>{tournesol(210, 170, 62, 520)}{tournesol(108, 262, 44, 520)}{tournesol(312, 296, 40, 520)}</>,
    <><P d="M-400 446C-200 420 0 452 130 440C260 430 320 456 420 440C600 420 700 446 800 436V800H-400Z" fill={c} /><P d="M34 372H128V462H34Z" fill={b} /><P d="M128 440L186 380L176 370L128 404ZM170 358L200 388L208 380L178 350Z" fill={b} /><P d="M46 372C50 316 114 320 116 372" {...trait} stroke={b} strokeWidth={9} /></>],
  musicien: [<>{fond}<C x={200} y={250} r={176} fill={d} /><P d="M-400 470H800V800H-400Z" fill={c} /></>,
    <g transform="rotate(9 200 300)"><P d="M200 168C240 160 268 184 266 220C264 250 238 258 240 286C242 312 288 320 288 378C288 432 248 456 200 456C152 456 112 432 112 378C112 320 158 312 160 286C162 258 136 250 134 220C132 184 160 160 200 168Z" fill={b} />
      <P d="M189 60H211L214 330H186Z" fill={c} /><P d="M186 62C176 34 190 18 204 20C222 22 224 46 206 48C196 48 196 36 204 36" {...trait} stroke={c} strokeWidth={9} /><P d="M176 74H224M176 88H224" {...trait} stroke={c} strokeWidth={5} />
      <P d="M172 352H228L222 340H178ZM184 400H216L208 448H192Z" fill={c} /><P d="M160 326C148 334 168 352 154 366M240 326C252 334 232 352 246 366" {...trait} stroke={c} strokeWidth={5} /><P d="M194 60V400M200 60V400M206 60V400M200 456V500" {...trait} stroke={d} strokeWidth={1.6} /></g>,
    <><P d="M60 420L352 236L356 243L64 427Z" fill={c} /><P d="M60 430L350 250" {...trait} strokeWidth={2} /><P d="M40 424L72 404L80 418L50 438Z" fill={c} /></>],
  hotel: [<>{fond}<C x={96} y={250} r={64} fill={d} /><P d="M-400 288H800V800H-400Z" fill={b} opacity={.55} /><P d="M30 304H162M48 322H144M62 340H130M80 358H112" {...trait} stroke={d} strokeWidth={5} /></>,
    <><P d="M170 128H352V440H170Z" fill={d} /><P d="M158 112H364V132H158Z" fill={b} /><P d="M232 112V76H290V112Z" fill={d} /><P d="M222 78L261 44L300 78Z" fill={b} /><P d="M320 128H352V440H320Z" fill={c} opacity={.3} />
      {[150, 236].flatMap((y, i) => [184, 242, 300].map((x, j) => fenetre(x, y, (i + j) % 2 === 0)))}{[184, 242, 300].map(x => <P key={x} d={`M${x - 6} 330H${x + 44}L${x + 52} 352H${x - 14}Z`} fill={b} />)}{[184, 300].map(x => fenetre(x, 360, true))}<P d="M242 440V368H280V440Z" fill={c} /></>,
    <><P d="M-400 432C-200 420 100 424 180 436C300 448 600 426 800 436V800H-400Z" fill={c} /><P d="M60 440C70 340 52 270 74 196" {...trait} stroke={c} strokeWidth={11} />{[-96, -62, -24, 18, 58, 100].map(r => <P key={r} transform={`rotate(${r} 74 196)`} d="M74 200C64 160 66 116 82 84C98 122 92 168 80 202Z" fill={c} />)}</>],
}

/** `cadre` : portion du dessin, pour les vignettes. */
export function Dessin({ metier, cadre = '0 0 400 500', className, style, plans = [0, 1, 2] }: { metier: Metier; cadre?: string; className?: string; style?: CSSProperties; plans?: number[] }) {
  return <svg className={className} style={style} viewBox={cadre} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{plans.map(i => <g key={i} data-plan={i}>{dessins[metier][i]}</g>)}</svg>
}
export const vignettes = ['40 60 220 220', '130 200 220 220', '10 270 220 220']
