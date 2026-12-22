'use client'
import dynamic from 'next/dynamic'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { defilerVers } from '@/components/Vie'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import type { Etat } from './Maquette'
import { REPERES, T } from './textes'
import { arretA, DUREE, etapeA, HALTES, LIEUX, PAYSAGE, PORTRAIT, vueA } from './vues'
import s from './Traversee.module.css'

const Toile = dynamic(() => import('./Maquette'), { ssr: false })
const DEBUTS = [0, 125, 335, 480, DUREE]

/** Une seule réglette, quatre usages. n : nombre de graduations ; un : une grande graduation toutes les `un`. */
type Regle = { min: number; max: number; pas: number; n: number; un: number; marques: [number, string][] }
const nombres = (...v: number[]) => v.map(x => [x, String(x).replace('-', '−')] as [number, string])
const regle = (e: number, port: boolean, lang: Lang): Regle => [
  { min: -5, max: 5.5, pas: .05, n: 42, un: 4, marques: nombres(-4, -2, 0, 2, 4) },
  port ? { min: 0, max: 38, pas: .1, n: 38, un: 5, marques: nombres(0, 10, 20, 30) } : { min: -14, max: 14, pas: .1, n: 56, un: 4, marques: nombres(-10, -5, 0, 5, 10) },
  { min: 6, max: 21, pas: .25, n: 60, un: 4, marques: [6, 9, 12, 15, 18, 21].map(h => [h, lang === 'fr' ? `${h} h` : `${h}:00`] as [number, string]) },
  { min: 480, max: DUREE, pas: 2, n: 64, un: 8, marques: T.lieux[lang].map((l, i) => [LIEUX[i], l] as [number, string]) },
][e]

const metres = (v: number, lang: Lang) => { const t = `${v < -.004 ? '−' : v > .004 ? '+' : '±'}\u00a0${Math.abs(v).toFixed(2)}\u00a0m`; return lang === 'fr' ? t.replace('.', ',') : t }
function lire(e: number, v: number, port: boolean, lang: Lang) {
  if (e === 2) { const h = Math.floor(v), m = String(Math.round((v - h) * 60)).padStart(2, '0'); return lang === 'fr' ? `${h}\u00a0h\u00a0${m}` : `${h}:${m}` }
  if (e < 3) return metres(v, lang)
  if (v < 545) return metres(0, lang) // encore en l'air, au-dessus de la rue
  const w = vueA(port ? PORTRAIT : PAYSAGE, v)
  return metres(-.75 * Math.round(borner((1.64 - w.z - Math.sin(w.el * Math.PI / 180) * .5) / .75, 0, 6)), lang)
}

