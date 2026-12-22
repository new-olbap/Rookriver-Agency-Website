'use client'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { Icone } from '@/components/Icone'
import { demos as T, metiers, type Metier } from '@/content/sites'
import type { Lang } from '@/lib/i18n'
import { suivre, useImage } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import { euros } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { Dessin } from './Dessin'
import { carreaux, courriel } from './outils'
import s from './Demos.module.css'

type P = { lang: Lang }

function Portfolio({ lang }: P) {
  const [vu, setVu] = useState(0)
  return <div className={s.portfolio}>{(['photographe', 'restaurant', 'cabinet', 'boutique'] as Metier[]).map((m, i) => <button key={m} type="button" aria-pressed={vu === i} aria-label={`${T.voir[lang]}${lang === 'fr' ? '\u00a0:' : ':'} ${T.portfolio[lang][i]}`} onClick={() => setVu(i)}><Dessin metier={m} /><span>{T.portfolio[lang][i]}</span></button>)}</div>
}

function Vitrine({ lang }: P) {
  const [h, setH] = useState(18.5), ouvert = h >= 9 && h < 19, nuit = h < 7 || h >= 19.5
  const texte = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(h * 36e5))
  return (
    <div className={s.vitrine} data-ouvert={ouvert || undefined} data-nuit={nuit || undefined}>
      <svg viewBox="0 0 600 300" aria-hidden="true"><rect className={s.ciel} width="600" height="300" /><circle className={s.astre} cx={40 + h / 24 * 520} cy={190 - Math.sin(h / 24 * Math.PI) * 150} r="20" />
        <path d="M0 268H600V300H0Z" fill="#0b2320" /><path d="M90 78H510V268H90Z" fill="#7c3c20" /><path d="M78 62H522V84H78Z" fill="#5a2711" />
        <g className={s.lumiere}><path d="M118 132H300V244H118Z" /><path d="M410 132H482V268H410Z" /><path d="M326 132H388V244H326Z" /></g>
        <path d="M140 244V196H166V244M182 244V176C182 164 208 164 208 176V244M226 244V206H276V244M338 244V190H374V244" fill="#0b2320" opacity=".72" />
        <path className={s.rideau} d="M118 132H300V244H118ZM326 132H388V244H326Z" /><path d="M104 96H496L516 128H84Z" fill="#dd8f67" /><path d="M150 96L142 128H200L202 96M254 96V128H314V96M370 96L372 128H430L424 96" fill="#f4f8f6" />
      </svg>
      <label>{T.heure[lang]} <b>{texte}</b><input type="range" min={0} max={23.75} step={.25} value={h} aria-valuetext={texte} onChange={e => setH(+e.target.value)} /></label>
      <p role="status">{!ouvert ? T.ferme[lang] : h >= 18 ? T.bientot[lang] : T.ouvert[lang]}</p>
    </div>
  )
}

function Unique({ lang }: P) {
  const [etat, setEtat] = useState<'' | 'vide' | 'faux' | 'bon'>(''), champ = useRef<HTMLInputElement>(null)
  const envoyer = (e: FormEvent) => { e.preventDefault(); const v = champ.current!.value; const x = !v.trim() ? 'vide' : courriel(v) ? 'bon' : 'faux'; setEtat(x); jouer(x === 'bon' ? 'reussite' : 'erreur'); if (x !== 'bon') champ.current!.focus() }
  return (
    <div className={s.unique}>
      <p>{T.accrocheUnique[lang]}</p>
      {etat === 'bon' ? <div role="status"><p>{T.emailBon[lang]}</p><button type="button" autoFocus onClick={() => { setEtat(''); requestAnimationFrame(() => champ.current?.focus()) }}>{T.recommencer[lang]}</button></div>
        : <form onSubmit={envoyer} noValidate><label>{T.email[lang]}<input ref={champ} type="email" autoComplete="off" aria-invalid={etat ? true : undefined} aria-describedby="demo-email" onChange={() => etat && setEtat('')} /></label><button>{T.inscrire[lang]}</button><p id="demo-email" role="alert">{etat === 'vide' ? T.emailVide[lang] : etat === 'faux' ? T.emailFaux[lang] : ''}</p></form>}
    </div>
  )
}

