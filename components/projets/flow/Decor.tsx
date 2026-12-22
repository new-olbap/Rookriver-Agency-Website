import type { CSSProperties } from 'react'
import { Boite, c, Cadre, FIN, Fuite, GENS, GRAS, Plan, r, Roue, suite } from './dessin'
import s from './coupe.module.css'

/* Le bâtiment, en unités : façade 230, accueil et bureau 256-700, atelier 722-1402, réserve 1424-1640, cour 1666. Sol 850, étage 510, toit 200. */
const SHEDS = [722, 892, 1062, 1232] // chaque travée fait 170
const E = 'var(--encre)', W = 'var(--papier)', e1 = 'var(--eau-1)', e2 = 'var(--eau-2)', e3 = 'var(--eau-3)', e4 = 'var(--eau-4)', e5 = 'var(--eau-5)', e6 = 'var(--eau-6)', M = 'var(--minium)', CIEL = 'var(--ciel)'
type Q = (u: number, z: number) => string
/** mur plein percé d'un passage : ouvert de u à 1, sur les z1 premières unités de profondeur */
const perce = (u: number, z1: number, zf: number) => (q: Q) => `M${q(0, 0)}L${q(u, 0)}L${q(u, z1)}L${q(1, z1)}L${q(1, zf)}L${q(0, zf)}z`
const cadre = (u0: number, u1: number, z0: number, z1: number) => (q: Q) => `M${q(u0, z0)}L${q(u1, z0)}L${q(u1, z1)}L${q(u0, z1)}z`
const lames = (n: number, z0: number, z1: number) => (q: Q) => suite(n - 1, i => `M${q((i + 1) / n, z0)}L${q((i + 1) / n, z1)}`)
const loin = (k: number) => ({ '--k': k }) as CSSProperties

/** maisons de ville : x, largeur, hauteur, pignon */
const maisons = (base: number, L: number[][]) => L.map(([x, w, h, t]) => `M${x} ${base}V${base - h}${t ? `L${x + w / 2} ${base - h - t}L${x + w} ${base - h}` : `h${w * .7}v-22h${w * .12}v22H${x + w}`}V${base}z`).join('')
const fenetres = (base: number, L: number[][]) => L.map(([x, w, h]) => suite(Math.floor(w / 46), i => suite(Math.floor((h - 40) / 58), j => r(x + 16 + i * 46, base - h + 20 + j * 58, 16, 28)))).join('')
const LOIN = [[-760, 150, 200, 60], [-610, 120, 270, 0], [-490, 170, 210, 70], [-320, 110, 300, 0], [-210, 160, 230, 64], [-50, 130, 290, 0], [80, 150, 220, 66], [230, 900, 200, 0], [1300, 140, 230, 60], [1440, 120, 310, 0], [1560, 160, 240, 66], [1720, 130, 330, 0], [1850, 170, 230, 70], [2020, 140, 300, 0], [2160, 180, 240, 70], [2340, 160, 290, 0]]
const PRES = [[-820, 230, 330, 90], [-590, 200, 420, 0], [-390, 210, 350, 84], [-180, 250, 440, 0], [1610, 210, 340, 86], [1820, 230, 430, 0], [2050, 210, 350, 84], [2260, 240, 400, 0]]

export function Ville() {
  return <>
    <g className={s.loin} style={loin(.5)} stroke="none"><path d={maisons(700, LOIN)} fill="color-mix(in oklab, var(--ciel), var(--eau-4) 34%)" /></g>
    <g className={s.loin} style={loin(.34)} stroke="none">
      <path d={maisons(760, PRES)} fill="color-mix(in oklab, var(--ciel), var(--eau-5) 34%)" />
      <path d={fenetres(760, PRES)} fill="var(--fenetres)" />
    </g>
  </>
}

function Arbre({ x, z, h }: { x: number; z: number; h: number }) {
  const y = 850 - h
  return (
    <Plan z={z}>
      <path d={`M${x - 6} 850L${x - 3} ${y + 40}M${x + 7} 850L${x + 3} ${y + 40}M${x} ${y + 60}L${x - 26} ${y + 20}M${x + 1} ${y + 74}L${x + 24} ${y + 34}`} strokeWidth={GRAS} />
      <path d={`M${x - 58} ${y + 30}C${x - 84} ${y + 6} ${x - 72} ${y - 34} ${x - 44} ${y - 38}C${x - 36} ${y - 76} ${x + 20} ${y - 84} ${x + 34} ${y - 52}C${x + 74} ${y - 56} ${x + 86} ${y - 8} ${x + 62} ${y + 10}C${x + 60} ${y + 44} ${x + 14} ${y + 52} ${x} ${y + 34}C${x - 16} ${y + 50} ${x - 48} ${y + 48} ${x - 58} ${y + 30}z`} fill={e4} strokeWidth={GRAS} />
      <path d={`M${x - 40} ${y - 8}q8-10 18-6M${x - 8} ${y - 40}q10-10 20-4M${x + 22} ${y - 14}q10-8 20-2M${x - 20} ${y + 18}q10-8 18-2M${x + 14} ${y + 16}q8-8 18-4`} />
    </Plan>
  )
}

