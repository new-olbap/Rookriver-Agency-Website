'use client'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, useImage } from '@/lib/mouvement'
import { autonomie } from './autonomie'
import { piste, VMAX } from './monde'
import { heureTexte, jantes, type Config } from './options'
import { Profil } from './Profil'
import { allure, Reglette, touche } from './Reglette'
import { textes } from './textes'
import s from './velocity.module.css'

/** La route vue du siège : dix traits de chaque côté, en vraie perspective. */
const TRAITS = Array.from({ length: 10 }, (_, i) => i)
export function Bord({ lang }: { lang: Lang }) {
  const t = textes[lang].bord, ref = useRef<HTMLDivElement>(null), g = useRef<SVGGElement>(null), nb = useRef<HTMLSpanElement>(null), km = useRef<HTMLSpanElement>(null), min = useRef<HTMLSpanElement>(null), h = useRef<HTMLSpanElement>(null)
  useImage(ref, () => {
    const v = allure(), a = autonomie(v), long = .28 + piste.v * .7
    nb.current!.textContent = String(v); km.current!.textContent = Math.round(a.km).toLocaleString(lang); h.current!.textContent = heureTexte(piste.h, lang)
    const m = Math.round(a.heures * 60); min.current!.textContent = v < 5 ? '' : m > 90 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}${lang === 'en' ? ' min' : ''}` : `${m} min`
    // un trait à la distance z tombe à y = 1/z
    const e = (z: number) => 1 / Math.max(z, .55); [...g.current!.children].forEach((el, i) => {
      const k = i % 10, c = i < 10 ? -1 : 1, z = (k + 1 - piste.s * .12 % 1) * .8, y1 = e(z), y2 = e(z + .8 * long), w = 7
      el.setAttribute('d', `M${500 + c * y1 * 250 - w * y1} ${40 + y1 * 150}L${500 + c * y1 * 250 + w * y1} ${40 + y1 * 150}L${500 + c * y2 * 250 + w * y2} ${40 + y2 * 150}L${500 + c * y2 * 250 - w * y2} ${40 + y2 * 150}Z`)
    })
  })
  return (
    <section className={s.bord} data-theme="chaux" aria-labelledby="v-bord">
      <div className={s.propos}><h2 id="v-bord">{t.titre}</h2><p>{t.texte}</p></div>
      <div ref={ref} className={s.ecran} role="img" aria-label={t.label}>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid slice"><g ref={g}>{[...TRAITS, ...TRAITS].map((_, i) => <path key={i} />)}</g></svg>
        <p className={s.heureBord}><span ref={h} /></p>
        <p className={s.allure}><span ref={nb}>0</span><small>km/h</small></p>
        <p className={s.reste}><strong><span ref={km} /> km</strong><span>{t.reste}</span><strong><span ref={min} /></strong><span>{t.vide}</span></p>
      </div>
      <Reglette nom={textes[lang].vitesse} />
    </section>
  )
}

const X = (v: number) => 60 + v / VMAX * 620, Y = (km: number) => 250 - km / 2000 * 220
const COURBE = Array.from({ length: 46 }, (_, i) => 50 + i * 10).map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(autonomie(v).km).toFixed(1)}`).join('')
export function Fiche({ lang, config }: { lang: Lang; config: Config }) {
  const t = textes[lang].fiche, ref = useRef<HTMLElement>(null), pt = useRef<SVGGElement>(null), vit = useRef<HTMLSpanElement>(null), heu = useRef<HTMLSpanElement>(null), dit = useRef<SVGTextElement>(null), [etat, setEtat] = useState<'' | 'copie' | 'echec'>('')
  useImage(ref, () => {
    const v = allure(), a = Math.max(50, v), km = autonomie(a).km; vit.current!.textContent = `${v} km/h`; heu.current!.textContent = heureTexte(piste.h, lang)
    pt.current!.setAttribute('transform', `translate(${X(a).toFixed(1)} ${Y(km).toFixed(1)})`); dit.current!.textContent = `${Math.round(km).toLocaleString(lang)} km ${t.a} ${a} km/h`; dit.current!.setAttribute('text-anchor', a > 330 ? 'end' : 'start'); dit.current!.setAttribute('x', a > 330 ? '-4' : '18')
  })
  const L: [string, string][] = [[t.lignes.laque, config.laque.nom[lang]], [t.lignes.jantes, jantes.find(j => j.id === config.jantes)!.nom[lang]], [t.lignes.verre, config.verre.nom[lang]], [t.lignes.feux, config.feux.nom[lang]]]
  useEffect(() => setEtat(''), [config]) // la fiche a changé : celle qu'on a copiée n'est plus la bonne
  const copier = async () => { setEtat(''); try { await navigator.clipboard.writeText(['VELOCITY', ...L, [t.lignes.heure, heureTexte(piste.h, lang)], [t.lignes.vitesse, `${allure()} km/h`], [t.note]].map(x => typeof x === 'string' ? x : x.join(lang === 'fr' && x.length > 1 ? ' : ' : ': ')).join('\n')); setEtat('copie') } catch { setEtat('echec') } }
  return (
    <section ref={ref} className={s.fiche} data-theme="cuivre" aria-labelledby="v-fiche">
      <div className={s.volet}>
        <h2 id="v-fiche">{t.titre}</h2><p>{t.intro}</p>
        <dl>{L.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}<div><dt>{t.lignes.heure}</dt><dd><span ref={heu} /></dd></div><div><dt>{t.lignes.vitesse}</dt><dd><span ref={vit} /></dd></div></dl>
        <button type="button" className={s.bouton} onClick={copier}>{t.copier}</button><p role="status">{etat && t[etat]}</p>
      </div>
      <figure className={s.courbe}>
        <figcaption>{t.courbe}</figcaption>
        <svg viewBox="0 0 700 300" role="img" aria-label={t.courbe}>
          {[500, 1000, 1500].map(k => <g key={k}><path className={s.repere} d={`M60 ${Y(k)}H680`} /><text x="52" y={Y(k) + 5} textAnchor="end">{k.toLocaleString(lang)}</text></g>)}
          {[100, 200, 300, 400, 500].map(v => <text key={v} x={X(v)} y="280" textAnchor="middle">{v}</text>)}
          <path className={s.trace} d={COURBE} /><g ref={pt}><circle r="9" /><text ref={dit} className={s.dit} y="-16" /></g>
        </svg>
        <p>{t.note}</p>
      </figure>
    </section>
  )
}

export function Poche({ lang, config }: { lang: Lang; config: Config }) {
  const t = textes[lang].poche, tel = useRef<HTMLDivElement>(null), nb = useRef<HTMLSpanElement>(null), prise = useRef<{ y: number; v: number } | null>(null)
  useImage(tel, () => { const v = Math.round(piste.cible * VMAX); nb.current!.textContent = String(allure()); tel.current!.setAttribute('aria-valuenow', String(v)); tel.current!.setAttribute('aria-valuetext', `${v} km/h`) })
  const tirer = (e: PointerEvent) => { if (prise.current) piste.cible = borner(prise.current.v + (prise.current.y - e.clientY) / tel.current!.clientHeight * 2.1) }
  return (
    <section className={s.poche} data-theme="chaux" aria-labelledby="v-poche">
      <div className={s.propos}>
        <h2 id="v-poche"><span className={s.grand}>{t.titre}</span><span className={s.petit}>{t.titreMobile}</span></h2>
        <p><span className={s.grand}>{t.texte}</span><span className={s.petit}>{t.texteMobile}</span></p>
        <p className={s.essai}><span className={s.grand}>{t.essai}</span><span className={s.petit}>{t.essaiMobile}</span></p>
      </div>
      <div ref={tel} className={`${s.tel} ${s.grand} par`} data-lenis-prevent data-curseur={textes[lang].piste.tirer} role="slider" tabIndex={0} aria-label={t.label} aria-orientation="vertical" aria-valuemin={0} aria-valuemax={VMAX} aria-valuenow={0} onKeyDown={touche}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); prise.current = { y: e.clientY, v: piste.cible } }} onPointerMove={tirer} onPointerUp={() => { prise.current = null }} onPointerCancel={() => { prise.current = null }}>
        <p className={s.nomTel} aria-hidden="true">VELOCITY</p>
        <Profil debout />
        <p className={s.allureTel} aria-hidden="true"><span ref={nb}>0</span><small>km/h</small></p>
        <p className={s.pied2} aria-hidden="true"><i style={{ background: config.laque.b }} />{config.laque.nom[lang]}</p>
      </div>
      <div className={`${s.large} ${s.petit}`} aria-hidden="true"><p className={s.nomTel}>VELOCITY</p><Profil /><Reglette nom={textes[lang].vitesse} /></div>
    </section>
  )
}

export function Capot({ lang }: { lang: Lang }) {
  const t = textes[lang].capot
  return (
    <section className={s.capot} data-theme="nuit" aria-labelledby="v-capot">
      <div className={s.propos}><h2 id="v-capot">{t.titre}</h2><p>{t.intro}</p></div>
      <dl>{t.lignes.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </section>
  )
}