const PRIX = [64, 18, 42], STOCK = [2, 6, 3] // objets d'exemple
function Boutique({ lang }: P) {
  const [n, setN] = useState([0, 0, 0]), rayon = useRef<HTMLUListElement>(null), total = n.reduce((a, x, i) => a + x * PRIX[i], 0)
  const bouger = (i: number, d: number) => { setN(n.map((x, k) => k === i ? Math.min(STOCK[i], Math.max(0, x + d)) : x)); jouer(d > 0 ? 'pierre' : 'goutte'); if (n[i] + d < 1) rayon.current!.querySelectorAll('button')[i].focus() } // la ligne du panier disparaît : le clavier retourne au rayon
  return (
    <div className={s.boutique}>
      <ul ref={rayon}>{T.objets[lang].map((x, i) => <li key={x}><Dessin metier="boutique" cadre={['50 150 200 270', '195 330 165 105', '238 150 150 275'][i]} /><b>{x}</b><span>{n[i] >= STOCK[i] ? T.epuise[lang] : euros(PRIX[i], lang)}</span><button type="button" disabled={n[i] >= STOCK[i]} onClick={() => bouger(i, 1)}>{T.ajouter[lang]}<span className="vh"> {x}</span></button></li>)}</ul>
      <div className={s.panier} aria-live="polite"><b>{T.panier[lang]}</b>
        {total ? <><ul>{n.map((x, i) => x > 0 && <li key={i}>{x} × {T.objets[lang][i]}<button type="button" onClick={() => bouger(i, -1)} aria-label={`${T.retirer[lang]} ${T.objets[lang][i]}`}><Icone nom="moins" /></button></li>)}</ul><p>{T.total[lang]} <strong>{euros(total, lang)}</strong></p></> : <p>{T.panierVide[lang]}</p>}
      </div>
    </div>
  )
}

const HEURES = ['9 h', '10 h 30', '14 h', '15 h 30', '17 h'], HOURS = ['9am', '10.30am', '2pm', '3.30pm', '5pm'], PRIS = ['0-0', '0-2', '1-1', '1-3', '1-4', '2-0', '2-2']
function Reservation({ lang }: P) {
  const [c, setC] = useState<string | null>(null), H = lang === 'fr' ? HEURES.map(x => x.replace(/ /g, '\u00a0')) : HOURS, dit = c && `${T.jours[lang][+c[0]]} ${T.a[lang]} ${H[+c[2]]}`
  return (
    <div className={s.agenda}>
      <div>{T.jours[lang].map((j, i) => <div key={j} role="group" aria-label={j}><b>{j}</b>{H.map((h, k) => { const id = `${i}-${k}`, pris = PRIS.includes(id); return <button key={h} type="button" disabled={pris} aria-pressed={c === id} aria-label={pris ? `${h}, ${T.pris[lang]}` : h} onClick={() => { setC(id); jouer('pierre') }}>{h}</button> })}</div>)}</div>
      <p role="status">{dit ? <>{T.retenu[lang]} <strong>{dit}</strong>. <button type="button" onClick={e => { e.currentTarget.closest<HTMLElement>(`.${s.agenda}`)!.querySelector<HTMLElement>('[aria-pressed=true]')!.focus(); setC(null) }}>{T.annuler[lang]}</button></> : T.choisir[lang]}</p>
    </div>
  )
}

function Application({ lang }: P) {
  const [l, setL] = useState(4.2), [w, setW] = useState(2.7), nb = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 1 })
  const reglette = (nom: string, v: number, f: (x: number) => void) => <label>{nom} <b>{nb.format(v)}{'\u00a0'}{T.metre[lang]}</b><input type="range" min={1} max={6} step={.1} value={v} onChange={e => f(+e.target.value)} /></label>
  return (
    <div className={s.application}>
      <svg viewBox="0 0 600 600" aria-hidden="true"><defs><pattern id="carreau" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#0b2320" /><rect width="28.500" height="28.500" fill="#8fc3b1" /><path d="M0 28.500A28.500 28.500 0 0 1 28.500 0V28.500Z" fill="#1f6355" /></pattern></defs><rect width={l * 100} height={w * 100} fill="url(#carreau)" /></svg>
      <div>{reglette(T.longueur[lang], l, setL)}{reglette(T.largeur[lang], w, setW)}<p role="status"><strong>{carreaux(l, w)}</strong> {T.carreaux[lang]}</p></div>
    </div>
  )
}