function Rue() {
  const sols = (x0: number, x1: number) => <>
    <Fuite A={[x0, 850]} B={[x1, 850]} z={[312, 760]} fill={e4} stroke="none" />
    <Fuite A={[x0, 850]} B={[x1, 850]} z={[760, 1100]} fill={e2} />
    <Fuite A={[x0, 850]} B={[x1, 850]} z={[0, 300]} fill={e2} stroke="none" />
    <Fuite A={[x0, 850]} B={[x1, 850]} z={[300, 312]} fill={W} />
    <Fuite A={[x0, 850]} B={[x1, 850]} z={[0, 0]} trace={q => suite(18, i => `M${q(i / 17, 0)}L${q(i / 17, 300)}`) + `M${q(0, 150)}L${q(1, 150)}`} strokeOpacity={.45} />
  </>
  return <>
    {sols(-900, 230)}{sols(1666, 2800)}
    <Arbre x={-190} z={330} h={330} /><Arbre x={1960} z={330} h={300} />
    {/* réverbère */}
    <Plan z={290}><g transform="translate(-122 0)"><path d="M52 850V524M44 850H60M47 812H57M47 640H57" strokeWidth={GRAS} /><path d="M52 524L36 506L42 484H62L68 506Z" fill="var(--lampe)" strokeWidth={GRAS} /><path d="M34 484H70L60 474H44Z" fill={E} /></g></Plan>
    {/* banc */}
    <Plan z={250}><path d={r(-24, 772, 92, 8) + r(-24, 786, 92, 8)} fill={W} strokeWidth={GRAS} /><path d="M-14 768V850M58 768V850" strokeWidth={GRAS} /></Plan>
    <Boite x={[-24, 68]} y={[806, 812]} z={[206, 250]} face={W} dessus={W} /><Plan z={208}><path d="M-14 812V850M58 812V850" strokeWidth={GRAS} /></Plan>
    {/* store, vu par dessous */}
    <Fuite A={[230, 604]} B={[112, 654]} z={[0, 420]} fill={W} strokeWidth={GRAS} />
    <Fuite A={[230, 604]} B={[112, 654]} z={[0, 0]} trace={q => suite(6, i => cadre(0, 1, 35 + i * 70, 70 + i * 70)(q))} fill={e5} stroke="none" />
    {/* cour : palissade et bac */}
    <Plan z={260}><path d={suite(15, i => `M${1680 + i * 24} 850V742l10-9 10 9V850`)} fill={e1} /><path d="M1676 768H2044M1676 826H2044" /></Plan>
  </>
}

const casque = (x: number, y: number) => `M${x - 17} ${y - 2}c-1-15 8-23 18-23s18 8 18 18l5 5z`
const fentes = (x: number, y: number) => `M${x - 9} ${y - 19}l3 13M${x} ${y - 24}l2 17M${x + 9} ${y - 20}l1 13M${x - 17} ${y - 7}H${x + 19}`
const bouteille = (x: number, y: number) => `M${x} ${y}v-19l3-4v-6h7v6l3 4v19z`

