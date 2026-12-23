'use client'
import dynamic from 'next/dynamic'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { etages, premierTheme, suites, ui } from '@/content/interface'
import { nomsRoutes, type Route } from '@/content/routes'
import { useIci } from '@/lib/contexte'
import { animer, suivre } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Bouton } from './Bouton'
import { Icone } from './Icone'
import { Lien } from './Lien'
import { Monogramme, Nom } from './Marque'
import { Reglages } from './Reglages'
import { figer } from './Vie'
import s from './Entete.module.css'

const Commandes = dynamic(() => import('./Commandes'), { ssr: false })

/** pages qui s'ouvrent sur une image plein écran, comme les projets : sur téléphone, elle descend derrière les boutons du bas (la 404 n'a pas de route). Flow, lui, finit son premier écran par du texte. */
const IMAGE = new Set<Route | null>([null, 'accueil', 'sites', 'automatisations', 'professionnels', 'studio'])

/** Coupe de la tour, dessinée aux cotes du modèle 3D (1 unité = 40). */
const y = (z: number) => (9.1 - z) * 40
const pt = (P: number[][], sens: number) => P.map(([r, z]) => `${(110 + sens * r * 40).toFixed(1)} ${y(z).toFixed(1)}`)
const EXT = [[2.5, 0], [2.5, .2], [2.32, .24], [2.32, .46], [2.12, .48], [2.1, .7], [1.6, 2.0], [1.6, 2.2], [1.5, 2.3], [1.42, 7.3], [1.93, 7.86], [1.97, 8.46]]
const INT = [[1.18, 0], [1.18, 7.95], [1.62, 8.1], [1.62, 8.46]]
const coque = `M${[...pt(EXT, 1), ...pt([...INT].reverse(), 1)].join('L')}ZM${[...pt(EXT, -1), ...pt([...INT].reverse(), -1)].join('L')}Z`
const merlons = [-1.97, -.62, .62, 1.97].map((r, i) => { const a = [0, -.36, -.36, -.62][i] + r, b = a + [.62, .72, .72, .62][i]; return `M${110 + a * 40} ${y(8.46)}V${y(9)}H${110 + b * 40}V${y(8.46)}Z` }).join('')

function Coupe() {
  return (
    <svg className={s.coupe} viewBox="0 0 220 366" aria-hidden="true">
      <path d={coque + merlons} fill="currentColor" />
      <path d={[2.2, 3.9, 5.6, 7.3].map(z => `M62 ${y(z)}H158`).join('')} stroke="currentColor" strokeWidth="5" />
      <g fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d={`M78 ${y(6)}H142V${y(7)}H78ZM78 ${y(6.72)}H142M88 ${y(6.4)}H108M88 ${y(6.22)}H118`} />
        <path d={`M76 ${y(4.1)}V${y(5.4)}M98 ${y(4.1)}V${y(5.4)}M121 ${y(4.1)}V${y(5.4)}M144 ${y(4.1)}V${y(5.4)}M76 ${y(4.55)}H144M76 ${y(5)}H144`} />
        <circle cx="98" cy={y(3)} r="20" /><circle cx="98" cy={y(3)} r="5" /><circle cx="131" cy={y(2.75)} r="12" />
        <path d={`M96 ${y(0)}V${y(1.1)}Q110 ${y(1.7)} 124 ${y(1.1)}V${y(0)}`} />
      </g>
    </svg>
  )
}