const VENTES = [[14, 2], [31, 6], [9, 3], [22, 0], [17, 11]]
const PRODUITS = { fr: ['Vase Dune', 'Bol du matin', 'Pichet droit', 'Assiette creuse', 'Tasse basse'], en: ['Dune vase', 'Morning bowl', 'Straight jug', 'Deep plate', 'Low cup'] }
function Tableau({ lang }: P) {
  const [tri, setTri] = useState({ c: 1, sens: -1 })
  const lignes = PRODUITS[lang].map((nom, i) => ({ nom, v: [nom, ...VENTES[i]] })).sort((a, b) => tri.sens * (typeof a.v[tri.c] === 'string' ? String(a.v[tri.c]).localeCompare(String(b.v[tri.c]), lang) : +a.v[tri.c] - +b.v[tri.c]))
  return (
    <table className={s.tableau}>
      <thead><tr>{T.colonnes[lang].map((x, c) => <th key={x} scope="col" aria-sort={tri.c === c ? tri.sens > 0 ? 'ascending' : 'descending' : undefined}><button type="button" onClick={() => setTri({ c, sens: tri.c === c ? -tri.sens : c ? -1 : 1 })}><span className="vh">{T.trier[lang]} </span>{x}{tri.c === c && <Icone nom={tri.sens > 0 ? 'haut' : 'bas'} taille="1em" />}</button></th>)}</tr></thead>
      <tbody>{lignes.map(({ nom, v }) => <tr key={nom}><th scope="row">{nom}</th><td><span className={s.barre} style={{ width: `${+v[1] / 31 * 74}%` }} />{v[1]}</td><td>{v[2] === 0 ? T.epuise[lang] : v[2]}</td></tr>)}</tbody>
    </table>
  )
}

/** Tour d'échecs dessinée face par face sur une toile 2D : une vraie perspective, sans second contexte WebGL. */
const PROFIL = [[1.02, 0], [1.02, .16], [.9, .22], [.94, .36], [.62, .62], [.5, 1.05], [.47, 1.75], [.54, 1.88], [.76, 2.0], [.76, 2.5]], PANS = 24
function Tour({ lang }: P) {
  const toile = useRef<HTMLCanvasElement>(null), e = useRef({ a: .5, but: .5, vu: 9, pris: false })
  useImage(toile, (_, dt) => {
    const k = e.current, c = toile.current!; if (!k.pris && k.but === .5) k.but = 1.9
    k.a = reduit() ? k.but : suivre(k.a, k.but, 5, dt)
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio); if (c.width !== Math.round(w * d)) { c.width = w * d; c.height = h * d; k.vu = 99 }
    if (Math.abs(k.a - k.vu) < 5e-4) return; k.vu = k.a
    const x = c.getContext('2d')!, ech = Math.min(h * 1.8, w * 1.6), T = k.a, face: { z: number; p: number[][]; l: number }[] = []
    const pt = (r: number, y: number, i: number, dedans = 1) => { const a = i / PANS * Math.PI * 2 + T; return [r * dedans * Math.sin(a), y - 1.32, r * dedans * Math.cos(a)] }
    const projeter = ([X, Y, Z]: number[]) => { const cy = Y * .955 - Z * .296, cz = Y * .296 + Z * .955, f = ech / (6.2 - cz); return [w / 2 + X * f * .92, h / 2 - cy * f * .92, cz] }
    const quad = (q: number[][]) => {
      const u = q[1].map((v, j) => v - q[0][j]), v = q[3].map((v, j) => v - q[0][j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], N = Math.hypot(...n) || 1, p = q.map(projeter)
      if ((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0) return
      face.push({ z: p.reduce((s, r) => s + r[2], 0), p, l: Math.max(0, (n[0] * -.5 + n[1] * .55 + n[2] * .67) / N) })
    }
    for (let i = 0; i < PANS; i++) {
      for (let j = 0; j < PROFIL.length - 1; j++) { const [r, y] = PROFIL[j], [R, Y] = PROFIL[j + 1]; quad([pt(r, y, i), pt(r, y, i + 1), pt(R, Y, i + 1), pt(R, Y, i)]) }
      const haut = i % 4 < 2 ? 2.86 : 2.5, voisin = (j: number) => (i + j + PANS) % PANS % 4 < 2
      quad([pt(.76, haut, i), pt(.76, haut, i + 1), pt(.76, haut, i + 1, .72), pt(.76, haut, i, .72)]); quad([pt(.76, 2.2, i + 1, .72), pt(.76, 2.2, i, .72), pt(.76, haut, i, .72), pt(.76, haut, i + 1, .72)])
      if (haut > 2.5) { quad([pt(.76, 2.5, i), pt(.76, 2.5, i + 1), pt(.76, haut, i + 1), pt(.76, haut, i)]); if (!voisin(-1)) quad([pt(.76, 2.5, i, .72), pt(.76, 2.5, i), pt(.76, haut, i), pt(.76, haut, i, .72)]); if (!voisin(1)) quad([pt(.76, 2.5, i + 1), pt(.76, 2.5, i + 1, .72), pt(.76, haut, i + 1, .72), pt(.76, haut, i + 1)]) }
    }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.lineWidth = .8; x.lineJoin = 'round'
    for (const f of face.sort((a, b) => a.z - b.z)) { const l = f.l, br = l ** 9 * .9; x.fillStyle = x.strokeStyle = `rgb(${42 + l * 178 + br * 60 | 0} ${22 + l * 112 + br * 90 | 0} ${16 + l * 78 + br * 90 | 0})`; x.beginPath(); f.p.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.stroke() }
  })
  const tourner = (d: number) => { const k = e.current; k.pris = true; k.but += d; toile.current!.setAttribute('aria-valuenow', String(Math.round(((k.but * 180 / Math.PI) % 360 + 360) % 360))) }
  const tirer = (v: PointerEvent<HTMLCanvasElement>) => { const el = v.currentTarget; let x = v.clientX; el.setPointerCapture(v.pointerId); const f = (m: globalThis.PointerEvent) => { tourner((m.clientX - x) * .011); x = m.clientX }, fin = () => { el.removeEventListener('pointermove', f); el.removeEventListener('pointerup', fin); el.removeEventListener('pointercancel', fin) }; el.addEventListener('pointermove', f); el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin) }
  return <div className={s.tour}><canvas ref={toile} role="slider" tabIndex={0} aria-label={T.tour3d[lang]} aria-valuemin={0} aria-valuemax={360} aria-valuenow={110} data-curseur={T.glisser[lang]} onPointerDown={tirer} onKeyDown={(v: KeyboardEvent) => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[v.key]; if (d) { v.preventDefault(); tourner(d) } }} /><p>{T.tourner[lang]}</p></div>
}