function Accueil() {
  return <>
    <Plan z={420}>
      <path d={r(256, 530, 444, 320)} fill={e1} strokeWidth={GRAS} />
      <path d={r(256, 762, 444, 88)} fill={e2} /><path d={suite(20, i => `M${278 + i * 22} 762V838`) + 'M256 756H700M256 838H700'} strokeOpacity={.6} />
      {/* affiche */}
      <path d={r(272, 612, 74, 104)} fill={e5} strokeWidth={GRAS} />
      <g transform="translate(309 654)" stroke={W}><path d={c(0, 0, 25) + suite(12, i => `M0 0L${(25 * Math.cos(i * Math.PI / 6)).toFixed(1)} ${(25 * Math.sin(i * Math.PI / 6)).toFixed(1)}`)} strokeWidth={1.6} /><path d="M-24 40H24M-24 48H10" strokeWidth={3} /></g>
      {/* tableau de liège */}
      <g transform="translate(-30 46)">
      <path d={r(508, 566, 126, 108)} fill={e3} strokeWidth={GRAS} />
      <g className={s.avant}>
        <path d={r(514, 572, 24, 32) + r(543, 570, 28, 22) + r(576, 574, 22, 30) + r(603, 571, 26, 34) + r(516, 610, 30, 24) + r(552, 598, 22, 32) + r(580, 610, 26, 20) + r(520, 640, 24, 28) + r(549, 636, 28, 32) + r(582, 634, 22, 34) + r(608, 612, 22, 26) + r(610, 643, 20, 26)} fill={W} />
        <path d="M518 580h14M518 586h16M518 592h9M547 576h18M547 582h12M580 582h12M580 588h14M607 580h16M607 587h12M607 594h15M521 618h18M521 625h12M556 606h12M556 613h14M584 617h16M525 648h13M525 655h15M553 645h18M553 652h14M553 659h19M586 643h12M586 650h14M612 620h12" stroke={M} strokeWidth={1.5} />
      </g>
      <g className={s.apres}><path d={r(526, 582, 38, 28) + r(578, 606, 30, 40)} fill={W} /><path d="M526 602l10-10 8 7 7-9 13 13M584 616h18M584 623h12" /><circle cx={593} cy={636} r={5} fill={e4} /></g>
      </g>
    </Plan>
    <Fuite A={[256, 536]} B={[256, 850]} z={[0, 420]} trace={perce(.3, 230, 420)} fill={e3} strokeWidth={GRAS} />
    <Fuite A={[256, 536]} B={[256, 850]} z={[0, 0]} trace={cadre(.2, .76, 262, 396)} fill={CIEL} strokeWidth={GRAS} />
    <Fuite A={[256, 536]} B={[256, 850]} z={[0, 0]} trace={q => `M${q(.48, 262)}L${q(.48, 396)}M${q(.2, 329)}L${q(.76, 329)}`} />
    <Fuite A={[230, 850]} B={[722, 850]} z={[0, 420]} fill={e3} strokeWidth={GRAS} />
    <Fuite A={[230, 850]} B={[722, 850]} z={[0, 0]} trace={lames(16, 0, 420)} strokeOpacity={.5} />
    <Fuite A={[262, 850]} B={[330, 850]} z={[120, 240]} fill={e5} />
    <Plan z={230}><path d={r(230, 630, 26, 220)} fill={e4} strokeWidth={GRAS} /></Plan>
    {/* étagères de casques et de bidons */}
    {[640, 700].map(y => <Boite key={y} x={[362, 470]} y={[y, y + 5]} z={[345, 420]} face={W} dessus={W} trait={FIN + .5} />)}
    <Plan z={350}>
      <path d={casque(382, 640) + casque(452, 640)} fill={W} strokeWidth={2} /><path d={casque(417, 640)} fill={e5} strokeWidth={2} /><path d={fentes(382, 640) + fentes(417, 640) + fentes(452, 640)} />
      <path d={[368, 384, 400].map(x => bouteille(x, 700)).join('') + r(418, 676, 20, 24) + r(441, 682, 24, 18)} fill={W} strokeWidth={1.6} /><path d="M368 690h13M384 690h13M400 690h13M418 683h20M441 690h24" />
    </Plan>
    {/* meuble bas, derrière Inès */}
    <Boite x={[522, 634]} y={[776, 850]} z={[350, 420]} face={W} dessus={W} cote={e3}><path d="M578 776V850M522 800H634M546 788H556M600 788H610M568 822V832M588 822V832" /></Boite>
    <Plan z={352}><path d="M600 776v-14h22v14z" fill={e5} strokeWidth={2} /><path d="M611 762c-2-14-14-18-20-18 0 12 8 18 20 18zM611 762c0-18 8-26 18-28 2 14-6 26-18 28zM611 762V740" fill={e4} strokeWidth={1.6} /></Plan>
    <g className={s.avant}><Plan z={352}><path d={r(530, 768, 34, 8) + r(533, 761, 30, 7) + r(529, 755, 36, 6)} fill={W} strokeWidth={1.6} /><path d="M534 772h20M537 765h18" stroke={M} strokeWidth={1.5} /></Plan></g>
  </>
}

/** rayon de classeurs, rangés par teinte pour ne faire que trois tracés */
function Classeurs({ x, y, n, h = 46 }: { x: number; y: number; n: number; h?: number }) {
  const t = [W, e4, E, W, e5, W, E, e4, W, E], L = [11, 13, 10, 12, 14, 9, 13, 11, 12, 10]
  let u = x
  const T: Record<string, string> = {}; let etiq = ''
  for (let i = 0; i < n; i++) { const w = L[(i * 3 + Math.floor(y)) % 10], f = t[(i * 7 + Math.floor(y)) % 10], k = h - (i * 5 % 4); T[f] = (T[f] ?? '') + r(u, y - k, w, k); etiq += r(u + 2.5, y - k + 7, w - 5, 11); u += w }
  return <>{Object.entries(T).map(([f, d]) => <path key={f} d={d} fill={f} strokeWidth={1.4} />)}<path d={etiq} fill={W} strokeWidth={.7} /></>
}

