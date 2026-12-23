'use client'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { creations as T } from '@/content/creations'
import { marque, projets } from '@/content/projets'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, observerTaille, quandPolices, pointeur, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Bouton } from '../Bouton'
import { Lien } from '../Lien'
import { apercus } from '../projets'
import { Titre } from '../Titre'
import { defilerVers } from '../Vie'
import { carte, FOCALE, H, IMAGE, JUPE, peindre, PLANS, poser, type Carte, type Pt, type Vue } from './carte'
import s from './Survol.module.css'
import { nommer } from '@/lib/navigation'

/** Arrêts du vol : la vue d'ensemble, les neuf projets, la place libre. */
const arrets = [...projets.map(p => p.slug), 'libre'], N = arrets.length
type Arret = { P: Pt; cible: Pt; alt: number }
type Monde = { C: Carte; l: number; h: number; d: number; m: number; A: Arret[]; dalles: { el: HTMLElement; x: number; y: number }[]; couronnes: HTMLElement[]; noms: HTMLElement[]; g: Pt[]; nx: number; ny: number; etroit: boolean }

export function Survol({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null)
  const monde = useRef<Monde>(null)
  const [ici, setIci] = useState(0), [pres, setPres] = useState('')
  const reduit = useReduit()

  useEffect(() => {
    if (reduit) return
    const mesurer = () => {
      const S = scene.current; if (!S) return
      const l = S.clientWidth, h = S.clientHeight, etroit = l < h, d = Math.min(1.5, devicePixelRatio), m = Math.min(l, h), avant = monde.current
      const C = avant?.etroit === etroit ? avant.C : carte(PLANS[etroit ? 'haut' : 'large']), D = etroit ? Math.min(l * .91, h * .45) : Math.min(h * .86, l * .52), alt = H + FOCALE * m * JUPE * 2 / D
      const cote = (i: number) => etroit ? [.5, .325] : [C.plan.cotes[i] === 'g' ? .705 : .295, .52]
      // la vue d'ensemble cadre toutes les couronnes ; au téléphone, sous le titre
      const tete = S.querySelector('header')!, haut = tete.offsetTop + tete.offsetHeight + 6, e = etroit ? Math.min(l / 20.5, (h - haut - 95) / 25.8) : Math.min(l / 39.2, (h - 60) / 22.4)
      const A: Arret[] = [{ P: etroit ? [0, (h / 2 - haut - 10) / e - 5.1] : [.9, h < 760 ? .3 : .6], cible: [l / 2 + (h <= 480 ? Math.max(0, l - 39.2 * e - 48) / 2 : 0), h / 2], alt: H + FOCALE * m / e }, ...C.plan.places.map((P, i): Arret => { const [x, y] = cote(i); return { P, cible: [x * l, y * h], alt } })]
      S.style.setProperty('--couronne', `${(IMAGE * 2 * FOCALE * m / (alt - H)).toFixed(1)}px`)
      toile.current!.width = Math.round(l * d); toile.current!.height = Math.round(h * d)
      const M: Monde = { C, l, h, d, m, A, etroit, nx: 0, ny: 0, g: [], couronnes: [...S.querySelectorAll<HTMLElement>('[data-couronne]')], noms: [...S.querySelectorAll<HTMLElement>('nav a')],
        dalles: [...S.querySelectorAll<HTMLElement>('[data-dalle]')].map(el => ({ el, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 })) }
      // chaque texte est posé sur le sol, là où il tombe en place quand la caméra s'arrête
      M.g = M.dalles.map((q, k) => { const v = regard(M, k), e = FOCALE * m / v.a; return [v.x + (q.x - v.px) / e, v.y + (q.y - v.py) / e] })
      monde.current = M
    }
    mesurer()
    const ro = observerTaille(mesurer); ro.observe(scene.current!); quandPolices(scene.current!, mesurer)
    return () => ro.disconnect()
  }, [reduit, lang])

  // on arrive par une ancre, depuis un projet : le clavier repart de lui
  useEffect(() => { const k = arrets.indexOf(location.hash.slice(1)) + 1; if (k) entrer(k) }, [])

  useImage(bloc, (t, dt) => {
    const M = monde.current; if (!M || reduit) return
    const q = progression(bloc.current!, 'collant') * N, v = regard(M, q), { l, h, m } = M
    M.nx = suivre(M.nx, pointeur.nx, 2.5, dt); M.ny = suivre(M.ny, pointeur.ny, 2.5, dt)
    const jeu = v.a * .018; v.x += (M.nx + Math.sin(t * .31) * .5) * jeu; v.y += (-M.ny + Math.cos(t * .23) * .5) * jeu
    peindre(toile.current!.getContext('2d')!, M.C, v, t, l, h, M.d, lisser(N - .8, N - .05, q))
    M.dalles.forEach((D, k) => {
      const o = 1 - lisser(k ? .2 : .1, k ? .36 : .32, Math.abs(q - k)), [x, y, e] = poser(v, ...M.g[k]), z = e / (FOCALE * m / M.A[k].alt)
      D.el.style.opacity = o.toFixed(3); D.el.style.pointerEvents = o > .5 ? '' : 'none'
      if (o) D.el.style.transform = `translate3d(${(x - D.x).toFixed(1)}px,${(y - D.y).toFixed(1)}px,0) rotate(${v.r.toFixed(4)}rad) scale(${z.toFixed(4)})`
    })
    const ref = FOCALE * m / (M.A[1].alt - H)
    M.couronnes.forEach((el, i) => {
      const [x, y, e] = poser(v, ...M.C.plan.places[i], H), w = IMAGE * e, vu = x > -w && x < l + w && y > -w && y < h + w
      el.style.visibility = vu ? 'visible' : 'hidden'
      if (!vu) return
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${v.r.toFixed(4)}rad) scale(${(e / ref).toFixed(4)})`
      el.style.setProperty('--ouvert', (1 - lisser(.14, .5, Math.abs(q - i - 1))).toFixed(3))
    })
    const bas = 1 - lisser(.03, .2, q)
    M.noms.forEach((el, i) => { const [x, y, e] = poser(v, ...M.C.plan.places[i], i < N - 1 ? H : 0); el.style.transform = `translate3d(${x.toFixed(1)}px,${(y + e * 1.62).toFixed(1)}px,0) translate(-50%,-20%)`; el.style.opacity = bas.toFixed(3); el.style.pointerEvents = bas > .5 ? '' : 'none' })
    const k = Math.round(q), voisins = projets.map((_, i) => i).filter(i => Math.abs(q - i - 1) < .8).join()
    // l'adresse suit le vol : revenir en arrière ou partager ramène au même projet. `history.state` et non `null` : sinon Next y voit une navigation et abandonne le lien déjà cliqué
    if (k !== ici) { setIci(k); history.replaceState(history.state, '', location.pathname + location.search + (k ? '#' + arrets[k - 1] : '')) }
    if (voisins !== pres) setPres(voisins)
  })

  const voler = (k: number) => { const b = bloc.current!; defilerVers(b.offsetTop + (b.offsetHeight - innerHeight) * k / N) }
  const entrer = (k: number) => scene.current!.querySelectorAll<HTMLElement>('article')[k - 1].querySelector('a')!.focus({ preventScroll: true })
  const viser = (k: number) => (e: MouseEvent) => { if (reduit || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); voler(k); if (!e.detail) entrer(k) } // au clavier, la suite est sur le projet, pas sur le nom suivant
  const garder = (k: number) => (e: React.FocusEvent) => { if (!reduit && e.target.matches(':focus-visible')) voler(k) }
  const montes = new Set(pres ? pres.split(',').map(Number) : [])

  return (
    <section ref={bloc} className={s.survol} data-theme="chaux" aria-labelledby="creations-titre" style={{ '--arrets': N } as CSSProperties}>
      {!reduit && arrets.map((id, i) => <span key={id} id={id} className={s.ancre} style={{ '--k': i + 1 } as CSSProperties} />)}
      {/* key : en passant en mouvement réduit, les positions du vol ne restent pas collées à la liste */}
      <div key={String(reduit)} ref={scene} className={s.scene}>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
        <header className={s.tete} data-dalle>
          <Titre niveau={1} taille={2} id="creations-titre">{T.titre[lang]}</Titre>
          <p className="chapo">{T.texte[lang]}</p>
        </header>
        <nav className={s.noms} aria-label={T.aller[lang]} onFocus={garder(0)}>
          {projets.map((p, i) => <a key={p.slug} href={`#${p.slug}`} data-reel={p.reel} onClick={viser(i + 1)}>{p.nom}</a>)}
          <a href="#libre" onClick={viser(N)}>{T.libre[lang]}</a>
        </nav>
        <ol className={s.liste}>
          {projets.map((p, i) => {
            const Apercu = apercus[p.slug], nom = `nom-${p.slug}`
            return (
              <li key={p.slug} id={reduit ? p.slug : undefined}>
                <Lien vers="creations" slug={p.slug} passage="projet" trait="nu" className={s.couronne} data-couronne tabIndex={-1} aria-hidden="true" data-curseur={T.plonger[lang]}
                  onClick={() => { nommer(document.getElementById(nom)!) }} style={{ '--fond-p': p.fond } as CSSProperties}>
                  <span className={s.puits}>{(reduit || montes.has(i)) && <Apercu lang={lang} actif={!reduit && ici === i + 1} />}<i /></span>
                  <img src={`/img/creations/${p.slug}.webp`} srcSet={`/img/creations/${p.slug}-e.webp 560w, /img/creations/${p.slug}.webp 1040w`} sizes="(max-width: 700px) 100vw, 60vw" width={1040} height={1040} alt="" loading={i > 3 ? 'lazy' : undefined} draggable={false} />
                </Lien>
                <article className={s.dalle} data-dalle data-cote={PLANS.large.cotes[i]} data-ici={ici === i + 1 || undefined} aria-labelledby={nom} onFocus={garder(i + 1)} style={{ '--n': p.nom.length } as CSSProperties}>
                  <p className={s.marque} data-reel={p.reel}>{marque(p)[lang]}</p>
                  <h2 id={nom}>{p.nom}</h2>
                  <p className={s.genre}>{p.genre[lang]}</p>
                  <p className={s.resume}>{p.resume[lang]}</p>
                  <dl><div><dt>{T.fallu[lang]}</dt><dd>{p.services.map(x => x[lang]).join(', ')}</dd></div><div><dt>{T.puits[lang]}</dt><dd>{p.liquide[lang]}</dd></div></dl>
                  <Lien vers="creations" slug={p.slug} passage="projet" className={s.entrer} onClick={() => { nommer(document.getElementById(nom)!) }}>{T.entrer[lang]} {p.nom}</Lien>
                </article>
              </li>
            )
          })}
          <li id={reduit ? 'libre' : undefined}>
            <article className={s.dalle} data-dalle data-cote={PLANS.large.cotes[N - 1]} data-ici={ici === N || undefined} aria-labelledby="nom-libre" onFocus={garder(N)} style={{ '--n': 9 } as CSSProperties}>
              <h2 id="nom-libre">{T.place[lang]}</h2>
              <p className={s.resume}>{T.placeTexte[lang]}</p>
              <Bouton vers="configurateur" grand>{T.monter[lang]}</Bouton>
            </article>
          </li>
        </ol>
      </div>
    </section>
  )
}

/** Où regarde la caméra au point q du vol : elle s'élève entre deux tours, se pose, puis descend encore un peu. */
function regard(M: Monde, q: number): Vue {
  const i = Math.min(N - 1, Math.floor(q)), f = q - i, a = M.A[i], b = M.A[i + 1] ?? a, premier = i === 0
  const u = lisser(premier ? .08 : .2, .8, f), saut = Math.hypot(b.P[0] - a.P[0], b.P[1] - a.P[1])
  const alt = premier ? a.alt ** (1 - u) * b.alt ** u : a.alt + Math.sin(Math.PI * u) * saut * 1.25
  const w = premier ? (1 - (b.alt / a.alt) ** u) / (1 - b.alt / a.alt) : u, x = melanger(a.P[0], b.P[0], w), y = melanger(a.P[1], b.P[1], w)
  const cx = melanger(a.cible[0], b.cible[0], u), cy = melanger(a.cible[1], b.cible[1], u), px = melanger(cx, M.l / 2, .42), py = melanger(cy, M.h / 2, .42)
  const repos = f > .5 ? f - 1 : f, z = alt * (1 - (i || f > .5 ? .05 : 0) * borner(repos / .4, -.5, .5)), e = FOCALE * M.m / (z - (premier ? H * u : H))
  return { x: x - (cx - px) / e, y: y - (cy - py) / e, a: z, r: Math.sin(Math.PI * u) * (i % 2 ? -.13 : .13), px, py, m: M.m }
}
