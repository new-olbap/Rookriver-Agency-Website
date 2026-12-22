'use client'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { plein } from '@/lib/gl'
import { borner, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Fige } from './Fige'
import { nuanceur } from './nuanceur'
import { heureSous, lumieres, ORDRE, projeter, SOLEILS, type Nom } from './optique'
import { bougieOn, DEBUT, dire, FIN, lampeOn, maintenant, useTemps } from './temps'
import { carte, table as T, voix } from './textes'
import s from './Table.module.css'

const DOSSIER = '/img/projets/maison-aube/'
const charger = async (nom: string) => { const i = new Image(); i.src = DOSSIER + nom; await i.decode(); return i }
type Etat = { h: number; kl: number; kb: number; x: number; y: number; sale: boolean; tour: boolean; vif: number; dessine: ((t: number) => void) | null }

export function Table({ lang }: { lang: Lang }) {
  const { reduit, webgl, pret } = usePrefs(), temps = useTemps(), { h, direct, aller } = temps
  const [cadre, setCadre] = useState<Nom | null>(null), [vue, setVue] = useState(false), [prise, setPrise] = useState(false)
  const scene = useRef<HTMLDivElement>(null), plan = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), heure = useRef<HTMLSpanElement>(null)
  const e = useRef<Etat>({ h: 6.4, kl: 0, kb: 0, x: 0, y: 0, sale: true, tour: false, vif: 3.4, dessine: null }).current

  useEffect(() => { // le visiteur arrive à son heure : la journée défile depuis l'aube jusqu'à lui
    aller(maintenant(), true)
    const m = matchMedia('(max-aspect-ratio: 1/1)'), f = () => setCadre(m.matches ? 'h' : 'l')
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [aller])

  useEffect(() => {
    if (!cadre || !pret || !webgl) return
    let vivant = true
    const g = plein(toile.current!, nuanceur, { alpha: false }); if (!g) return
    const soleils: (HTMLImageElement | undefined)[] = [], poses = [-1, -1], [fx, fy] = projeter(cadre, 0, .08, .39)
    const vide = document.createElement('canvas'); vide.width = vide.height = 1; vide.getContext('2d')!.fillRect(0, 0, 1, 1)
    const S = [g.texture(vide), g.texture(vide)]
    Promise.all(['est', 'ouest', 'lampe', 'bougie', 'plan'].map(n => charger(`${cadre}-${n}.avif`))).then(async I => {
      if (!vivant) return
      const [est, ouest, lampe, bougie, relief] = I.map(i => g.texture(i))
      const tirer = (k: number) => charger(`${cadre}-s${String(SOLEILS[k]).padStart(4, '0')}.avif`).then(i => { soleils[k] = i; e.sale = true })
      await Promise.all(ORDRE.slice(0, 6).map(tirer)); if (!vivant) return
      e.dessine = t => {
        const l = lumieres(e.h), q = borner((e.h * 60 - 380) / 20, 0, 40)
        let a = Math.floor(q), b = Math.min(40, a + 1); while (a > 0 && !soleils[a]) a--; while (b < 40 && !soleils[b]) b++
        ;[a, b].forEach((k, i) => { if (poses[i] !== k && soleils[k]) { g.texture(soleils[k], S[i]); poses[i] = k } })
        g.tailler(Math.min(devicePixelRatio, usePrefs.getState().palier === 'cinema' ? 2 : 1.25))
        g.dessiner({ est, ouest, lampe, bougie, plan: relief, sa: S[0], sb: S[1], part: b > a ? (q - a) / (b - a) : 0, kl: e.kl, kb: e.kb, pose: l.pose, t, nuit: borner(Math.abs(e.h - 13) - 6.6, 0, 1), par: [e.x, e.y], flamme: [fx, 1 - fy], cs: l.soleil, ce: l.est, co: l.ouest, haut: l.haut, bas: l.bas })
      }
      e.sale = true; setVue(true)
      const reste = ORDRE.slice(6); await Promise.all([0, 1, 2].map(async () => { while (vivant && reste.length) await tirer(reste.shift()!).catch(() => {}) }))
    }).catch(() => {}) // une image manque : la photo fixe reste en place
    return () => { vivant = false; e.dessine = null; setVue(false); g.detruire() }
  }, [cadre, pret, webgl, e])

  useImage(scene, (t, dt) => {
    const but = useTemps.getState(), d = e.tour && Math.abs(but.h - e.h) > 12 ? but.h - e.h - Math.sign(but.h - e.h) * 24 : but.h - e.h
    const pas = reduit || Math.abs(d) < .002 ? d : borner(d * Math.min(1, 5 * dt), -e.vif * dt, e.vif * dt)
    e.h += pas; if (e.h < DEBUT) e.h += 24; if (e.h >= FIN) e.h -= 24
    if (Math.abs(d) < .1) e.vif = 9
    const l = +lampeOn({ ...but, h: e.h }), b = +bougieOn({ ...but, h: e.h }), x = reduit || !pointeur.actif ? 0 : pointeur.nx * -.016, y = reduit || !pointeur.actif ? 0 : pointeur.ny * -.009
    const bouge = Math.abs(pas) + Math.abs(l - e.kl) + Math.abs(b - e.kb) + Math.abs(x - e.x) * 20 + Math.abs(y - e.y) * 20 > .001
    e.kl = reduit ? l : suivre(e.kl, l, 7, dt); e.kb = reduit ? b : suivre(e.kb, b, 5, dt); e.x = suivre(e.x, x, 3, dt); e.y = suivre(e.y, y, 3, dt)
    const mot = dire(Math.round(e.h * 12) / 12, lang); if (heure.current!.textContent !== mot) heure.current!.textContent = mot
    if (e.dessine && (bouge || e.sale || e.kb > .01 && !reduit)) { e.sale = false; e.dessine(t % 1000) }
  })

  const viser = (x: number, y: number) => { const r = plan.current!.getBoundingClientRect(), n = heureSous(cadre!, (x - r.left) / r.width, (y - r.top) / r.height); if (n) { e.tour = true; e.vif = 9; aller(Math.round(n * 12) / 12) } }
  const saisir = (ev: PointerEvent<HTMLDivElement>) => { if (ev.button) return; ev.currentTarget.setPointerCapture(ev.pointerId); setPrise(true); viser(ev.clientX, ev.clientY) }
  const regler = (v: number) => { e.tour = false; e.vif = 9; aller(v) }
  const lampe = lampeOn(temps), bougie = bougieOn(temps), jourDebut = (v: number) => `${(v - DEBUT) / 24 * 100}%`

  return (
    <section className={s.table} data-theme="maison-vitre" aria-labelledby="aube-nom">
      <div ref={scene} className={s.scene}>
        <div ref={plan} className={s.plan}>
          <Fige h={h} cadre="auto" lang={lang} priorite />
          <canvas ref={toile} className={s.toile} data-vue={vue || undefined} aria-hidden="true" />
          <h1 id="aube-nom" className={s.nom} data-pale={!lampe && (h < 5.7 || h > 20.5) || undefined} style={{ viewTransitionName: 'projet' }}>Maison Aube</h1>
          <div className={s.cadran} data-curseur={T.tourner[lang]} aria-hidden="true" onPointerDown={saisir} onPointerMove={ev => { if (prise) viser(ev.clientX, ev.clientY) }} onPointerUp={() => setPrise(false)} onPointerCancel={() => setPrise(false)} />
          <button className={s.surLampe} aria-hidden="true" tabIndex={-1} onClick={() => { useTemps.setState({ lampe: !lampe }); jouer('cuivre') }} />
          <button className={s.surBougie} aria-hidden="true" tabIndex={-1} onClick={() => { useTemps.setState({ bougie: !bougie }); jouer('goutte') }} />
        </div>
        <p className={s.genre}>{T.genre[lang]}</p>
        <p className={s.heure} aria-hidden="true"><span ref={heure}>{dire(h, lang)}</span></p>
        <p key={voix(h).fr} className={s.voix}>{voix(h)[lang]}</p>
      </div>
      <div className={s.ourlet} data-theme="maison">
        <p className={s.note}>{direct ? T.chezVous[lang] : <button onClick={ev => { e.tour = false; aller(maintenant(), true); ev.currentTarget.closest('section')!.querySelector('input')!.focus({ preventScroll: true }) /* ce bouton va disparaître */ }}>{T.revenir[lang]}</button>}</p>
        <div className={s.piste}>
          <input type="range" min={DEBUT} max={FIN - 1 / 6} step={1 / 6} value={h} aria-label={T.heure[lang]} aria-valuetext={`${dire(h, lang)}. ${voix(h)[lang]}`} onChange={ev => regler(+ev.target.value)} style={{ '--v': (h - DEBUT) / (FIN - 1 / 6 - DEBUT) } as CSSProperties} />
          {Object.values(carte).map(c => <button key={c.de} className={s.repas} style={{ left: jourDebut(c.de), width: `${(c.a - c.de) / 24 * 100}%` }} onClick={() => regler(c.h)} aria-label={`${c.nom[lang]}, ${dire(c.h, lang)}`}><span>{c.nom[lang]}</span></button>)}
        </div>
        <div className={s.gestes}>
          <button aria-pressed={lampe} onClick={() => { useTemps.setState({ lampe: !lampe }); jouer('cuivre') }}>{T.lampe[lang]}</button>
          <button aria-pressed={bougie} onClick={() => { useTemps.setState({ bougie: !bougie }); jouer('goutte') }}>{T.bougie[lang]}</button>
          <a href="#table-pour">{T.reserver[lang][0]}<span>&nbsp;{T.reserver[lang][1]}</span></a>
        </div>
      </div>
    </section>
  )
}