function Bureau() {
  return <>
    <Plan z={420}>
      <path d={r(256, 226, 444, 284)} fill={e1} strokeWidth={GRAS} />
      <path d={r(284, 286, 88, 104)} fill={CIEL} strokeWidth={GRAS} /><path d="M328 286V390M284 338H372M278 394H378" strokeWidth={2} />
      <path d={r(290, 436, 76, 58)} fill={W} strokeWidth={2} /><path d={suite(6, i => `M${301 + i * 11} 440V490`) + 'M296 494V504M360 494V504'} />
    </Plan>
    <Fuite A={[256, 226]} B={[256, 510]} z={[0, 420]} fill={e2} strokeWidth={GRAS} />
    <Fuite A={[256, 226]} B={[256, 510]} z={[0, 0]} trace={cadre(.2, .68, 120, 330)} fill={CIEL} strokeWidth={GRAS} />
    <Fuite A={[256, 226]} B={[256, 510]} z={[0, 0]} trace={q => `M${q(.2, 225)}L${q(.68, 225)}M${q(.44, 120)}L${q(.44, 330)}`} />
    <Fuite A={[256, 226]} B={[700, 226]} z={[0, 420]} fill={W} strokeWidth={GRAS} />
    <Fuite A={[256, 226]} B={[700, 226]} z={[0, 0]} trace={q => [70, 140, 210, 280, 350].map(z => `M${q(0, z)}L${q(1, z)}`).join('')} />
    <Fuite A={[256, 510]} B={[722, 510]} z={[0, 420]} fill={e3} strokeWidth={GRAS} />
    {/* bibliothèque */}
    <Boite x={[396, 582]} y={[272, 510]} z={[350, 420]} face={e6} cote={e4} />
    <Plan z={350}>
      <path d={[330, 390, 450].map(y => r(396, y, 186, 5)).join('') + r(396, 503, 186, 7) + r(487, 272, 5, 238)} fill={W} strokeWidth={1.4} />
      <Classeurs x={401} y={330} n={7} /><Classeurs x={401} y={390} n={7} />
      <g className={s.avant}><Classeurs x={493} y={330} n={7} /><Classeurs x={493} y={390} n={7} /><Classeurs x={401} y={450} n={7} /><Classeurs x={493} y={450} n={7} /><path d={r(494, 494, 40, 9) + r(498, 486, 34, 8) + r(492, 479, 42, 7) + r(540, 491, 36, 12) + r(543, 483, 32, 8) + r(404, 490, 38, 13) + r(446, 495, 36, 8)} fill={W} strokeWidth={1.3} /></g>
      <g className={s.apres}><path d="M506 330v-16h24v16zM404 450v-26h30v26z" fill={W} strokeWidth={1.6} /><path d="M518 314c-3-16-16-20-22-20 1 13 9 20 22 20zM518 314c0-20 10-26 20-28 1 15-7 27-20 28z" fill={e4} strokeWidth={1.6} /><path d="M409 444l8-10 6 6 4-5 5 9z" /><circle cx={470} cy={436} r={13} fill={W} strokeWidth={1.8} /><path d="M457 436h26M470 423c-7 8-7 18 0 26M470 423c7 8 7 18 0 26" /><Classeurs x={540} y={330} n={3} /></g>
    </Plan>
    {/* armoire à dossiers */}
    <Boite x={[594, 636]} y={[414, 510]} z={[350, 420]} face={e4} dessus={W} cote={e5}><path d="M594 446H636M594 478H636M609 430H621M609 462H621M609 494H621" strokeWidth={2} /></Boite>
    <g className={s.avant}><Plan z={350}><path d={r(596, 405, 38, 9) + r(599, 397, 34, 8) + r(595, 388, 38, 9) + r(600, 381, 32, 7)} fill={W} strokeWidth={1.3} /><path d="M600 410h20M603 401h16M600 392h22" stroke={M} strokeWidth={1.4} /></Plan></g>
    <Plan z={230}><path d={r(700, 320, 22, 190)} fill={e4} strokeWidth={GRAS} /></Plan>
  </>
}

