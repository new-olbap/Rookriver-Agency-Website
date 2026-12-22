import type { ReactNode } from 'react'
import type { IdMetier } from '@/content/professionnels'
import s from './Devantures.module.css'

/* Douze maisons dessinées comme une coupe d'architecte : aplats, un trait fort, un trait fin.
   Repère commun : 400 de large, trottoir à y = 520, rez-de-chaussée entre 300 et 520, quai jusqu'à 600. */
const b = (x: number, y: number, l: number, h: number) => `M${x} ${y}h${l}v${h}h${-l}z`
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
/** Lettres de `c` : m mur, n devanture, a accent, v vitre, i vitre éclairée, d sombre, e clair, c cuivre, b bronze, o oxyde, t vert, z sans fond ; g trait fort, s sans trait. */
const P = ({ c, d }: { c: string; d: string }) => <path className={c.split('').map(k => s[k]).join(' ')} d={d} />

/** Un client, une cliente : le pion. */
export const Pion = ({ x, y = 520, k = 1, c = 'o' }: { x: number; y?: number; k?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <P c={c + 'g'} d="M-18 0v-8l6-6Q-5-26-6-50h-6v-7h24v7h-6Q5-26 12-14l6 6v8z" /><P c={c + 'g'} d="M-5-57l-7-7v-10l7-7h10l7 7v10l-7 7z" /><P c="z" d="M-12-14h24" />
  </g>
)
const Plante = ({ x, y = 520, k = 1 }: { x: number; y?: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><P c="t" d="M0-24Q-24-34-22-62Q-4-54 0-24Q-6-60 4-78Q16-56 0-24Q8-50 26-54Q24-32 0-24z" /><P c="c" d="M-13-26h26l-4 26h-18z" /></g>
const Chaise = ({ x, sens = 1, y = 520 }: { x: number; sens?: number; y?: number }) => <P c="z" d={`M${x} ${y - 58}v58M${x} ${y - 28}h${20 * sens}v28`} />
const Ecran = ({ x, y, l = 44 }: { x: number; y: number; l?: number }) => <><P c="z" d={`M${x + l / 2} ${y + 30}v9m-10 0h20`} /><P c="d" d={b(x, y, l, 30)} /><path className={s.lueur} d={`M${x + 6} ${y + 9}h${l * .5}M${x + 6} ${y + 15}h${l * .32}M${x + 6} ${y + 21}h${l * .42}`} /></>
const Lampe = ({ x, y = 350 }: { x: number; y?: number }) => <><P c="z" d={`M${x} 312V${y - 16}`} /><P c="c" d={`M${x - 6} ${y - 16}h12l10 16h-32z`} /><path className={s.halo} d={`M${x - 16} ${y}h32l34 92h-100z`} /></>

type Haut = { haut: number; toit: 'pignon' | 'mansarde' | 'plat' | 'sheds' | 'gradins' | 'cuve'; fen: 'volets' | 'arc' | 'bande' | 'atelier'; cols: number; rangs: number }
/** Les étages et le toit. */
function Etages({ haut: h, toit, fen, cols, rangs }: Haut) {
  const pas = 372 / cols, haute = (262 - h - 12) / rangs
  const F = Array.from({ length: cols * rangs }, (_, k) => {
    const cx = 14 + pas * (k % cols + .5), y = h + 14 + haute * Math.floor(k / cols), hf = Math.min(haute - 14, 74), l = fen === 'bande' ? pas - 18 : fen === 'atelier' ? pas - 26 : Math.min(38, pas * .42), x = cx - l / 2, vit = (k * 7 + cols) % 5 < 3 ? 'i' : 'v'
    return <g key={k}>
      {fen === 'volets' && <><P c="a" d={b(x - 17, y, 15, hf) + b(x + l + 2, y, 15, hf)} /><P c="z" d={serie(5, i => `M${x - 14} ${y + (i + 1) * hf / 6}h9M${x + l + 5} ${y + (i + 1) * hf / 6}h9`)} /></>}
      {fen === 'arc' ? <><P c={vit + 'g'} d={`M${x} ${y + hf}v${-hf + 12}l10-12h${l - 20}l10 12v${hf - 12}z`} /><P c="e" d={`M${cx - 5} ${y - 6}h10l-3 11h-4z`} /></> : <P c={vit + 'g'} d={b(x, y, l, hf)} />}
      <P c="z" d={fen === 'atelier' ? serie(3, i => `M${x + (i + 1) * l / 4} ${y}v${hf}`) + `M${x} ${y + hf / 3}h${l}M${x} ${y + hf * 2 / 3}h${l}` : fen === 'bande' ? `M${x + l * .33} ${y}v${hf}M${x + l * .66} ${y}v${hf}` : `M${cx} ${y}v${hf}M${x} ${y + hf * .36}h${l}`} />
      <path className={s.reflet} d={`M${x + 5} ${y + hf - 6}L${x + l * .45} ${y + 6}`} />
      <P c="e" d={b(x - 5, y + hf, l + 10, 5)} />
      {fen === 'arc' && <P c="z" d={`M${x - 7} ${y + hf - 18}h${l + 14}v18` + serie(5, i => `M${x - 2 + i * (l + 4) / 4} ${y + hf - 18}v18`)} />}
    </g>
  })
  return <>
    {toit === 'pignon' && <><P c="bg" d={`M286 ${h - 66}h26v44h-26z`} /><P c="ag" d={`M0 ${h}L200 ${h - 68}L400 ${h}v10h-400z`} /><P c="z" d={serie(9, i => `M${24 + i * 44} ${h + 10}v-${Math.max(2, 58 - Math.abs(i - 4) * 14)}`)} /><P c="ig" d={`M188 ${h - 14}v-20l12-10 12 10v20z`} /></>}
    {toit === 'mansarde' && <><P c="bg" d={b(60, h - 78, 30, 40) + b(312, h - 78, 24, 40)} /><P c="z" d={`M64 ${h - 78}v-9h8v9M78 ${h - 78}v-9h8v9M320 ${h - 78}v-9h8v9`} /><P c="ag" d={`M6 ${h}L30 ${h - 56}H370L394 ${h}z`} /><P c="z" d={`M18 ${h - 28}H382M24 ${h - 42}H376M12 ${h - 14}H388`} />{[92, 200, 308].map((x, i) => <g key={x}><P c="eg" d={`M${x - 20} ${h - 4}v-32l20-14 20 14v32z`} /><P c={i === 1 ? 'v' : 'i'} d={b(x - 11, h - 34, 22, 28)} /><P c="z" d={`M${x} ${h - 34}v28`} /></g>)}</>}
    {toit === 'plat' && <><P c="z" d={`M50 ${h - 10}v-34m-12 8h24m-18-8h12`} /><P c="n" d={b(262, h - 36, 72, 26)} /><P c="z" d={serie(5, i => `M${270 + i * 14} ${h - 30}v14`)} /><P c="eg" d={b(0, h - 12, 400, 14)} /></>}
    {toit === 'sheds' && [0, 1, 2, 3].map(i => <g key={i}><P c="ag" d={`M${6 + i * 97} ${h}v-50l97 50z`} /><P c="i" d={`M${11 + i * 97} ${h - 6}v-34l14 7v27z`} /><P c="z" d={`M${38 + i * 97} ${h}v-34M${62 + i * 97} ${h}v-21`} /></g>)}
    {toit === 'gradins' && <><P c="mg" d={`M6 ${h}v-16h52v-18h44v-18h44v-18h108v18h44v18h44v18h52v16z`} /><P c="e" d={b(2, h - 20, 60, 5) + b(54, h - 38, 52, 5) + b(98, h - 56, 52, 5) + b(142, h - 74, 116, 5) + b(250, h - 56, 52, 5) + b(294, h - 38, 52, 5) + b(338, h - 20, 60, 5)} /><P c="ig" d={`M184 ${h - 12}v-34l8-9h16l8 9v34z`} /><P c="z" d={`M200 ${h - 55}v43M184 ${h - 32}h32M200 ${h - 74}v-24`} /><P c="a" d={`M200 ${h - 98}h36l-9 9 9 9h-36z`} /></>}
    {toit === 'cuve' && <><P c="z" d={`M262 ${h - 12}v-30m60 30v-30m-60 30l60-30m-60 0l60 30`} /><P c="cg" d={`M250 ${h - 42}v-48h84v48z`} /><P c="ag" d={`M246 ${h - 90}l46-24 46 24z`} /><P c="z" d={`M278 ${h - 90}v48M306 ${h - 90}v48M250 ${h - 74}h84M250 ${h - 56}h84M60 ${h - 12}v-26h60v26M74 ${h - 38}v26M90 ${h - 38}v26M106 ${h - 38}v26`} /><P c="eg" d={b(0, h - 12, 400, 14)} /></>}
    <P c="mg" d={b(6, h, 388, 302 - h)} />{F}
  </>
}

type Dessin = Haut & { /** teintes : mur, devanture, accent */ teintes: [string, string, string]; /** où s'arrête le client */ pion: number; devant: ReactNode; dedans: ReactNode }
const fond = <P c="ng" d={b(14, 300, 372, 220)} />
const vitrine = (x: number, y: number, l: number, h: number) => <><P c="ig" d={b(x, y, l, h)} /><path className={s.reflet} d={`M${x + 10} ${y + h - 12}L${x + l * .3} ${y + 12}M${x + 26} ${y + h - 12}L${x + l * .3 + 16} ${y + 12}`} /></>
const porte = (x: number, l = 58, h = 150) => <><P c="ag" d={b(x, 520 - h, l, h)} /><P c="i" d={b(x + 9, 520 - h + 10, l - 18, h - 58)} /><P c="z" d={`M${x + 9} 484h${l - 18}v24h${18 - l}zM${x + l - 12} 440v20`} /></>

export const dessins: Record<IdMetier, Dessin> = {
  restaurant: { haut: 176, toit: 'pignon', fen: 'volets', cols: 4, rangs: 1, teintes: ['#e9c6ac', '#7c3c20', '#1f6355'], pion: 196,
    devant: <>{fond}{vitrine(30, 352, 206, 124)}<P c="z" d="M98 352v124M168 352v124M30 380h206" /><P c="a" d={b(30, 476, 206, 44)} />{porte(256, 62)}<P c="d" d={b(332, 392, 38, 60)} /><P c="e" d={serie(5, i => b(338, 400 + i * 9, i % 2 ? 18 : 26, 3))} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <P key={i} c={i % 2 ? 'cg' : 'eg'} d={`M${22 + i * 32.4} 306h32.4l0 34-16.2 10-16.2-10z`} />)}
      <P c="z" d="M74 520v-36M60 520h28M116 520v-52M116 494h-16v26M34 520v-52M34 494h16v26" /><P c="eg" d={b(52, 480, 46, 6)} /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="as" d={b(28, 446, 344, 74)} /><P c="z" d={'M28 446h344' + serie(10, i => `M${62 + i * 34} 446v74`)} />
      <P c="dg" d={b(44, 336, 64, 58)} /><path className={s.lueur} d="M54 350h34M54 360h44M54 370h28M54 380h40" />
      <P c="z" d="M262 362h104M262 396h104" /><P c="o" d={serie(4, i => `M${270 + i * 12} 362v-18l2-3v-8h4v8l2 3v18z`)} /><P c="c" d={serie(3, i => `M${326 + i * 12} 362v-18l2-3v-8h4v8l2 3v18z`)} /><P c="v" d={serie(6, i => `M${270 + i * 15} 396v-12h9v12z`)} />
      <Lampe x={92} y={418} /><Lampe x={182} y={418} /><Pion x={334} y={520} k={1.15} c="d" />
      <P c="bg" d={b(256, 442, 116, 78)} /><P c="eg" d={b(250, 434, 122, 9)} /><P c="z" d={serie(4, i => b(264 + i * 27, 452, 20, 58))} /><P c="cg" d="M264 434v-26h42v26zM270 408v-7h30v7" /><P c="z" d="M274 420h8v7m8-7h8v7" />
      {[92, 182].map(x => <g key={x}><Chaise x={x - 40} /><Chaise x={x + 40} sens={-1} /><P c="eg" d={`M${x - 26} 474h52l5 24h-62z`} /><P c="z" d={`M${x} 498v22m-12 0h24M${x - 16} 474v-3h14v3M${x + 8} 474v-6m-4-10h8l-1 6-3 4-3-4z`} /></g>)}</> },
  immobilier: { haut: 144, toit: 'mansarde', fen: 'arc', cols: 4, rangs: 1, teintes: ['#d3deda', '#1f6355', '#0b2320'], pion: 130,
    devant: <>{fond}{vitrine(28, 326, 240, 168)}{Array.from({ length: 12 }, (_, i) => { const x = 40 + i % 4 * 57, y = 338 + Math.floor(i / 4) * 51; return <g key={i}><P c="z" d={`M${x + 22} ${y - 8}v8`} /><P c="e" d={b(x, y, 45, 40)} /><P c={['c', 't', 'a', 'o'][(i * 3 + 1) % 4]} d={`M${x + 8} ${y + 24}v-10l14-8 15 8v10z`} /><P c="z" d={`M${x + 8} ${y + 31}h28M${x + 8} ${y + 35}h16`} /></g> })}<P c="b" d={b(28, 494, 240, 26)} />{porte(292, 70, 180)}</>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="ts" d={b(44, 332, 128, 88)} /><P c="z" d="M44 332h128v88h-128zM44 372l40-14 30 22 58-18M84 332v88M130 332l-8 88M44 398h78" /><path className={s.eau} d="M44 350Q90 396 172 384" /><P c="c" d="M112 352l6 10h-12zM76 388l6 10h-12zM146 366l6 10h-12z" />
      <P c="b" d={b(292, 340, 66, 76)} /><P c="c" d={serie(12, i => { const x = 302 + i % 4 * 14, y = 350 + Math.floor(i / 4) * 22; return `M${x} ${y}h6v5h-2v8h-2v-8h-2z` })} /><Lampe x={226} y={372} />
      <Pion x={254} k={1.15} c="c" /><P c="ng" d={b(196, 462, 122, 10)} /><P c="z" d="M206 472v48M308 472v48" /><P c="n" d={b(270, 472, 38, 34)} /><Ecran x={202} y={423} />
      <P c="eg" d={b(52, 482, 62, 38)} /><P c="cg" d="M58 482v-22l24-16 26 16v22z" /><P c="v" d="M66 480v-14h10v14zM88 474v-9h12v9z" /><Plante x={352} /></> },
  hotel: { haut: 152, toit: 'gradins', fen: 'arc', cols: 5, rangs: 2, teintes: ['#cf8a66', '#e2eae6', '#7c3c20'], pion: 214,
    devant: <>{fond}{vitrine(32, 350, 84, 116)}{vitrine(284, 350, 84, 116)}<P c="z" d="M74 350v116M326 350v116M32 384h84M284 384h84" /><P c="e" d={b(26, 466, 96, 8) + b(278, 466, 96, 8)} /><P c="dg" d={b(146, 346, 108, 174)} /><P c="ig" d={b(154, 356, 92, 164)} /><P c="z" d="M200 356v164M186 432v24M214 432v24" /><P c="cg" d="M128 324h144l12 22h-168z" /><P c="z" d={serie(9, i => `M${134 + i * 16} 346v10`)} /><P c="b" d={b(140, 512, 120, 8)} />
      {[132, 268].map(x => <g key={x}><P c="og" d={`M${x} 436l15 16-4 20h-22l-4-20z`} /><P c="z" d={`M${x} 472v22`} /><P c="bg" d={`M${x - 12} 494h24l-3 26h-18z`} /></g>)}</>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="as" d={b(28, 312, 344, 18)} /><P c="z" d="M28 330h344" />
      <P c="ng" d={b(196, 346, 152, 74)} /><P c="z" d={serie(18, i => { const x = 206 + i % 6 * 24, y = 354 + Math.floor(i / 6) * 22; return `M${x} ${y}h16v15h-16z` })} /><P c="c" d={[0, 2, 3, 5, 7, 8, 10, 13, 14, 16].map(i => { const x = 211 + i % 6 * 24, y = 357 + Math.floor(i / 6) * 22; return `M${x} ${y}h5v4h-1v6h-3v-6h-1z` }).join('')} />
      <Pion x={286} k={1.18} c="d" /><P c="bg" d={b(216, 446, 138, 74)} /><P c="eg" d={b(208, 438, 154, 9)} /><P c="z" d={b(228, 458, 50, 50) + b(290, 458, 50, 50)} /><P c="cg" d="M236 438v-4h20v4M239 434q1-10 7-10t7 10z" /><Lampe x={132} y={370} />
      <P c="og" d="M28 520v-104h20v18h20v18h20v18h20v18h20v18h20v14z" /><P c="z" d="M48 416v-40M68 434v-40M88 452v-40M108 470v-40M128 488v-40M36 366L142 460" />
      <P c="z" d="M156 520v-74h48v74M150 512h60" /><P c="c" d={b(162, 482, 36, 28)} /><P c="a" d={b(166, 456, 28, 26)} /><P c="z" d="M174 456v-5h12v5M162 494h36" /></> },
  commerce: { haut: 190, toit: 'mansarde', fen: 'volets', cols: 3, rangs: 1, teintes: ['#f1e3cf', '#8fc3b1', '#1f6355'], pion: 160,
    devant: <>{fond}{vitrine(30, 340, 132, 122)}{vitrine(244, 340, 126, 122)}<P c="z" d="M30 400h132M244 400h126" /><P c="c" d={serie(5, i => `M${40 + i * 24} 400v-18l3-5h8l3 5v18z`)} /><P c="o" d={serie(4, i => `M${256 + i * 28} 400v-24h16v24z`)} /><P c="b" d={serie(4, i => `M${44 + i * 28} 462q9-24 18 0z`)} /><P c="a" d={b(30, 462, 132, 12) + b(244, 462, 126, 12)} />{porte(174, 58)}
      {[0, 1, 2, 3, 4, 5].map(i => <P key={i} c={i % 2 ? 'ag' : 'eg'} d={`M${20 + i * 60} 306h60v20l-6 8h-48l-6-8z`} />)}
      {[36, 100, 252, 314].map((x, i) => <g key={x}><path className={`${s[i % 2 ? 'c' : 'o']}`} d={serie(4, k => `M${x + 4 + k * 13} 490a6 6 0 0 1 12 0z`)} /><P c="bg" d={`M${x} 490h56l-5 22h-46z`} /><P c="z" d={`M${x + 2} 500h52`} /></g>)}</>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} />{[352, 392, 432].map((y, r) => <g key={y}><P c="b" d={b(40, y, 176, 5)} /><P c={['c', 'o', 't'][r]} d={serie(6, i => `M${46 + i * 14} ${y}v-19l2-3h6l2 3v19z`)} /><P c={['t', 'c', 'a'][r]} d={serie(4, i => b(136 + i * 19, y - 16 - i % 2 * 6, 14, 16 + i % 2 * 6))} /></g>)}<P c="z" d="M40 326v110M216 326v110" />
      <Lampe x={296} y={366} /><Pion x={320} k={1.15} c="a" /><P c="ng" d={b(240, 456, 128, 64)} /><P c="bg" d={b(234, 448, 138, 9)} /><P c="z" d={serie(5, i => `M${266 + i * 24} 457v63`)} /><P c="dg" d="M248 448v-16h30v16zM252 432v-14h22v14" /><path className={s.lueur} d="M256 425h12" /><P c="cg" d="M336 448v-6h26v6zM349 442v-14m-16 0h32l-4 5h-24z" />
      {[44, 104].map((x, i) => <g key={x}><path className={s[i ? 'c' : 'o']} d={serie(4, k => `M${x + 3 + k * 12} 494a6 6 0 0 1 12 0z`)} /><P c="bg" d={`M${x} 494h54l-4 26h-46z`} /><P c="z" d={`M${x + 1} 506h51`} /></g>)}</> },
  artisan: { haut: 232, toit: 'sheds', fen: 'bande', cols: 2, rangs: 1, teintes: ['#b9512c', '#7c3c20', '#0b2320'], pion: 96,
    devant: <>{fond}<P c="dg" d={b(26, 316, 252, 8)} /><P c="ag" d={b(30, 324, 124, 196) + b(154, 324, 124, 196)} /><P c="z" d={serie(7, i => `M${46 + i * 15} 324v196M${170 + i * 15} 324v196`) + 'M30 420h248'} /><P c="ig" d={b(44, 340, 96, 50) + b(168, 340, 96, 50)} /><P c="z" d="M92 340v50M216 340v50M44 365h96M168 365h96" /><P c="e" d={b(144, 436, 5, 30) + b(159, 436, 5, 30)} />
      <P c="cg" d="M300 520l28-196h10l-26 196zM338 324l26 196h10l-28-196z" /><P c="z" d={serie(7, i => `M${330 - i * 3.6} ${348 + i * 24}h${14 + i * 7}`)} /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="ts" d={b(44, 330, 156, 84)} /><P c="z" d={b(44, 330, 156, 84)} /><P c="c" d="M56 344h40v8h-34v6h-6zM56 372l44-6 2 6-44 8z" /><P c="d" d="M112 342h24v9h-9v34h-6v-34h-9zM150 342l8 5v38h-8zM168 342h6v26h4v20h-14v-20h4z" /><P c="b" d="M56 394h34l6 8h-40z" />
      <Lampe x={236} y={376} /><P c="z" d="M262 336h104M262 362h104M262 388h104" /><P c="c" d={b(266, 328, 96, 8) + b(272, 354, 86, 8)} /><P c="b" d={b(266, 346, 88, 8) + b(266, 372, 100, 8) + b(276, 380, 80, 8)} />
      <Pion x={218} k={1.18} c="o" /><P c="bg" d={b(120, 456, 158, 12)} /><P c="cg" d="M132 468v52h12v-52zM254 468v52h12v-52z" /><P c="z" d="M144 502h110" /><P c="dg" d="M134 456v-18h26v18zM160 444h16v8h-16" /><P c="cg" d="M186 456l6-12h34l10 12z" />
      <P c="eg" d={b(296, 470, 66, 50)} /><P c="dg" d="M310 470l4-18 14-9h6l14 9 4 18z" /><P c="z" d="M331 452v18M306 490h46" /><P c="z" d="M40 520q8-14 20-8t22 2 14 6" /></> },
  medical: { haut: 170, toit: 'plat', fen: 'bande', cols: 3, rangs: 1, teintes: ['#f4f8f6', '#c9dcd3', '#1f6355'], pion: 74,
    devant: <>{fond}{vitrine(28, 332, 178, 136)}<P c="es" d={b(29, 390, 176, 77)} /><P c="z" d={'M88 332v136M146 332v136M28 390h178' + serie(8, i => `M28 ${398 + i * 9}h178`)} /><P c="e" d={b(22, 468, 190, 8)} />{porte(240, 74, 172)}<P c="cg" d={b(332, 384, 34, 44)} /><P c="z" d="M338 394h22M338 402h22M338 410h14" /><P c="dg" d={b(226, 326, 104, 14)} /><P c="z" d="M206 520l-150-20v20M206 520v-40l-150-20v40" /><P c="og" d="M340 330h14v-14h14v14h14v14h-14v14h-14v-14h-14z" /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="ns" d={b(28, 420, 344, 100)} /><P c="z" d="M28 420h344M170 312v208" /><P c="ng" d={b(164, 312, 12, 208)} />
      <Chaise x={42} /><Chaise x={102} /><Chaise x={154} sens={-1} /><P c="c" d={b(48, 340, 46, 34)} /><path className={s.eau} d="M48 362q22-20 46-4" /><P c="a" d={b(112, 344, 34, 48)} /><P c="z" d="M118 354h22M118 362h22M118 370h14" />
      <P c="eg" d={b(192, 334, 40, 62)} /><P c="d" d={b(204, 340, 16, 12) + b(201, 358, 8, 7) + b(214, 358, 8, 7) + b(199, 371, 5, 4) + b(209, 371, 5, 4) + b(219, 371, 5, 4) + b(200, 381, 3, 3) + b(208, 381, 3, 3) + b(216, 381, 3, 3)} /><P c="z" d={'M248 336v184' + serie(12, i => `M248 ${344 + i * 14}h${i % 3 ? 5 : 10}`)} />
      <P c="ag" d="M262 470h58l16-20h28v14l-20 22h-82z" /><P c="cg" d={b(276, 486, 58, 34)} /><P c="z" d="M305 486v34" /><Lampe x={318} y={378} /><Pion x={214} k={1.18} c="e" /><P c="z" d="M206 462q0 14 8 14t8-14" /></> },
  consultant: { haut: 128, toit: 'plat', fen: 'arc', cols: 4, rangs: 2, teintes: ['#8fb3a5', '#0b2320', '#dd8f67'], pion: 82,
    devant: <>{fond}{vitrine(152, 336, 214, 140)}<P c="es" d={serie(9, i => b(153, 340 + i * 9, 212, 4))} /><P c="z" d="M223 336v140M295 336v140" /><P c="e" d={b(146, 476, 226, 7)} />{porte(44, 74, 182)}<P c="cg" d={b(126, 396, 18, 28)} /><P c="z" d="M130 404h10M130 410h10" /><P c="e" d={b(36, 512, 90, 8)} /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="ng" d={b(96, 332, 148, 88)} /><path className={s.lueur} d="M112 404v-54M112 404h112M124 396v-16M140 396v-26M156 396v-20M172 396v-34" /><path className={s.courant} d="M120 384Q160 376 214 346" />
      <P c="b" d={b(276, 332, 84, 84)} /><P c="z" d="M276 360h84M276 388h84" /><P c="a" d={serie(6, i => b(280 + i * 9, 340, 7, 20)) + serie(5, i => b(300 + i * 11, 366, 8, 22))} /><P c="t" d={serie(7, i => b(281 + i * 10, 394, 7, 22))} />
      <Lampe x={184} y={446} /><Pion x={262} k={1.16} c="c" /><P c="bg" d={b(96, 470, 190, 9)} /><P c="z" d="M112 479v41M270 479v41M122 470v-4h34v4M226 470v-12h26l4 12" /><Chaise x={84} /><Chaise x={302} sens={-1} /><Plante x={346} /></> },
  coach: { haut: 222, toit: 'cuve', fen: 'bande', cols: 3, rangs: 1, teintes: ['#dd8f67', '#e2eae6', '#0b2320'], pion: 78,
    devant: <>{fond}{vitrine(28, 326, 254, 194)}<P c="z" d="M112 326v194M198 326v194M28 368h254" /><P c="a" d="M146 368v44m18-44v44" /><P c="cg" d="M146 412l9 6v10l-9 6-9-6v-10zM170 412l9 6v10l-9 6-9-6v-10z" /><P c="d" d={b(42, 500, 60, 6) + b(46, 492, 6, 22) + b(92, 492, 6, 22)} />{porte(304, 66, 176)}</>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="ts" d={b(28, 498, 344, 22)} /><P c="z" d="M28 498h344" /><P c="v" d={b(202, 338, 98, 140)} /><path className={s.reflet} d="M212 466L262 348M230 466L280 348" />
      <P c="z" d={'M318 326v194M360 326v194' + serie(11, i => `M318 ${338 + i * 16}h42`)} /><P c="z" d="M112 312v72M152 312v72" /><P c="cg" d="M112 384l9 6v11l-9 6-9-6v-11zM152 384l9 6v11l-9 6-9-6v-11z" />
      <Pion x={250} k={1.2} c="o" /><P c="ag" d="M126 510h72l6 10h-84z" /><P c="dg" d="M168 510v-12l-4-4v-6h20v6l-4 4v12zM167 488v-6h14v6" /><P c="cg" d={b(280, 502, 46, 6) + b(282, 492, 8, 26) + b(316, 492, 8, 26)} /></> },
  creative: { haut: 184, toit: 'sheds', fen: 'atelier', cols: 3, rangs: 1, teintes: ['#1f6355', '#f4f8f6', '#dd8f67'], pion: 84,
    devant: <>{fond}{vitrine(28, 322, 264, 198)}<P c="z" d="M160 322v198" /><P c="cg" d={b(44, 340, 96, 132)} /><P c="d" d="M56 458v-60h12v12h10v-12h12v12h10v-12h12v60z" /><path className={s.eau} d="M44 376Q84 396 140 352" /><P c="ng" d={b(178, 340, 96, 60)} /><P c="o" d="M178 400l34-40 22 22 14-12 26 30z" /><P c="ag" d={b(178, 412, 96, 60)} /><P c="d" d="M190 460h20v-34h-20zM218 460v-24l12-12 12 12v24z" />{porte(312, 58, 178)}</>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="z" d="M28 336q90 10 210 0" />{[44, 92, 140, 188].map((x, i) => <g key={x}><P c={['c', 'o', 'd', 't'][i]} d={b(x, 344, 38, 54)} /><path className={s.eau} d={`M${x} ${384 - i * 6}q18-22 38-6`} /><P c="z" d={`M${x + 19} 336v8`} /></g>)}
      <Lampe x={300} y={388} /><Pion x={226} k={1.18} c="a" /><P c="eg" d="M238 440l116-26 4 12-116 28z" /><P c="z" d="M254 450l-10 70M338 432l14 88M250 496h100" /><path className={s.courant} d="M262 440q34 6 74-14" /><Ecran x={112} y={432} l={56} /><P c="ng" d={b(96, 471, 96, 8)} /><P c="z" d="M104 479v41M184 479v41" /><P c="b" d="M44 520v-54h34v54z" /><P c="e" d="M48 466l-4-22h6l3 22zM60 466v-28h6v28zM72 466l5-20h5l-5 20z" /></> },
  ecommerce: { haut: 216, toit: 'pignon', fen: 'bande', cols: 4, rangs: 1, teintes: ['#c9d8d0', '#8b9f97', '#dd8f67'], pion: 60,
    devant: <>{fond}<P c="dg" d={b(26, 320, 174, 166)} /><P c="eg" d={b(34, 328, 158, 158)} /><P c="z" d={serie(6, i => `M34 ${354 + i * 24}h158`)} /><P c="v" d={b(52, 332, 34, 18) + b(140, 332, 34, 18)} /><P c="d" d={b(26, 486, 174, 12)} /><P c="b" d={b(34, 498, 26, 22) + b(166, 498, 26, 22)} />
      <P c="eg" d={b(218, 376, 126, 120)} /><P c="cg" d={b(226, 386, 110, 100)} /><path className={s.eau} d="M226 452q50-44 110-14" /><P c="ag" d="M344 408h24l14 34v54h-38z" /><P c="v" d="M350 416h16l9 26h-25z" /><path className={`${s.d} ${s.g}`} d="M242 496a15 15 0 1 1 0 .1zM346 496a15 15 0 1 1 0 .1z" /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} />{[372, 424, 476].map((y, r) => <g key={y}><P c="cg" d={b(36, y, 164, 6)} /><P c="a" d={serie(3, i => b(42 + i * 52, y - 28 + (i + r) % 3 * 6, 28, 28 - (i + r) % 3 * 6))} /><P c="b" d={serie(3, i => b(72 + i * 52, y - 20, 20, 20))} /><P c="z" d={serie(3, i => `M${56 + i * 52} ${y - 28 + (i + r) % 3 * 6}v9`)} /></g>)}<P c="dg" d={b(32, 326, 6, 194) + b(198, 326, 6, 194)} />
      <Lampe x={290} y={366} /><Pion x={296} k={1.16} c="o" /><P c="dg" d={b(222, 468, 150, 8)} /><path className={s.d} d={serie(7, i => `M${230 + i * 20} 484a5 5 0 1 1 0 .1z`)} /><P c="z" d="M232 490v30M362 490v30" /><P c="ag" d={b(234, 438, 36, 30)} /><P c="z" d="M252 438v10M234 453h36" /><P c="bg" d={b(326, 446, 28, 22)} /><P c="z" d="M340 446v8" /></> },
  startup: { haut: 226, toit: 'cuve', fen: 'atelier', cols: 3, rangs: 1, teintes: ['#0b2320', '#8fc3b1', '#dd8f67'], pion: 76,
    devant: <>{fond}<P c="eg" d={b(30, 322, 226, 198)} /><P c="z" d={serie(4, i => `M30 ${362 + i * 40}h226`)} /><P c="i" d={serie(8, i => b(38 + i % 4 * 55, 368 + Math.floor(i / 4) * 40, 47, 28))} /><P c="z" d="M136 508h16" />{porte(284, 74, 180)}<P c="z" d="M200 520l16-34h26l-34 34M216 486l-6-10h-8M242 486l-4-12h8" /><path className={`${s.z} ${s.g}`} d="M184 506a14 14 0 1 1 0 .1zM240 506a14 14 0 1 1 0 .1z" /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="z" d={'M28 326h344M28 334h344' + serie(17, i => `M${34 + i * 20} 334l10-8 10 8`)} /><P c="ng" d={b(44, 348, 112, 66)} /><P c="e" d={b(52, 356, 18, 16) + b(76, 356, 18, 16) + b(76, 378, 18, 16) + b(128, 378, 18, 16)} /><P c="a" d={b(52, 378, 18, 16) + b(104, 356, 18, 16) + b(128, 356, 18, 16)} />
      <Ecran x={188} y={410} l={50} /><Ecran x={244} y={410} l={34} /><P c="bg" d={b(178, 449, 110, 8)} /><P c="z" d="M190 457v63M276 457v63" /><Pion x={226} k={1} c="c" /><P c="dg" d={b(316, 366, 46, 154)} /><P c="z" d={serie(8, i => `M320 ${384 + i * 17}h38`)} /><path className={s.lueur} d={serie(8, i => `M324 ${376 + i * 17}h${8 + i * 5 % 18}`)} /><Plante x={62} k={.9} /><P c="z" d="M94 520v-34h40v34" /><P c="a" d={b(90, 480, 48, 8)} /></> },
  independant: { haut: 224, toit: 'pignon', fen: 'volets', cols: 3, rangs: 1, teintes: ['#8fc3b1', '#f1e3cf', '#7c3c20'], pion: 82,
    devant: <>{fond}{porte(48, 66, 164)}<P c="b" d={b(40, 510, 82, 10)} />{vitrine(172, 346, 150, 106)}<P c="z" d="M222 346v106M272 346v106M172 378h150" /><P c="ag" d={b(150, 346, 20, 106) + b(324, 346, 20, 106)} /><P c="z" d={serie(8, i => `M154 ${356 + i * 12}h12M328 ${356 + i * 12}h12`)} /><P c="bg" d={b(166, 452, 162, 18)} /><path className={`${s.o} ${s.f}`} d={serie(9, i => `M${170 + i * 17} 452q8-26 16 0z`)} /><P c="d" d="M286 452v-22l4-10 4 6h8l4-6 4 10-3 6q8 10 5 16z" /><P c="cg" d={b(128, 400, 14, 22)} /></>,
    dedans: <><P c="es" d={b(28, 312, 344, 208)} /><P c="vg" d={b(196, 336, 74, 62)} /><P c="z" d="M233 336v62M196 366h74" /><P c="b" d={b(48, 366, 104, 6) + b(48, 408, 104, 6)} /><P c="o" d={serie(6, i => b(54 + i * 9, 344 + i % 2 * 4, 7, 22 - i % 2 * 4))} /><P c="c" d={serie(5, i => b(60 + i * 11, 386, 8, 22))} /><Plante x={134} y={366} k={.42} /><P c="a" d={b(120, 390, 26, 18)} />
      <Lampe x={308} y={384} /><Pion x={220} k={1.06} c="o" /><P c="bg" d={b(180, 460, 154, 9)} /><P c="z" d="M192 469v51M322 469v51" /><Ecran x={262} y={421} l={46} /><P c="e" d="M194 460v-10h12v10zM206 452h5v5h-5" /><P c="cg" d="M352 520l-12-26 10-22-6-16 8-44h6l4 44-4 16 12 22-8 26z" /><P c="z" d="M355 412v80" /></> },
}

