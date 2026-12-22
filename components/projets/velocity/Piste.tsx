'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { defilerVers } from '@/components/Vie'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, progression, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { autonomie } from './autonomie'
import { ambiance, capAstre, piste, sombre } from './monde'
import { feux, heureTexte, jantes, laques, moments, verres, type Config } from './options'
import { anybody, CAPITALE, largeurNom } from './police'
import { Profil } from './Profil'
import { allure, Reglette, touche } from './Reglette'
import { textes } from './textes'
import type { NomVue } from './Voiture'
import s from './velocity.module.css'

const Toile = dynamic(() => import('./Toile'))
const VUES: NomVue[] = ['piste', 'laque', 'jantes', 'verre', 'feux', 'heure']
/** Roue dessinée au trait, une par jante */
const Rayons = ({ id }: { id: string }) => <svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11" fill="none" stroke="currentColor" strokeWidth="2" /><circle r="1.6" fill="currentColor" />
  {Array.from({ length: id === 'lune' ? 5 : id === 'bras' ? 8 : 16 }, (_, i) => <path key={i} transform={`rotate(${i * 360 / (id === 'lune' ? 5 : id === 'bras' ? 8 : 16)})`} d={id === 'lune' ? 'M1.5 -3.5Q6 -5 6.5 -1' : id === 'bras' ? 'M0 -2V-9.5' : 'M0 -2.6Q2.4 -5.5 1 -9.4'} fill="none" stroke="currentColor" strokeWidth={id === 'turbine' ? 1 : 2} />)}</svg>