const carton = (x: number, y: number, w: number, h: number) => r(x, y - h, w, h)
function Reserve() {
  return <>
    <Plan z={280}><path d={r(1424, 594, 216, 256)} fill={e2} strokeWidth={GRAS} /></Plan>
    <Fuite A={[1402, 850]} B={[1666, 850]} z={[0, 280]} fill={e4} strokeWidth={GRAS} />
    <Fuite A={[1640, 600]} B={[1640, 850]} z={[0, 280]} trace={perce(.2, 230, 280)} fill={e3} strokeWidth={GRAS} />
    <Plan z={230}>
      <path d={r(1640, 650, 26, 200)} fill={e4} strokeWidth={GRAS} />
      <path d="M1508 620V850M1634 620V850" strokeWidth={5} /><path d={[668, 722, 776, 830].map(y => r(1504, y, 134, 6)).join('')} fill={W} strokeWidth={1.8} />
      <path d={carton(1513, 668, 40, 30) + carton(1590, 668, 40, 26) + carton(1513, 722, 28, 24) + carton(1600, 722, 32, 36) + carton(1550, 776, 44, 34) + carton(1513, 830, 50, 38)} fill={W} strokeWidth={1.8} />
      <path d={carton(1556, 668, 30, 22) + carton(1544, 722, 52, 20) + carton(1513, 776, 32, 26) + carton(1567, 830, 30, 26)} fill={e3} strokeWidth={1.8} />
      <path d={carton(1598, 776, 34, 20) + carton(1601, 830, 32, 34)} fill={e5} strokeWidth={1.8} />
      <path d="M1529 638v12h8v-12M1606 642v10h8v-10M1609 686v14h10v-14M1565 742v14h10v-14M1530 792v16h12v-16M1518 662h14M1594 662h12M1518 716h10M1555 770h16M1518 824h18" />
    </Plan>
    {/* toit-terrasse vu de haut */}
    <Fuite A={[1424, 576]} B={[1666, 576]} z={[0, 290]} fill={e2} strokeWidth={GRAS} />
    <Plan z={200}><path d="M1472 576V520h14V576" fill={e4} strokeWidth={GRAS} /><path d="M1466 520L1479 506L1492 520Z" fill={E} /></Plan>
    <Plan z={110}><path d={r(1552, 552, 62, 24)} fill={e5} strokeWidth={GRAS} /><path d="M1562 552c-8-16-4-26 2-32 5 9 4 20-2 32zM1583 552c-10-18-6-34 2-42 8 12 7 28-2 42zM1604 552c-4-16 2-26 8-30 4 10 1 22-8 30zM1572 552c-2-10-10-14-16-14 2 8 8 13 16 14z" fill={e4} strokeWidth={1.8} /></Plan>
  </>
}