function Refonte({ lang }: P) {
  const [x, setX] = useState(36), M = metiers.hotel
  return (
    <div className={s.refonte} style={{ '--x': `${x}%` } as React.CSSProperties}>
      <div className={s.neuf}><Dessin metier="hotel" /><b>{M.exemple[lang]}</b><p>{M.accroche[lang]}</p></div>
      <div className={s.vieux}><b>{T.ancien[lang][0]}</b><u>{T.ancien[lang][1]}</u><p>{M.exemple[lang]}, {M.accroche[lang]}</p><small>{T.ancien[lang][2]}</small></div>
      <label><span className="vh">{T.refonte[lang]}</span><input type="range" min={0} max={100} value={x} aria-valuetext={`${T.avant[lang]} ${x} %, ${T.apres[lang]} ${100 - x} %`} onChange={e => setX(+e.target.value)} /></label>
    </div>
  )
}

function Maintenance({ lang }: P) {
  const [m, setM] = useState(9), [avec, setAvec] = useState(false), [a, b] = T.ilya[lang], usure = avec ? 0 : m / 24
  const valeurs = avec || !m ? [T.zero[lang], avec ? T.jour[lang] : T.lancement[lang], T.zero[lang]] : [String(Math.round(m * 1.8)), `${a} ${m} ${b}`.trim(), String(Math.ceil(m / 3))]
  return (
    <div className={s.maintenance}>
      <div aria-hidden="true" style={{ '--u': usure } as React.CSSProperties}><Dessin metier="cabinet" /></div>
      <div>
        <label>{T.mois[lang]} <b>{m}</b><input type="range" min={0} max={24} value={m} onChange={e => setM(+e.target.value)} /></label>
        <label className={s.coche}><input type="checkbox" checked={avec} onChange={e => setAvec(e.target.checked)} />{T.avec[lang]}</label>
        <dl aria-live="polite">{T.etats[lang].map((x, i) => <div key={x}><dt>{x}</dt><dd>{valeurs[i]}</dd></div>)}</dl>
      </div>
    </div>
  )
}

const D: Record<string, (p: P) => React.ReactNode> = { portfolio: Portfolio, vitrine: Vitrine, unique: Unique, boutique: Boutique, reservation: Reservation, application: Application, tableau: Tableau, troisd: Tour, refonte: Refonte, maintenance: Maintenance }
/** Montée seulement quand la ligne s'ouvre : dix démonstrations fermées ne coûtent rien. */
export function Demo({ id, lang }: { id: string; lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), [ouvert, setOuvert] = useState(false)
  useEffect(() => { const d = ref.current!.closest('details')!, f = () => setOuvert(d.open); f(); d.addEventListener('toggle', f); return () => d.removeEventListener('toggle', f) }, [])
  const Piece = D[id]
  return <div ref={ref} className={s.demo}>{ouvert && <><Piece lang={lang} /><p className={s.exemple}>{T.exemple[lang]}</p></>}</div>
}