/** `ouvert` lève la façade du rez-de-chaussée et découvre l'intérieur ; `reflet` donne son nom au dessin pour que l'eau le répète. */
export function Devanture({ id, enseigne, vue = 'entiere', ouvert, vide, eteint, reflet }: { id: IdMetier; enseigne: string; vue?: 'entiere' | 'coupe' | 'rue'; ouvert?: boolean; /** sans le client */ vide?: boolean; /** lumières éteintes, volets clos */ eteint?: boolean; reflet?: boolean }) {
  const d = dessins[id], [m, n, a] = d.teintes, cle = `m-${vue}-${id}`
  const maison = <g id={reflet ? cle : undefined}>
    {vue !== 'coupe' && <Etages {...d} />}
    <g className={s.dedans}>{d.dedans}<P c="cs" d="M356 520V356h-34v8h26v156z" /><P c="z" d="M356 520V356h-34v8h26v156M344 470h16v10h-16zM352 470v-10m-8 0h16" /></g>
    {!vide && <g className={s.client}><Pion x={d.pion} k={1.22} c="c" /></g>}
    <P c="ds" d="M14 300h372v220h-14v-208h-344v208h-14z" /><path className={s.hachure} d={serie(11, i => `M14 ${318 + i * 19}l14-10M372 ${318 + i * 19}l14-10`) + serie(24, i => `M${20 + i * 15} 312l9-12`)} />
    {vue !== 'coupe' && <><clipPath id={cle + '-c'}><path d="M0 300h400v221h-400z" /></clipPath><g clipPath={`url(#${cle}-c)`}><g className={s.front}>{d.devant}</g></g>
      <P c="dg" d={b(4, 270, 392, 32)} /><text x="200" y="292.500" className={s.enseigne} style={{ fontSize: Math.min(22, 345 / enseigne.length) }}>{enseigne}</text></>}
  </g>
  return (
    <svg viewBox={{ entiere: '-6 20 412 584', coupe: '8 294 384 300', rue: '0 0 400 690' }[vue]} className={`${s.maison} ${ouvert ? s.ouvert : ''} ${eteint ? s.eteint : ''}`} style={{ '--m': m, '--n': n, '--a': a } as React.CSSProperties} aria-hidden="true">
      {maison}
      <P c="eg" d={b(-6, 520, 412, 11)} /><P c="ms" d={b(-6, 531, 412, 69)} /><P c="z" d={'M-6 554h412M-6 578h412' + serie(9, i => `M${20 + i * 48} 531v23M${-4 + i * 48} 554v24M${20 + i * 48} 578v22`)} />
      <P c="cg" d={b(-6, 556, 412, 16)} /><path className={s.flux} d="M-6 564H406" /><path className={s.montee} d="M352 562V360H324" /><P c="bg" d={b(340, 550, 24, 28)} />
      {reflet && <><use href={`#${cle}`} transform="matrix(1 0 0 -.42 0 818)" className={s.image} /></>}
    </svg>
  )
}

