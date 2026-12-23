'use client'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type UIEvent } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { constructeur as T, couleurs, metiers, styles, type Metier, type Style } from '@/content/sites'
import { directions, mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille, suivre, useImage } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { usePrefs } from '@/lib/prefs'
import { chiffrer, choixVide, duree, fourchette, versAdresse } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { useEssai } from './essai'
import { adresse, LONG_MAX } from './outils'
import { Site } from './Site'
import s from './Atelier.module.css'

const noms = Object.keys(styles) as Style[]
const POLICE: Record<Style, string> = { minimaliste: "500 1.45rem/1 'S Instrument'", corporate: "800 1.4rem/1 'S Schibsted'", editorial: "400 2.05rem/1 'S League'", organique: "700 1.6rem/1 'S Sansita'", creatif: "400 1.22rem/1 'S Climate'", luxe: "400 1.95rem/1 'S Imbue'", futuriste: "600 1.85rem/1 'S Handjet'", immersif: "400 1.15rem/1 'S Unbounded'" }
const LARGEURS = { ordinateur: 1120, telephone: 390 }

/** Choix exclusif : de vrais boutons radio, donc les flèches du clavier marchent sans une ligne de code. */
function Choix<V extends string | number>({ nom, legende, valeurs, choisi, quand, rendu, className = '' }: { nom: string; legende: string; valeurs: readonly V[]; choisi: V | null; quand: (v: V) => void; rendu: (v: V) => ReactNode; className?: string }) {
  return <fieldset className={`${s.choix} ${className}`}><legend>{legende}</legend><div>{valeurs.map(v => <label key={v}><input type="radio" name={nom} checked={choisi === v} onChange={() => quand(v)} />{rendu(v)}</label>)}</div></fieldset>
}

