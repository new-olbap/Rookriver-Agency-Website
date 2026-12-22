'use client'
import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { Bouton } from '@/components/Bouton'
import { LigneEau } from '@/components/Eau'
import { Icone } from '@/components/Icone'
import { defilerVers } from '@/components/Vie'
import { ids, metiers, rue as T, type IdMetier } from '@/content/professionnels'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { lisser, melanger, progression, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { Devanture, TourPlate } from './Devantures'
import { devisDe, useMetier } from './etat'
import { lireMetier } from './moteur'
import s from './Rue.module.css'

const TOITS = 'M0 260V150h40v-26h16v26h30l46-40 46 40v-14h60V92h14V70h18v22h70v58l40-44h70l40 44v30h34V112h22v-18h10v18h60v40l54-36 54 36h20V80h90v-14h12v14h22v90h36l44-34 44 34h8v-60h16v-20h14v20h54v36h44l30-28h60l30 28v114z'

/** Une rue de douze maisons au pied de la tour. On la fait glisser, une façade se lève, et en descendant on entre dans la maison ouverte. */
export function Rue({ lang, dit: mention }: { lang: Lang; dit: string }) {
  const { metier, choisir } = useMetier(), reduit = usePrefs(p => p.reduit)
  const cadre = useRef<HTMLElement>(null), rail = useRef<HTMLDivElement>(null), monde = useRef<HTMLDivElement>(null), loin = useRef<HTMLDivElement>(null), toits = useRef<HTMLDivElement>(null), pres = useRef<HTMLDivElement>(null), dit = useRef<HTMLDivElement>(null), nuit = useRef<HTMLDivElement>(null)
  const geste = useRef({ x: 0, v: 0, tenu: false, bouge: 0 })

  const maison = (m: IdMetier) => rail.current!.querySelector<HTMLElement>(`[data-m='${m}']`)!
  const centrer = useCallback((m: IdMetier, doux = true) => {
    const r = rail.current!, el = maison(m); geste.current.v = 0
    r.scrollTo({ left: el.offsetLeft - (r.clientWidth - el.offsetWidth) * (innerWidth > 860 ? .4 : .5), behavior: doux && !usePrefs.getState().reduit ? 'smooth' : 'instant' })
  }, [])
  const ouvrir = (m: IdMetier) => { if (m !== metier) jouer('pierre'); choisir(m); centrer(m) }
  useEffect(() => { const m = lireMetier(location.search); useMetier.setState({ metier: m }); centrer(m, false) }, [centrer])

  useImage(cadre, (_, dt) => {
    const r = rail.current!, g = geste.current
    if (!g.tenu && Math.abs(g.v) > 8) { r.scrollLeft -= g.v * dt; g.v *= Math.exp(-2.6 * dt) } // l’élan de la rivière : un long amorti
    const x = r.scrollLeft, p = progression(cadre.current!, 'collant'), k = lisser(0, 1, p), vh = innerHeight, el = maison(useMetier.getState().metier)
    const ox = el.offsetLeft - x + el.offsetWidth / 2, oy = r.offsetTop + r.clientHeight * .6
    monde.current!.style.transform = k ? `translate(${(innerWidth / 2 - ox) * k}px, ${(vh * .5 - oy) * k}px) translate(${ox}px, ${oy}px) scale(${1 + 2.6 * k * k}) translate(${-ox}px, ${-oy}px)` : ''
    loin.current!.style.transform = `translate(${-x * .03}px, ${-k * vh * .05}px) scale(${1 + k * .22})`
    toits.current!.style.transform = `translate(${-x * .38}px, ${k * vh * .1}px) scale(${1 + k * .8})`
    pres.current!.style.transform = `translate(${-x * 1.5}px, ${k * vh * .9}px) scale(${1 + k})`
    dit.current!.style.transform = `translateY(${-.75 * k * vh}px)`
    nuit.current!.style.opacity = String(.7 * lisser(.5, 1, p)) // la rue reste lisible jusqu’à ce que l’eau la couvre
    return `${x} ${k} ${ox} ${oy}`
  }, !reduit)

  const d = devisDe(metier), p = T.prix[lang] as string[]
  const debut = (e: PointerEvent) => { if (e.pointerType === 'mouse' && e.button === 0) Object.assign(geste.current, { x: e.clientX, v: 0, tenu: true, bouge: 0 }) }
  useEffect(() => {
    let t = 0
    const bouger = (e: globalThis.PointerEvent) => { const g = geste.current; if (!g.tenu) return; const d = e.clientX - g.x; g.x = e.clientX; g.bouge += Math.abs(d); rail.current!.scrollLeft -= d; const dt = Math.max(8, e.timeStamp - t); t = e.timeStamp; g.v = melanger(g.v, d / dt * 1000, .3) }
    const finir = () => { geste.current.tenu = false }
    addEventListener('pointermove', bouger); addEventListener('pointerup', finir); addEventListener('pointercancel', finir)
    return () => { removeEventListener('pointermove', bouger); removeEventListener('pointerup', finir); removeEventListener('pointercancel', finir) }
  }, [])
  // au doigt, la maison où l'on s'arrête est celle qu'on choisit
  const arret = useRef(0)
  const glisse = () => {
    clearTimeout(arret.current)
    if (innerWidth <= 860) arret.current = window.setTimeout(() => {
      const r = rail.current; if (!r) return
      const c = r.scrollLeft + r.clientWidth / 2, ecart = (m: IdMetier) => { const el = maison(m); return Math.abs(el.offsetLeft + el.offsetWidth / 2 - c) }
      const m = ids.reduce((a, b) => ecart(b) < ecart(a) ? b : a)
      if (m !== useMetier.getState().metier) { jouer('pierre'); choisir(m) }
    }, 180)
  }
  const pas = (n: number) => ouvrir(ids[(ids.indexOf(metier) + n + ids.length) % ids.length])
  const clavier = (e: KeyboardEvent) => {
    const i = ids.indexOf(metier), but = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }[e.key]
    if (but == null || !ids[but]) return
    e.preventDefault(); ouvrir(ids[but]); maison(ids[but]).focus({ preventScroll: true })
  }
  return (
    <section ref={cadre} className={s.rue} data-theme="ciel">
      <div className={s.colle}>
        <div ref={loin} className={s.loin}><TourPlate /></div>
        <div ref={toits} className={s.toits}><svg viewBox="0 0 3600 260" aria-hidden="true">{[0, 1, 2].map(i => <path key={i} transform={`translate(${i * 1196})`} d={TOITS} />)}</svg></div>
        <div ref={dit} className={s.dit}>
          <h1 lang={lang}><span>{T.h1[lang][0]}</span> <span>{T.h1[lang][1]}</span></h1>
          <p className={s.offre}>{T.chapo[lang]} <a href="#equipe">{T.equipe[lang]}</a></p>
        </div>
        <div ref={monde} className={s.monde}>
          <div className={s.lac} />
          <div ref={rail} onScroll={glisse} className={s.rail} role="toolbar" aria-label={T.label[lang] as string} onPointerDown={debut} onKeyDown={clavier} onDragStart={e => e.preventDefault()} data-curseur={T.geste[lang] as string}>
            {ids.map(m => (
              <button key={m} data-m={m} className={s.maison} tabIndex={m === metier ? 0 : -1} aria-pressed={m === metier} aria-label={metiers[m].enseigne[lang]} onClick={e => { if (geste.current.bouge < 7 || !e.detail) { if (m === metier) defilerVers('#simulation'); else ouvrir(m) } geste.current.bouge = 0 }}>
                <Devanture id={m} enseigne={metiers[m].enseigne[lang]} vue="rue" ouvert={m === metier} reflet />
              </button>
            ))}
          </div>
        </div>
        <div ref={pres} className={s.pres} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <svg key={i} viewBox="0 0 120 620" style={{ left: `calc(var(--l) * ${1.42 + i * 2.1})` }}><path d="M56 600V96h8v504M44 600h32l4 20H40zM50 300h20v10H50M60 96V70h34v14" /><path className={s.lanterne} d="M80 84h28l6 40H74z" /><path d="M78 84l16-16 16 16zM72 124h44v7H72z" /></svg>)}
          <svg className={s.barque} viewBox="0 0 420 120"><path d="M10 40h400q-20 58-70 60H70Q26 92 10 40z" /><path className={s.lisse} d="M10 40h400l-3 12H14zM130 52v44M250 52v44" /><path d="M300 40L388-46l5 4-78 82z" /></svg>
        </div>
        <div className={s.surface}><LigneEau calme /></div>
        <div className={s.bas}>
          <p className={s.jai}><span>{T.jai[lang]}</span> <span className={s.choix}><select value={metier} onChange={e => ouvrir(e.target.value as IdMetier)} aria-label={T.jai[lang] as string}>{ids.map(m => <option key={m} value={m}>{metiers[m].un[lang]}</option>)}</select><Icone nom="bas" taille=".62em" /></span></p>
          <p className={s.prix}>{p[0]}<strong>{fourchette(d.cuivre, lang)}</strong>{p[1]}<strong>{fourchette(d.eau, lang)}</strong>{p[2]} <small>{mention}</small><small className={s.court}>{ui.estimation[lang]}</small></p>
          <div className={s.gestes}>
            <button onClick={() => pas(-1)} aria-label={T.avant[lang] as string}><Icone nom="gauche" /></button><button onClick={() => pas(1)} aria-label={T.apres[lang] as string}><Icone nom="droite" /></button>
            <Bouton onClick={() => defilerVers('#simulation')}>{T.jouer[lang]}</Bouton>
          </div>
        </div>
        <div ref={nuit} className={s.nuit} />
      </div>
    </section>
  )
}