/** La tour, au loin : le modèle 3D du site redessiné à plat, avec sa rivière. */
export const TourPlate = () => (
  <svg viewBox="0 0 220 560" className={s.maison} style={{ '--m': '#dd8f67', '--n': '#b9683f', '--a': '#7c3c20' } as React.CSSProperties} aria-hidden="true">
    <P c="mg" d="M62 120h96l8 270h-112z" /><P c="ns" d="M128 120h30l8 270h-32z" /><P c="as" d="M62 120h12l-4 270h-16z" />
    <P c="mg" d="M54 390h112l34 156h-180z" /><P c="ns" d="M134 390h32l34 156h-52z" /><P c="z" d="M59 188h103M57 256h106M55 324h110M54 390h112" />
    <P c="ag" d="M46 104h128l-14 20h-100z" /><P c="mg" d="M38 40h32v22h22v-22h36v22h22v-22h32v64h-144z" /><P c="ns" d="M134 62h16v-22h32v64h-48z" /><P c="z" d="M38 78h144M48 384h124v-12h-124zM60 372v12M84 372v12M136 372v12M160 372v12" />
    <P c="ig" d="M88 176v-30l5-6h6l5 6v30zM88 244v-30l5-6h6l5 6v30zM88 312v-30l5-6h6l5 6v30z" /><P c="dg" d="M96 546v-52l8-9h16l8 9v52z" />
    <path className={s.chute} d="M144 62Q168 122 108 150T96 226T132 292T92 362T136 436T150 552" /><path className={s.chuteclaire} d="M144 62Q168 122 108 150T96 226T132 292T92 362T136 436T150 552" />
  </svg>
)