/** marches de l'escalier : la montée fait 340 sur 219 */
const marche = (i: number) => [766 + 18.25 * i, 510 + 28.33 * i] as const
function Atelier() {
  const ouverts = (q: Q) => { const u = (y: number) => (y - 300) / 550; return `M${q(0, 0)}L${q(u(320), 0)}L${q(u(320), 230)}L${q(u(510), 230)}L${q(u(510), 0)}L${q(u(640), 0)}L${q(u(640), 230)}L${q(1, 230)}L${q(1, 420)}L${q(0, 420)}z` }
  const chevrons = (q: Q) => [84, 168, 252, 336].map(z => `M${q(0, z)}L${q(1, z)}`).join('') + `M${q(.5, 0)}L${q(.5, 420)}`
  return <>
    <Plan z={420}>
      <path d={`M722 850${SHEDS.map(x => `L${x} 300L${x + 170} 190`).join('')}V850Z`} fill={e2} strokeWidth={GRAS} />
      <path d={[[770, 440], [836, 560], [1010, 440], [1240, 470], [1130, 380], [900, 420], [1300, 620], [1350, 420]].map(([x, y]) => `M${x} ${y}h28v11h-28zM${x + 14} ${y + 11}h28v11h-28zM${x - 14} ${y + 11}h28v11h-28z`).join('')} strokeOpacity={.4} />
    </Plan>
    {/* sheds : rampants et vitrages tournés vers la droite */}
    {SHEDS.map(x => <g key={x}>
      <Fuite A={[x, 300]} B={[x + 170, 190]} z={[0, 420]} fill={W} strokeWidth={GRAS} />
      <Fuite A={[x, 300]} B={[x + 170, 190]} z={[0, 0]} trace={chevrons} strokeOpacity={.6} />
      <Fuite A={[x + 170, 190]} B={[x + 170, 300]} z={[0, 420]} fill={CIEL} strokeWidth={GRAS} />
      <Fuite A={[x + 170, 190]} B={[x + 170, 300]} z={[0, 0]} trace={chevrons} />
    </g>)}
    <Fuite A={[722, 300]} B={[722, 850]} z={[0, 420]} trace={ouverts} fill={e4} strokeWidth={GRAS} />
    <Fuite A={[1402, 300]} B={[1402, 850]} z={[0, 420]} trace={perce(.618, 230, 420)} fill={e3} strokeWidth={GRAS} />
    <Fuite A={[722, 850]} B={[1402, 850]} z={[0, 420]} fill={e4} strokeWidth={GRAS} />
    <Fuite A={[722, 850]} B={[1402, 850]} z={[0, 0]} trace={q => [.2, .4, .6, .8].map(u => `M${q(u, 0)}L${q(u, 420)}`).join('') + `M${q(0, 210)}L${q(1, 210)}`} strokeOpacity={.55} />
    <Plan z={230}><path d={r(700, 640, 22, 210) + r(1402, 640, 22, 210)} fill={e5} strokeWidth={GRAS} /></Plan>

    {/* râtelier d'outils */}
    <Plan z={414}>
      <path d={r(1010, 548, 214, 148)} fill={e6} strokeWidth={GRAS} />
      <g transform="translate(10 0)"><g stroke={W} strokeWidth={3.2}>
        <path d={[[1016, 40], [1032, 34], [1047, 29], [1061, 24]].map(([x, h]) => `M${x - 5} 562a5 5 0 1 0 10 0M${x} 568v${h}` + c(x, 572 + h, 3.4)).join('')} />
        <path d="M1080 564v34h9M1094 564v28h8M1107 564v22h7M1130 590v22M1144 590v18M1158 590v14M1186 575v40M1172 566h26v8h-26zM1018 640a9 9 0 1 1 9 9l3 34M1052 640l12 22M1066 640l-12 22M1054 662q-6 10 -2 20M1064 662q6 10 2 20" />
        <path d={c(1096, 654, 15) + 'M1111 654h34' + c(1172, 652, 12) + 'M1172 640v-5M1184 652h5M1172 664v5M1160 652h-5M1198 634v44M1194 678h8'} />
      </g>
      <path d="M1130 566v22M1144 566v22M1158 566v22" stroke={e4} strokeWidth={7} /></g>
      {/* patères : tablier, casquette, tuyau d'air */}
      <path d="M1262 600H1372" strokeWidth={5} /><path d="M1278 600v10M1318 600v10M1358 600v10" strokeWidth={3} />
      <path d="M1268 612h20l7 60c-10 8-24 8-34 0z" fill={W} strokeWidth={2} /><path d="M1270 640h16v14h-16z" />
      <path d={c(1318, 634, 20) + c(1318, 634, 15) + c(1318, 634, 10)} stroke={e5} strokeWidth={3.4} /><path d="M1332 648q14 40 4 92" stroke={e5} strokeWidth={3.4} />
      <path d="M1344 622c0-14 28-14 28 0h10v4h-38z" fill={E} />
    </Plan>
    {/* compresseur */}
    <Plan z={350}><path d="M1284 842a8 8 0 1 0 .1 0M1366 842a8 8 0 1 0 .1 0" strokeWidth={GRAS} /><path d="M1290 786H1360C1376 786 1376 826 1360 826H1290C1274 826 1274 786 1290 786Z" fill={e5} strokeWidth={GRAS} /><path d="M1302 786v-20h34v20M1344 786v-12h10v12" fill={W} strokeWidth={2} /><path d="M1308 772h22M1308 779h22" /><circle cx={1349} cy={766} r={8} fill={W} strokeWidth={2} /><path d="M1349 766l4-4" /></Plan>
    {/* ardoise des travaux */}
    <Plan z={414}>
      <path d={r(900, 652, 84, 96)} fill={E} stroke={e4} strokeWidth={5} />
    </Plan>
    {/* établi */}
    <Boite x={[1002, 1252]} y={[752, 763]} z={[318, 420]} face={W} dessus={W} />
    <Plan z={322}>
      <path d={r(1008, 763, 10, 87) + r(1236, 763, 10, 87) + r(1018, 822, 218, 6)} fill={W} strokeWidth={2} />
      <path d={r(1166, 763, 60, 52)} fill={e4} strokeWidth={2} /><path d="M1166 780H1226M1166 797H1226M1190 772h12M1190 789h12M1190 806h12" />
      <path d={r(1026, 794, 40, 28) + r(1072, 800, 34, 22)} fill={W} strokeWidth={1.8} /><path d="M1034 804h16M1078 808h12M1118 822l4-24h18l4 24" />
      {/* étau, burette, pinceaux, poste de radio */}
      <path d="M1006 752v-9h30v9M1012 743v-14h10v14M1026 743v-14h8v14M1034 735h16M1050 729v12" fill={e5} strokeWidth={2} />
      <path d="M1068 752v-12l6-6h8l6 6v12zM1078 734l10-16" fill={W} strokeWidth={1.8} /><path d="M1108 752v-15h16v15zM1112 737l-3-17M1116 737v-22M1120 737l4-19" fill={W} strokeWidth={1.8} />
      <path d={r(1184, 726, 44, 26)} fill={W} strokeWidth={2} /><path d={c(1195, 739, 6) + 'M1208 734h14M1208 740h14M1220 726l8-14'} />
    </Plan>
    {/* roues et cadre au plafond */}
    <Plan z={320}><path d="M850 308V350M944 308V384M1226 308V346M1330 308V362" /><g transform="translate(850 390)"><Roue /></g><g transform="translate(944 424)"><Roue /></g><g transform="translate(1184 398)"><Cadre teinte="var(--papier)" panier={false} /></g><g transform="translate(1330 402)"><Roue /></g></Plan>
    <Plan z={210}><path d={r(722, 300, 680, 9)} fill={e5} strokeWidth={1.8} /><path d={r(872, 340, 120, 7) + r(1130, 340, 120, 7)} fill="var(--lampe)" strokeWidth={1.8} /><path d="M884 309V340M980 309V340M1142 309V340M1238 309V340" /></Plan>
    {/* pneus sous l'escalier */}
    <Plan z={330}><g transform="translate(792 812)"><Roue /></g><g transform="translate(842 812)"><path d={c(0, 0, 37)} strokeWidth={6} /><path d={c(0, 0, 30)} /></g></Plan>
    {/* escalier : limon du fond et marches */}
    <Plan z={230}><path d="M722 510H768L985 846V850H962L756 528H722Z" fill={e6} strokeWidth={2} /></Plan>
    <Fuite A={[722, 510]} B={[770, 510]} z={[120, 230]} fill={W} strokeWidth={2} />
    {Array.from({ length: 11 }, (_, i) => { const [x, y] = marche(i + 1); return <Fuite key={i} A={[x - 18, y]} B={[x + 8, y]} z={[120, 230]} fill={W} strokeWidth={1.4} /> })}
    {/* pied d'atelier et table à dévoiler */}
    <Plan z={200}><path d="M1106 846V668M1106 846L1078 852M1106 846L1134 852M1106 820L1086 850M1106 820L1126 850" strokeWidth={5} /><path d="M1097 664h22v16h-22z" fill={e5} strokeWidth={GRAS} /></Plan>
    <Boite x={[1318, 1378]} y={[788, 796]} z={[190, 250]} face={W} dessus={W} /><Plan z={192}><path d="M1326 796L1322 850M1370 796L1374 850M1324 826H1372" strokeWidth={GRAS} /></Plan>
  </>
}