export default function Atelier({ lang }: { lang: Lang }) {
  const E = useEssai(), { nom, metier, a, b, cote, couleur, lettres, espace, anim, regler } = E
  const { reduit } = usePrefs(), boite = useRef<HTMLDivElement>(null), cadre = useRef<HTMLDivElement>(null), bande = useRef<HTMLDivElement>(null)
  const [taille, setTaille] = useState({ w: 0, h: 0 }), etroit = taille.w < 600, auto = etroit ? 'telephone' : 'ordinateur'
  const [vu, setVu] = useState({ a, b, metier, ecran: E.format, cle: 0 }), format = vu.ecran ?? auto, voulu = useRef({ a, b, metier, ecran: E.format }), eau = useRef({ n: -.2, but: -.2, onde: null as Onde | null }), vague = useRef<SVGPathElement>(null)
  const actif = cote === 'b' && b ? b : a, animation = reduit ? 0 : anim

  useLayoutEffect(() => {
    const e = boite.current!; setTaille({ w: e.clientWidth, h: e.clientHeight }) // avant la première image : sinon le cadre y déborde du téléphone
    const ro = observerTaille(([x]) => setTaille({ w: x.contentRect.width, h: x.contentRect.height })); ro.observe(e)
    return () => ro.disconnect()
  }, [])

  // l'eau monte et efface ; en haut, le site change ; elle redescend et les blocs tombent en place. Un nouveau choix la fait repartir d'où elle est.
  useEffect(() => {
    const v = voulu.current
    if (v.a === a && v.b === b && v.metier === metier && v.ecran === E.format) return
    voulu.current = { a, b, metier, ecran: E.format }
    if (reduit) return setVu(x => ({ ...voulu.current, cle: x.cle + 1 }))
    const k = eau.current; k.onde ??= new Onde(60, .24, .975, .006); k.but = 1.15; k.onde.toucher(Math.random(), 9, .2); jouer('vague')
  }, [a, b, metier, E.format, reduit])
  useImage(boite, (t, dt) => {
    const k = eau.current; if (k.but < 0 && k.n < -.14) return false
    k.n = suivre(k.n, k.but, k.but > 0 ? 7 : 4.6, dt)
    if (k.but > 0 && k.n > 1.08) { k.but = -.2; const v = voulu.current; setVu(x => ({ ...v, cle: x.cle + 1 })); k.onde!.toucher(.5, -8, .2) }
    k.onde!.pas()
    let d = 'M0 100'
    for (let i = 0; i < k.onde!.n; i++) { const x = i / (k.onde!.n - 1); d += `L${(x * 100).toFixed(1)} ${(100 - k.n * 100 - k.onde!.h[i] * .5 - Math.sin(x * 8 + t * 4) * 1.6).toFixed(2)}` }
    vague.current!.setAttribute('d', k.n < -.13 && k.but < 0 ? '' : d + 'L100 100Z')
  })

  const choisir = (x: Style) => { regler(b ? { [cote]: x } : { a: x }) }
  // au téléphone, le style choisi reste visible dans la bande
  useEffect(() => { const el = bande.current?.querySelector<HTMLElement>('input:checked')?.parentElement, p = el?.parentElement; if (p && p.scrollWidth > p.clientWidth) p.scrollTo({ left: el!.offsetLeft - p.clientWidth / 2 + el!.offsetWidth / 2, behavior: reduit ? 'auto' : 'smooth' }) }, [actif, reduit, etroit])

  const W = LARGEURS[format], H = Math.max(0, taille.h - 38), z = taille.w ? (format === 'telephone' && !etroit ? H / 780 : taille.w / W) : 1, w = W * z, h = format === 'ordinateur' ? (etroit ? w * .72 : Math.min(H, w * .72)) : H
  const couture = (x: number) => { const c = borner(x, .04, .96); cadre.current!.style.setProperty('--c', `${(c * 100).toFixed(2)}%`); cadre.current!.querySelector('[data-couture]')?.setAttribute('aria-valuenow', String(Math.round(c * 100))); return c }
  const position = useRef(.5)
  const tirer = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget, r = cadre.current!.getBoundingClientRect(); el.setPointerCapture(e.pointerId)
    const f = (m: globalThis.PointerEvent) => { position.current = couture((m.clientX - r.left) / r.width) }, fin = () => { el.removeEventListener('pointermove', f); el.removeEventListener('pointerup', fin); el.removeEventListener('pointercancel', fin) }
    el.addEventListener('pointermove', f); el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin)
  }
  const touche = (e: KeyboardEvent) => { const d = { ArrowLeft: -.04, ArrowDown: -.04, ArrowRight: .04, ArrowUp: .04, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); position.current = couture(position.current + d) } }
  // les deux sites avancent ensemble, en proportion de leur longueur
  const suivreDefilement = (e: UIEvent) => { const x = e.target as HTMLElement; for (const y of cadre.current!.querySelectorAll<HTMLElement>('[data-lenis-prevent]')) if (y !== x) { const but = x.scrollTop / Math.max(1, x.scrollHeight - x.clientHeight) * (y.scrollHeight - y.clientHeight); if (Math.abs(y.scrollTop - but) > 2) y.scrollTop = but } }

  const choix = { ...choixVide, projets: ['site' as const], pages: 3, direction: actif }, devis = chiffrer(choix), nomDir = directions[actif].nom[lang]
  const commun = { metier: vu.metier, nom, lang, couleur, lettres, espace, anim: animation, cle: vu.cle }
  return (
    <div className={s.atelier}>
      <p className={s.phrase}>
        {T.phrase[lang][0]}{' '}
        <input aria-label={T.nom[lang]} aria-describedby="essai-nom" value={nom} maxLength={LONG_MAX} placeholder={metiers[metier].exemple[lang]} autoComplete="organization" spellCheck={false} onChange={e => regler({ nom: e.target.value })} style={{ '--l': Math.max(4, (nom || metiers[metier].exemple[lang]).length) } as CSSProperties} />{' '}
        {T.phrase[lang][1]}{' '}
        <select aria-label={T.metier[lang]} value={metier} onChange={e => regler({ metier: e.target.value as Metier })}>{(Object.keys(metiers) as Metier[]).map(m => <option key={m} value={m}>{metiers[m].nom[lang]}</option>)}</select>.
      </p>
      <p id="essai-nom" className={s.note} aria-live="polite">{!nom.trim() ? T.vide[lang] : nom.length >= LONG_MAX ? T.long[lang] : T.garde[lang]}</p>

      <div className={s.liste} ref={bande}>
        {b && <div className={s.cotes}>{(['a', 'b'] as const).map(c => <button key={c} type="button" aria-pressed={cote === c} onClick={() => regler({ cote: c })}><span>{c === 'a' ? T.gauche[lang] : T.droite[lang]}</span>{directions[c === 'a' ? a : b].nom[lang]}</button>)}</div>}
        <Choix nom="style" legende={b ? T.aide[lang] : T.choisir[lang]} className={s.styles} valeurs={noms} choisi={actif} quand={choisir} rendu={x => <span style={{ font: POLICE[x] }}>{directions[x].nom[lang]}</span>} />
        <p className={s.effet}>{styles[actif].effet[lang]}</p>
        <button type="button" className={s.comparer} aria-pressed={!!b} onClick={() => { position.current = .5; cadre.current!.style.setProperty('--c', '50%'); regler(b ? { b: null, cote: 'a' } : { b: a === 'luxe' ? 'creatif' : 'luxe', cote: 'b' }) }}>{b ? T.finir[lang] : T.comparer[lang]}</button>
      </div>

      <div className={s.boite} ref={boite}>
        <div ref={cadre} className={s.cadre} data-format={format} style={{ width: w, height: h + 38 }} onScrollCapture={vu.b ? suivreDefilement : undefined}>
          <p className={s.barre}>{adresse(nom.trim() || metiers[metier].exemple[lang])}</p>
          <div className={s.vitre} style={{ height: h }}>
            <div className={s.echelle} style={{ width: W, height: h / z, scale: z }}><Site style={vu.a} {...commun} /></div>
            {vu.b && <div className={s.second}><div className={s.echelle} style={{ width: W, height: h / z, scale: z }}><Site style={vu.b} {...commun} /></div></div>}
            {vu.b && <div className={s.couture} data-couture role="slider" tabIndex={0} aria-label={T.couture[lang]} aria-valuemin={4} aria-valuemax={96} aria-valuenow={50} data-curseur={T.glisser[lang]} onPointerDown={tirer} onKeyDown={touche}><span><Icone nom="gauche" /><Icone nom="droite" /></span></div>}
            <svg className={s.vague} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path ref={vague} /></svg>
          </div>
        </div>
      </div>
      <p className="vh" aria-live="polite">{vu.cle ? `${T.annonce[lang]} ${[vu.a, vu.b].flatMap(x => x ? directions[x].nom[lang] : []).join(' / ')}` : ''}</p>

      <details className={s.reglages} open={!etroit || undefined}>
        <summary><Icone nom="reglages" /> {T.reglages[lang]}</summary>
        <div>
          <fieldset className={`${s.choix} ${s.couleurs}`}><legend>{T.couleur[lang]}</legend><div>
            <label title={T.origine[lang]}><input type="radio" name="couleur" checked={!couleur} onChange={() => regler({ couleur: null })} /><span style={{ background: styles[actif].couleur }} data-origine /><span className="vh">{T.origine[lang]}</span></label>
            {couleurs.map(c => <label key={c.hex} title={c.nom[lang]}><input type="radio" name="couleur" checked={couleur === c.hex} onChange={() => regler({ couleur: c.hex })} /><span style={{ background: c.hex }} /><span className="vh">{c.nom[lang]}</span></label>)}
            <label className={s.libre} title={T.votre[lang]}><input type="color" value={couleur ?? styles[actif].couleur} onChange={e => regler({ couleur: e.target.value })} /><span>{T.votre[lang]}</span></label>
          </div></fieldset>
          <Choix nom="lettres" legende={T.lettres[lang]} className={s.lettres} valeurs={['', ...noms] as const} choisi={lettres ?? ''} quand={x => regler({ lettres: x || null })} rendu={x => <span style={x ? { font: POLICE[x] } : undefined}>{x ? T.lettresNoms[x][lang] : T.lettresOrigine[lang]}</span>} />
          <label className={s.espace}>{T.densite[lang]}<span><i>{T.serre[lang]}</i><input type="range" min={.5} max={1.5} step={.05} value={espace} onChange={e => regler({ espace: +e.target.value })} /><i>{T.aere[lang]}</i></span></label>
          <Choix nom="anim" legende={T.anim[lang]} valeurs={[0, 1, 2] as const} choisi={animation} quand={x => regler({ anim: x })} rendu={x => <span>{T.anims[lang][x]}</span>} />
          <Choix nom="format" legende={T.format[lang]} valeurs={['ordinateur', 'telephone'] as const} choisi={E.format ?? auto} quand={x => regler({ format: x })} rendu={x => <span>{T.formats[lang][x === 'ordinateur' ? 0 : 1]}</span>} />
        </div>
      </details>

      <div className={s.fin}>
        <p className={s.devis}>{T.prix[lang]} ({nomDir.toLowerCase()}){lang === 'fr' ? '\u00a0:' : ':'} <strong>{fourchette(devis.cuivre, lang)}</strong>, <span>{duree(devis.semaines, lang)}</span>. <small>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</small></p>
        <Bouton vers="configurateur" suite={`?${versAdresse(choix)}`} grand>{T.partir[lang]}</Bouton>
      </div>
    </div>
  )
}