/** Le plan, la coupe, la maquette et la visite : une scène collante, un seul modèle, un seul geste. */
export function Traversee({ lang }: { lang: Lang }) {
  const boite = useRef<HTMLElement>(null), colle = useRef<HTMLDivElement>(null), curseur = useRef<HTMLInputElement>(null), sortie = useRef<HTMLOutputElement>(null)
  const etat = useRef<Etat>({ t: 0, regle: [null, null, null], tour: [0, 0], direct: false, etiquettes: [] }), prise = useRef<{ x: number; y: number } | null>(null), tenue = useRef(false)
  const [etape, setEtape] = useState(0), [port, setPort] = useState(false), [prete, setPrete] = useState(false)
  const { webgl, reduit } = usePrefs(), R = regle(etape, port, lang)

  /** la valeur visée : celle qu'on a posée, sinon celle du défilement */
  const cible = (e: number) => { const E = etat.current, v = vueA(port ? PORTRAIT : PAYSAGE, E.t); return e === 0 ? E.regle[0] ?? v.haut : e === 1 ? E.regle[1] ?? v.lame : e === 2 ? E.regle[2] ?? v.heure : E.t }
  const poser = (e: number, v: number) => {
    if (e < 3) etat.current.regle[e] = borner(v, R.min, R.max)
    else defilerVers(boite.current!.offsetTop + v / 100 * colle.current!.offsetHeight, { immediat: true })
  }

  useImage(boite, () => {
    const b = boite.current!, h = colle.current!.offsetHeight, E = etat.current, t = borner(-b.getBoundingClientRect().top / h * 100, 0, DUREE), e = etapeA(t), p = innerWidth < innerHeight
    E.t = t; E.direct = reduit
    if (p !== port) setPort(p)
    if (e !== etape) { E.regle[0] = E.regle[1] = null; E.tour = [0, 0]; setEtape(e) }
    b.style.setProperty('--t', t.toFixed(1)); b.toggleAttribute('data-proche', Math.abs(t - HALTES[e]) < 48)
    b.dataset.theme = e > 1 && (E.regle[2] ?? 0) > 18.6 ? 'nuit' : 'chaux'
    const v = borner(cible(e), R.min, R.max), dit = lire(e, e > 2 && reduit ? arretA(v) : v, port, lang)
    if (!tenue.current && curseur.current) curseur.current.value = String(v)
    if (sortie.current && sortie.current.textContent !== dit) { sortie.current.textContent = dit; curseur.current?.setAttribute('aria-valuetext', dit) }
    return `${t} ${v} ${p}`
  })

  const glisser = (dx: number, dy: number) => {
    const E = etat.current, l = colle.current!.offsetWidth
    if (etape < 2) poser(etape, cible(etape) + dx / l * (R.max - R.min) * 1.2)
    else E.tour = [E.tour[0] + dx * (etape === 2 ? -.32 : .16), borner(E.tour[1] + dy * (etape === 2 ? .25 : .1), -60, 60)]
  }
  const clavier = (e: KeyboardEvent) => {
    const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (k) { e.preventDefault(); glisser(k * colle.current!.offsetWidth * (etape < 2 ? .02 : .03) * (etape === 3 ? -1.6 : 1), 0) }
  }
  const bouge = (e: PointerEvent) => { const p = prise.current; if (p) { glisser(e.clientX - p.x, e.clientY - p.y); prise.current = { x: e.clientX, y: e.clientY } } }
  const lache = () => { prise.current = null; tenue.current = false }

  return (
    <section ref={boite} className={s.traversee} data-theme="chaux" data-etape={etape} data-prete={prete && webgl ? '' : undefined} style={{ height: `${DUREE + 100}svh` }}>
      <div ref={colle} className={s.colle}>
        <div className={s.repli} aria-hidden="true">
          {['site', 'mobilier', 'structure'].map(n => <img key={n} src={`/img/projets/form/plan-${n}.svg`} alt="" width={12000} height={9000} />)}
          {prete || webgl || ['coupe', 'maquette', 'visite'].map((n, i) => <img key={n} className={s.vue} data-vue={i + 1} src={`/img/projets/form/vue-${n}.webp`} alt="" width={1600} height={1000} />)}
        </div>
        <Toile etat={etat} quandPrete={() => setPrete(true)} />
        <h1 className={s.nom} aria-label="FORM" style={{ viewTransitionName: 'projet' }}><span aria-hidden="true">FO</span><span aria-hidden="true">RM</span></h1>

        {webgl && <div className={s.prise} tabIndex={0} role="application" aria-label={T.scene[lang]} data-curseur={T.reglette[etape][lang][1]} onKeyDown={clavier}
          onPointerDown={e => { prise.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={bouge} onPointerUp={lache} onPointerCancel={lache} />}
        <div className={s.reperes} aria-hidden="true">
          {REPERES.map((r, i) => <span key={i} ref={x => { etat.current.etiquettes[i] = x }} data-la={r.etape === etape ? '' : undefined} data-cote={r.cote ? '' : undefined} data-grand={r.grand ? '' : undefined}><b>{r.l[lang]}</b></span>)}
        </div>

        <div className={s.cartouche}>
          <div className={s.textes}>
            <div className={s.volet} data-la={etape === 0 ? '' : undefined}>
              <p className={s.concept}>{ui.marqueConcept[lang]}</p>
              <p className="chapo">{T.amorce[lang]}</p>
            </div>
            {T.etapes.map((x, i) => (
              <div key={i} className={s.volet} data-la={etape === i + 1 ? '' : undefined}>
                <h2>{x[lang][0]}</h2>
                {x[lang].slice(1, webgl || i !== 1 ? 3 : 2).map(p => <p key={p}>{p}</p>)}{/* sans 3D, le plateau ne tourne pas */}
              </div>
            ))}
          </div>
          <div className={s.commandes}>
            <nav aria-label={T.changer[lang]}>
              {T.dessins[lang].map((d, i) => (
                <button key={d} type="button" aria-current={i === etape ? 'step' : undefined} style={{ '--de': DEBUTS[i], '--sur': DEBUTS[i + 1] - DEBUTS[i] } as React.CSSProperties}
                  onClick={() => defilerVers(boite.current!.offsetTop + HALTES[i] / 100 * colle.current!.offsetHeight, { immediat: reduit })}>{d}</button>
              ))}
            </nav>
            <div className={s.regle}>
              <label htmlFor="form-regle">{T.reglette[etape][lang][0]}</label><output ref={sortie} htmlFor="form-regle" aria-live="off" />
              <div className={s.echelle}>
                <svg viewBox={`0 0 ${R.n} 10`} preserveAspectRatio="none" aria-hidden="true"><path d={Array.from({ length: R.n + 1 }, (_, i) => `M${i} 0v${i % R.un ? 5 : 10}`).join('')} vectorEffect="non-scaling-stroke" /></svg>
                {R.marques.map(([v, l]) => <span key={l} aria-hidden="true" style={{ '--x': (v - R.min) / (R.max - R.min) } as React.CSSProperties}>{l}</span>)}
                <input id="form-regle" key={etape} ref={curseur} type="range" min={R.min} max={R.max} step={R.pas} defaultValue={R.min} onPointerDown={() => { tenue.current = true }} onPointerUp={lache} onPointerCancel={lache} onChange={e => poser(etape, +e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        <p className="vh" aria-live="polite">{T.dessins[lang][etape]}</p>
      </div>
    </section>
  )
}