export function Entete() {
  const { lang, route, slug } = useIci()
  const { son, regler } = usePrefs()
  const dlg = useRef<HTMLDialogElement>(null), eau = useRef<HTMLDivElement>(null), barre = useRef<HTMLElement>(null), pouce = useRef<HTMLDivElement>(null)
  const niveau = useRef(.62)
  const [ouvert, setOuvert] = useState(false)
  const [cmd, setCmd] = useState(false)

  // l'en-tête prend les couleurs de la section qui passe dessous ; la barre du téléphone, celles du bas de l'écran
  useEffect(() => {
    let avant = scrollY
    const maj = () => {
      const b = barre.current; if (!b) return
      const S = [...document.querySelectorAll<HTMLElement>('main [data-theme], footer[data-theme]')].map(el => ({ el, r: el.getBoundingClientRect() }))
      for (const [e, y] of [[b, 44], [pouce.current!, getComputedStyle(pouce.current!.querySelector('button')!).position === 'fixed' ? innerHeight - 40 : 44]] as const) {
        const sous = S.findLast(({ r }) => r.top <= y && r.bottom > y)?.el, t = sous?.dataset.theme ?? 'nuit', fond = sous ? getComputedStyle(sous).backgroundColor : ''
        if (e.dataset.theme !== t) e.dataset.theme = t
        // un projet a ses propres couleurs : le bandeau prend celle de la section, si elle est pleine
        e.style.setProperty('--fond', fond.startsWith('rgb(') ? fond : '')
      }
      // on descend : l'en-tête s'efface ; on remonte : il revient, sur un fond plein
      const sy = scrollY; if (Math.abs(sy - avant) > 6) { b.toggleAttribute('data-cache', sy > avant && sy > 160); avant = sy }
      b.toggleAttribute('data-pose', sy > 8) // tôt : sur plusieurs pages, le titre passe sous le logo dès les premiers pixels
    }
    maj()
    const id = setInterval(maj, 400)
    addEventListener('scroll', maj, { passive: true })
    return () => { removeEventListener('scroll', maj); clearInterval(id) }
  }, [route, slug])

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOuvert(false); setCmd(c => !c) } }
    const c = () => setCmd(true) // la page 404 ouvre aussi la recherche
    addEventListener('keydown', k); addEventListener('rr-chercher', c)
    return () => { removeEventListener('keydown', k); removeEventListener('rr-chercher', c) }
  }, [])

  // la surface d'eau du menu : elle monte à l'ouverture puis suit l'élément survolé ou ciblé au clavier
  // useLayoutEffect : quand la recherche remplace le menu, il rend la page avant qu'elle ne la bloque à son tour, pas après
  useLayoutEffect(() => {
    if (!ouvert) return
    const d = dlg.current!
    d.showModal(); figer(true); niveau.current = .62
    const o = new Onde(40, .2, .97, .004), fixe = usePrefs.getState().reduit
    let n = fixe ? .62 : 1.15, v = 0, entree = fixe ? 1 : 0
    const stop = animer((t, dt) => {
      if (!eau.current) return // React retire le menu avant d'arrêter la boucle
      const but = niveau.current, av = n
      v += (but - n) * 26 * dt; v *= Math.exp(-5.2 * dt); n += v * dt * 6
      if (Math.abs(n - av) > .002 && !fixe) o.toucher(Math.random(), (av - n) * 60, .12)
      o.pas(); entree = suivre(entree, 1, 5, dt)
      const P = Array.from({ length: o.n }, (_, i) => { const x = i / (o.n - 1); return `${(x * 100).toFixed(1)}% ${(n * 100 - (fixe ? 0 : o.h[i] * .22 + Math.sin(x * 8 + t * 1.1) * .5 + Math.sin(x * 19 - t * 1.6) * .22)).toFixed(2)}%` }).join(',')
      eau.current.style.clipPath = `polygon(${P},100% 101%,0% 101%)`
      d.style.clipPath = entree > .995 ? '' : `polygon(0% ${100 - entree * 104}%, 50% ${100 - entree * 104 - Math.sin(entree * Math.PI) * 9}%, 100% ${100 - entree * 104}%, 100% 101%, 0% 101%)`
    })
    jouer('vague')
    return () => { stop(); figer(false); d.close() }
  }, [ouvert])
  useEffect(() => setOuvert(false), [route, slug, lang])

  const viser = (e: { currentTarget: Element }) => { const r = e.currentTarget.getBoundingClientRect(); niveau.current = (r.top + r.height * .5) / innerHeight }
  const liste = (copie: boolean) => (
    <div className={s.colonnes}>
      <Coupe />
      {etages.map(e => (
        <div key={e.z} className={s.etage}>
          <p className={s.nomEtage}>{e.nom[lang]}</p>
          <ul>
            {e.liens.map(r => (
              <li key={r}>
                {copie ? <span>{nomsRoutes[r][lang]}</span>
                  : <Lien vers={r as Route} trait="nu" aria-current={route === r ? 'page' : undefined} onPointerEnter={viser} onFocus={viser} onClick={() => setTimeout(() => setOuvert(false), 60)}>{nomsRoutes[r][lang]}</Lien>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
  const autre = lang === 'fr' ? 'en' : 'fr'

  return (
    <>
      <header ref={barre} className={s.entete} data-theme={premierTheme(route, slug)}>
        <Lien vers="accueil" trait="nu" className={s.marque}><Monogramme /><Nom /><span className="vh">, {lang === 'fr' ? 'accueil' : 'home'}</span>{suites[route!] && <span key={route} className={s.suite} aria-hidden="true">&amp; {suites[route!]![lang]}</span>}</Lien>
        <nav className={s.liens} aria-label={lang === 'fr' ? 'Navigation principale' : 'Main navigation'}>
          {(['creations', 'sites', 'tarifs', 'studio'] as const).map(r => <Lien key={r} vers={r} trait="nav" aria-current={route === r ? 'page' : undefined}>{nomsRoutes[r][lang]}</Lien>)}
        </nav>
        <div className={s.actions}>
          <button className={s.rond} data-son={son || undefined} onClick={() => regler({ son: !son })} aria-label={son ? ui.sonOff[lang] : ui.sonOn[lang]}><Icone nom={son ? 'son' : 'muet'} /></button>
          {route ? <Lien vers={route} slug={slug} langue={autre} className={s.rond} trait="nu" lang={autre}>{autre.toUpperCase()}<span className="vh">, {ui.autreLangue[lang]}</span></Lien>
            : <Lien vers="accueil" langue={autre} className={s.rond} trait="nu" lang={autre}>{autre.toUpperCase()}</Lien>}
          <div ref={pouce} className={s.pouce} data-theme={premierTheme(route, slug)} data-bande={(slug ? slug !== 'flow' : IMAGE.has(route)) ? undefined : ''}>
            {route !== 'configurateur' && route !== 'contact' && <span className={s.cta}><Bouton vers="configurateur">{ui.estimer[lang]}</Bouton></span>}
            <button className={s.menu} onClick={() => setOuvert(true)} aria-haspopup="dialog" aria-expanded={ouvert}><span>{ui.menu[lang]}</span><Icone nom="menu" /></button>
            <noscript><a className={s.menu} href="#plan"><span>{ui.menu[lang]}</span><Icone nom="menu" /></a></noscript>
          </div>
        </div>
      </header>

      <dialog ref={dlg} className={s.dialogue} aria-label={ui.menu[lang]} onCancel={e => { e.preventDefault(); setOuvert(false) }} data-lenis-prevent>
        {ouvert && <>
          <div className={s.couche} data-theme="vert">{liste(false)}</div>
          <div ref={eau} className={`${s.couche} ${s.sous}`} data-theme="nuit" aria-hidden="true">{liste(true)}</div>
          <div className={s.pied}>
            <Reglages />
            <button className={s.recherche} onClick={() => { setOuvert(false); setCmd(true) }}><Icone nom="loupe" />{ui.chercher[lang]} <kbd>{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd></button>
          </div>
          <button className={s.fermer} onClick={() => setOuvert(false)} autoFocus><span>{ui.fermer[lang]}</span><Icone nom="fermer" /></button>
        </>}
      </dialog>
      {cmd && <Commandes fermer={() => setCmd(false)} />}
    </>
  )
}