export function Piste({ lang, config, choisir }: { lang: Lang; config: Config; choisir: (c: Partial<Config>) => void }) {
  const t = textes[lang], sec = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), fil = useRef<SVGPathElement>(null), pied = useRef<HTMLDivElement>(null), nombre = useRef<HTMLSpanElement>(null), km = useRef<HTMLSpanElement>(null), horloge = useRef<HTMLOutputElement>(null), champH = useRef<HTMLInputElement>(null)
  const [vue, setVue] = useState<NomVue>('piste'), [regle, setRegle] = useState(false), [nuit, setNuit] = useState(false), webgl = usePrefs(p => p.webgl)
  const prise = useRef<{ laque: boolean; x: number; de: number; id: number } | null>(null), lance = useRef(false), police = useRef(false), entree = useRef<HTMLDivElement>(null), panneau = useRef<HTMLDivElement>(null), venir = useRef(false)
  const partir = () => { if (!lance.current) { lance.current = true; if (!piste.cible) piste.cible = .43 } }

  useEffect(() => { const id = setTimeout(partir, 6000); return () => clearTimeout(id) }, [])
  // tant qu'elle n'est pas là, le nom s'écrit dans la police de secours, étroite et haute comme il faut
  // on suit son état, sans la demander une seule fois : si le premier envoi rate, le nom déborderait pour toujours
  useEffect(() => {
    const nom = anybody.style.fontFamily.split(',')[0].replace(/['"]/g, ''), lire = () => { police.current = [...document.fonts].some(f => f.status === 'loaded' && f.family.replace(/['"]/g, '') === nom) }
    lire(); document.fonts.addEventListener('loadingdone', lire); return () => document.fonts.removeEventListener('loadingdone', lire)
  }, [])
  // le bouton « Choisir sa voiture » s'efface en route : le clavier reprend sur le premier onglet
  useEffect(() => { if (regle && venir.current) { venir.current = false; panneau.current!.querySelector('button')!.focus({ preventScroll: true }) } }, [regle])
  // les flèches conduisent tant que rien d'autre n'a le focus
  useEffect(() => {
    const f = (e: globalThis.KeyboardEvent) => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !document.activeElement?.closest('input, button, a, select, textarea, dialog') && progression(sec.current!, 'collant') < 1) touche(e) }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [])

  const cache = useRef(-1)
  useImage(sec, () => {
    const el = scene.current!, W = el.clientWidth, H = el.clientHeight; if (!webgl || !('eau' in el.dataset)) piste.horizon = W < H ? webgl ? .31 : .36 : .45
    const p = progression(sec.current!, 'collant'), boite = pied.current?.firstElementChild as HTMLElement | undefined
    const bas = (p > .34 && panneau.current!.offsetTop > H / 2 ? panneau : entree).current!.offsetTop - (boite ?? el).offsetHeight // le compteur reste au-dessus du texte ; sur un écran bas, le panneau est en haut
    const hz = Math.round(piste.horizon * H), st = el.style, foc = piste.focale
    if (p > .34 !== regle) setRegle(p > .34)
    if (cache.current !== piste.h) {
      cache.current = piste.h; const a = ambiance(piste.h)
      for (const k of ['zen', 'mi', 'hor', 'sel', 'mont', 'astre', 'lettres'] as const) st.setProperty('--' + k, a[k])
      if (sombre(a) !== nuit) setNuit(sombre(a))
      if (horloge.current) horloge.current.value = heureTexte(piste.h, lang)
      if (champH.current) { champH.current.value = String(piste.hCible); champH.current.setAttribute('aria-valuetext', heureTexte(piste.hCible, lang)) }
    }
    // le nom tient toujours la largeur : ce que la police gagne en largeur, elle le perd en hauteur
    const wdth = 50 + 100 * lisser(0, 1, piste.v), marge = W < 700 ? 16 : W * .036, plein = (W - marge * 2) / largeurNom(wdth), corps = police.current ? plein : (W - marge * 2) / 5.2, haut = Math.min(plein * (W < 700 ? melanger(1.75, 1.1, piste.v) : 1), (hz - 104) / CAPITALE)
    st.setProperty('--hz', hz + 'px'); st.setProperty('--wdth', wdth.toFixed(1)); st.setProperty('--corps', corps.toFixed(1) + 'px'); st.setProperty('--tasse', (haut / corps).toFixed(3))
    st.setProperty('--nx', (piste.az * foc * -.3).toFixed(1) + 'px')
    const lacet = -(piste.cap + piste.az) * foc
    st.setProperty('--loin', (lacet - piste.s * .5).toFixed(1) + 'px'); st.setProperty('--pres', (lacet - piste.s * 1.7).toFixed(1) + 'px')
    const ang = capAstre(piste.h) - piste.cap; st.setProperty('--ax', (Math.abs(ang) < 1.2 ? W / 2 + Math.tan(ang) * foc : -999).toFixed(0) + 'px'); st.setProperty('--ay', (Math.tan(ambiance(piste.h).haut * Math.PI / 180) * foc).toFixed(0) + 'px')
    if (nombre.current) nombre.current.textContent = String(allure())
    if (km.current) km.current.textContent = Math.round(autonomie(allure()).km).toLocaleString(lang)
    if (fil.current && pied.current) {
      const f = piste.front, q = { x: piste.pied.x, y: Math.min(piste.pied.y, bas) }; fil.current.setAttribute('d', `M${f.x.toFixed(1)} ${f.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`)
      const demi = boite!.offsetWidth / 2
      pied.current.style.transform = `translate(${borner(q.x, demi, W - demi).toFixed(1)}px, ${q.y.toFixed(1)}px)`
    }
  })

  /** place du doigt le long de la carrosserie, 0 au nez, 1 à la queue ; la profondeur corrige la perspective */
  const surCaisse = (e: PointerEvent) => {
    const r = scene.current!.getBoundingClientRect(), { nez: a, queue: b } = piste, x = e.clientX - r.left - a.x, y = e.clientY - r.top - a.y, dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, u = (x * dx + y * dy) / l2
    return { t: (u / b.w) / ((1 - u) / a.w + u / b.w), loin: Math.abs(x * dy - y * dx) / Math.sqrt(l2), u }
  }
  const prendre = (e: PointerEvent, laque: boolean) => { const { t } = surCaisse(e); prise.current = { laque, x: e.clientX, de: laque ? piste.cible - t : piste.azCible, id: e.pointerId }; lance.current = true; scene.current!.setPointerCapture(e.pointerId); scene.current!.dataset.prise = laque ? 'laque' : 'tour' }
  const pres = (e: PointerEvent) => { const { loin, u } = surCaisse(e); return webgl && vue === 'piste' && e.pointerType === 'mouse' && loin < 90 && u > -.08 && u < 1.08 }
  const saisir = (e: PointerEvent) => {
    if (!webgl || e.button || (e.target as Element).closest('button, input, label, a')) return
    prendre(e, !!(e.target as Element).closest('[data-poignee]') || pres(e))
  }
  const tirer = (e: PointerEvent) => {
    if (!webgl) return
    const k = prise.current; if (!k) { const c = pres(e) ? t.piste.tirer : t.piste.curseur; if (scene.current!.dataset.curseur !== c) scene.current!.dataset.curseur = c }
    if (!k || k.id !== e.pointerId) return
    if (k.laque) piste.cible = borner(k.de + surCaisse(e).t)
    else piste.azCible = borner(k.de - (e.clientX - k.x) / innerWidth * 3.4, -2.9, 2.9)
  }
  const lacher = () => { prise.current = null; delete scene.current!.dataset.prise }
  const voir = (v: NomVue) => { setVue(v); piste.azCible = 0 }

  const ciel = (miroir?: boolean) => (
    <div className={`${s.ciel} ${miroir ? s.miroir : ''}`} aria-hidden={miroir || undefined}>
      <i className={s.astre} />
      <i className={s.montsLoin} />
      {miroir ? <span className={s.nom}>VELOCITY</span> : <h1 className={s.nom} style={{ viewTransitionName: 'projet' }}>VELOCITY</h1>}
      <i className={s.montsPres} />
    </div>
  )
  const choix = <T extends { id: string; nom: Record<Lang, string> }>(nom: string, L: T[], actif: string, faire: (x: T) => void, dessin: (x: T) => ReactNode) => (
    <fieldset className={s.choix}><legend className="vh">{nom}</legend>
      {L.map(x => <label key={x.id}><input type="radio" name={nom} checked={actif === x.id} onChange={() => faire(x)} />{dessin(x)}<span>{x.nom[lang]}</span></label>)}
    </fieldset>
  )

  return (
    <section ref={sec} className={s.piste} data-theme={nuit ? 'nuit' : 'chaux'} aria-label={t.piste.label}>
      <div ref={scene} className={s.scene} data-regle={regle || undefined} data-vue={regle ? vue : 'piste'} onPointerDown={saisir} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher} data-curseur={webgl ? t.piste.curseur : undefined}>
        {ciel()}{ciel(true)}
        <Toile config={config} vue={regle ? vue : 'piste'} etiquette={t.piste.description} quandPrete={() => { scene.current!.dataset.eau = ''; partir() }} repli={webgl ? null : <div className={s.repli}><Profil eager /></div>} />
        <noscript><div className={s.repli}><Profil eager /></div></noscript>
        {webgl && <>
          <svg className={s.fil} aria-hidden="true"><path ref={fil} /></svg>
          <div ref={pied} className={s.pied} aria-hidden="true"><div className={s.compteur} data-poignee data-curseur={t.piste.tirer}><span ref={nombre}>0</span><small>km/h</small></div></div>
        </>}
        <div ref={entree} className={s.entree} data-curseur="" inert={regle}>
          <div><p className={s.mention}>{ui.marqueConcept[lang]}</p><p>{t.piste.quoi}</p></div>
          <p className={s.geste}>{webgl ? t.piste.geste : t.piste.gesteSans3D}</p>
          <button type="button" className={s.bouton} onClick={() => { venir.current = true; defilerVers('#reglages') }}>{t.piste.configurer}</button>
        </div>
        <div ref={panneau} className={s.panneau} data-curseur="" inert={!regle}>
          <div className={s.onglets} role="group" aria-label={t.piste.onglets}>{VUES.map(v => <button key={v} type="button" aria-pressed={vue === v} onClick={() => voir(v)}>{t.vues[v]}</button>)}</div>
          <div className={s.options}>
            {vue === 'piste' && <p className={s.conduite}>{t.piste.conduite[0]} <strong><span ref={km}>0</span> km</strong> {t.piste.conduite[1]}</p>}
            {vue === 'laque' && choix(t.vues.laque, laques, config.laque.id, laque => choisir({ laque }), x => <i className={s.pastille} style={{ '--a': x.a, '--b': x.b } as CSSProperties} />)}
            {vue === 'jantes' && choix(t.vues.jantes, jantes, config.jantes, x => choisir({ jantes: x.id }), x => <Rayons id={x.id} />)}
            {vue === 'verre' && choix(t.vues.verre, verres, config.verre.id, verre => choisir({ verre }), x => <i className={s.bulle} style={{ background: `color-mix(in srgb, ${x.teinte} ${Math.round(melanger(20, 100, x.opacite))}%, transparent)` }} />)}
            {vue === 'feux' && choix(t.vues.feux, feux, config.feux.id, f => choisir({ feux: f }), x => <i className={s.lame} style={{ background: x.teinte }} />)}
            {!webgl && (vue === 'jantes' || vue === 'verre' || vue === 'feux') && <p>{t.piste.sans3D}</p>}
            {vue === 'heure' && <div className={s.heure}>
              <label><output ref={horloge} aria-live="off">{heureTexte(piste.hCible, lang)}</output><input ref={champH} type="range" min={5.25} max={23} step={.25} defaultValue={piste.hCible} aria-label={t.vues.heure} onChange={e => { piste.hCible = piste.h = +e.target.value }} /></label>
              <div>{moments.map(m => <button key={m.h} type="button" onClick={() => { piste.hCible = m.h }}>{m.nom[lang]}</button>)}</div>
            </div>}
          </div>
        </div>
        <div className={s.regle} data-curseur=""><Reglette nom={t.vitesse} /></div>
      </div>
      <span id="reglages" className={s.ancre} />
    </section>
  )
}