function Toit() {
  return <>
    <Plan z={150}><path d="M588 200V150h34v50" fill={W} strokeWidth={GRAS} /><path d="M582 150h46l-8-12h-30z" fill={E} /><path d="M650 200V96M636 108h28M640 120h20M650 96l-10-8M650 96l10-8" strokeWidth={2} /></Plan>
    {/* citerne : cuve cerclée, chapeau, échelle, jauge */}
    <Plan z={GENS}>
      <path d="M344 216V152M476 216V152M344 210L476 158M476 210L344 158" strokeWidth={5} />
      <path d="M478 44H492V214M506 44V214M506 44H492M492 60h14M492 78h14M492 96h14M492 114h14M492 132h14M492 150h14M492 168h14M492 186h14M492 204h14" strokeWidth={2} />
      <path d="M330 34H490V150C460 160 360 160 330 150Z" fill={e5} strokeWidth={GRAS} />
      <path d={suite(9, i => `M${346 + i * 16} 36V154`)} strokeOpacity={.55} />
      <path d="M330 34H490V52C460 60 360 60 330 52Z" fill={W} stroke="none" /><path d="M330 52C360 60 460 60 490 52" stroke={W} strokeWidth={2} />
      <path d="M330 34H490V150C460 160 360 160 330 150Z" strokeWidth={GRAS} />
      <path d="M326 70H494M326 104H494M326 138H494" strokeWidth={3.4} />
      <path d="M410-12V-1400" strokeWidth={38} /><path d="M410-12V-1400" stroke={e5} strokeWidth={26} />
      <path d="M318 36L410-14L502 36Z" fill={W} strokeWidth={GRAS} /><path d="M410-14L372 36M410-14L410 36M410-14L448 36" /><path d="M382-22h56v14h-56z" fill={W} strokeWidth={GRAS} />
      <path d="M352 60V142M364 60V142M352 60a6 6 0 0 1 12 0M352 142a6 6 0 0 0 12 0" fill={W} strokeWidth={2} /><path d="M358 74V142" stroke={M} strokeWidth={4} />
      <path d="M404 156h12v20h-12z" fill={W} strokeWidth={2} />
      <g className={s.avant}><path d="M398 176h24v14h-24z" fill={W} strokeWidth={2.2} /><path d="M388 183H432" stroke={M} strokeWidth={6} /></g>
    </Plan>
  </>
}

/** Tout ce qui se trouve derrière les gens. */
export function Fond() {
  return <><path d={r(-900, 850, 3800, 60)} fill={e6} stroke="none" /><Rue /><Accueil /><Bureau /><Reserve /><Atelier /><Toit /></>
}

/** Tout ce qui passe devant eux : meubles du premier plan, puis la matière coupée, pleine. */
export function Devant() {
  const [x9, y9] = marche(12)
  return <>
    {/* plante de l'entrée */}
    <Plan z={70}><path d="M284 850l-5-34h34l-5 34z" fill={e5} strokeWidth={GRAS} /><path d="M296 816c-4-26-20-34-32-34 2 20 14 32 32 34zM296 816c-2-34 4-52 18-62 8 26 2 48-18 62zM296 816c8-20 22-26 34-24-4 16-16 24-34 24zM296 816c-10-20-10-40-4-56" fill={e4} strokeWidth={2} /></Plan>
    {/* comptoir */}
    <Boite x={[430, 512]} y={[752, 850]} z={[66, 146]} face={e5} cote={e6}><path d={suite(7, i => `M${440 + i * 10.4} 760V840`)} stroke={E} strokeWidth={1.4} /><path d="M430 842H512" stroke={E} strokeWidth={3} /></Boite>
    <Boite x={[422, 520]} y={[742, 752]} z={[58, 152]} face={W} dessus={W} />
    {/* bureau de Paule */}
    <Boite x={[446, 500]} y={[440, 506]} z={[74, 146]} face={W} cote={e3}><path d="M446 462H500M446 484H500M466 451h14M466 473h14M466 495h14" strokeWidth={1.6} /></Boite>
    <Plan z={72}><path d="M378 440V510" strokeWidth={5} /></Plan>
    <Boite x={[366, 512]} y={[430, 440]} z={[68, 150]} face={W} dessus={W} cote={W} />
    {/* escalier : limon et garde-corps de devant */}
    <Plan z={118}>
      <path d={`M722 510H768L${x9} ${y9 - 4}V850H962L756 528H722Z`} fill={e5} strokeWidth={GRAS} />
      <path d={`M726 510V424M766 510V424M724 424H766L${x9 - 2} ${y9 - 88}V850` + [2, 4, 6, 8, 10].map(i => { const [x, y] = marche(i); return `M${x} ${y}V${y - 86}` }).join('')} strokeWidth={GRAS} />
      <path d={`M726 467H766L${x9 - 2} ${y9 - 44}`} />
    </Plan>
    {/* cartons de la réserve */}
    <Boite x={[1436, 1482]} y={[812, 850]} z={[40, 100]} face={W}><path d="M1452 812v16h14v-16M1442 842h16" /></Boite>
    <Boite x={[1442, 1474]} y={[784, 812]} z={[48, 94]} face={e4} cote={e5}><path d="M1453 784v12h10v-12" /></Boite>

    {/* matière coupée */}
    <path d={r(230, 180, 26, 450) + r(256, 510, 444, 26) + r(256, 200, 444, 26) + r(700, 180, 22, 140) + r(700, 510, 22, 130) + SHEDS.map(x => `M${x} 300L${x + 170} 190V172L${x} 282Z`).join('') + r(1402, 172, 22, 468) + r(1424, 576, 242, 24) + r(1640, 550, 26, 100) + r(-900, 850, 3800, 17) + r(-900, 899, 3800, 400)} fill={E} strokeWidth={GRAS} />
    <path d={r(256, 510, 444, 26) + r(256, 200, 444, 26) + r(230, 180, 26, 450) + r(1402, 188, 22, 452) + r(1424, 576, 242, 24)} fill="url(#hachures)" stroke="none" />
    {/* vitrages coupés, tirant de charpente, chéneaux */}
    <path d={SHEDS.slice(0, 3).map(x => `M${x + 167} 190V282M${x + 173} 190V282`).join('')} strokeWidth={1.6} />
    <path d={r(722, 300, 680, 8)} fill={e4} strokeWidth={2} /><path d={SHEDS.map(x => `M${x + 85} 300V245`).join('')} strokeWidth={4} />
    <path d={r(243 - 8, 172, 42, 8) + r(692, 172, 38, 8) + r(1394, 164, 38, 8) + r(1632, 542, 42, 8)} fill={W} strokeWidth={2} />
    {/* enseigne et bras du store */}
    <path d="M230 604L112 654V668M230 716L142 641" strokeWidth={GRAS} /><path d="M112 654v15l6-5 6 5 6-5 6 5 6-5 6 5 6-5" fill={W} />
    <path d="M230 478H150M164 478V494M196 478V494M230 500L208 478" strokeWidth={GRAS} />
    <g transform="translate(180 524) scale(.78)"><circle r={42} fill={W} strokeWidth={4} /><Roue /></g>
  </>
}
