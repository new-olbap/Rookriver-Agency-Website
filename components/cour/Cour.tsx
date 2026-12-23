'use client'
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { bilan, cour as T, essayez, position } from '@/content/cour'
import { nomsRoutes } from '@/content/routes'
import { useIci } from '@/lib/contexte'
import { fabriquer, glisser, N, resoudre, type Cour as Jeu, type Sens } from '@/lib/cour'
import { observerTaille, pointeur, quandPolices, suivre, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Bouton } from '../Bouton'
import { FOCALE, poser, type Vue } from '../creations/carte'
import { Icone, type NomIcone } from '../Icone'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import { ALTITUDE, FOND, milieu, monde, peindre, sol, type Etat, type Monde } from './peindre'
import s from './Cour.module.css'

const nom = (i: number) => 'abcdefgh'[i % N] + (N - Math.floor(i / N))
const FLECHES: Record<string, Sens> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }, ICONES: NomIcone[] = ['haut', 'droite', 'bas', 'gauche']
type Dessin = { g: CanvasRenderingContext2D; M: Monde; v: Vue; fond: HTMLCanvasElement; d: number; px: number; py: number; s: number; x: number; y: number; E: Etat }
const etat = (c: Jeu): Etat => ({ c, T: [], ou: milieu(c.depart), eau: 0, depuis: 0, vise: null, arrets: [], choc: 0 })

/** Page introuvable : un bassin à sec. La tour y ramène l'eau en glissant de pierre en pierre jusqu'à la source. */
export function Cour() {
  const { lang } = useIci(), reduit = useReduit(), palier = usePrefs(p => p.palier)
  const [graine, setGraine] = useState(7), c = useMemo(() => fabriquer(graine), [graine])
  const [pos, setPos] = useState([c.depart]), [indice, setIndice] = useState<Sens | null>(null), [vise, setVise] = useState<Sens | null>(null), [bute, setBute] = useState(false), [arrive, setArrive] = useState(false), [pret, setPret] = useState(false)
  const cadre = useRef<HTMLElement>(null), toile = useRef<HTMLCanvasElement>(null), plateau = useRef<HTMLDivElement>(null), texte = useRef<HTMLDivElement>(null), dessin = useRef<Dessin>(null), depart = useRef<[number, number]>(null)
  const ou = pos[pos.length - 1], chemin = useMemo(() => resoudre(c, ou), [c, ou]), mieux = useMemo(() => resoudre(c)!.length, [c])

  const bouger = (x: Sens) => {
    const mur = glisser(c, ou, x) === ou; setIndice(null); setBute(mur)
    if (mur) { if (dessin.current && !reduit) dessin.current.E.choc = 1; return jouer('erreur') }
    setPos(p => { const de = p[p.length - 1], a = glisser(c, de, x); return de === c.source || a === de ? p : [...p, a] })
  }
  const nouvelle = () => { const n = Math.floor(Math.random() * 1e9), j = fabriquer(n); setGraine(n); setPos([j.depart]); setIndice(null); setBute(false); setArrive(false) }

  useEffect(() => {
    // peindre la vase et les reflets prend un instant : la page s'affiche d'abord
    const attente = setTimeout(() => {
      if (!cadre.current) return
      const M = monde(), mesurer = () => {
        const t = toile.current; if (!t) return
        const C = cadre.current!.getBoundingClientRect(), P = plateau.current!.getBoundingClientRect(), d = Math.min(devicePixelRatio, palier === 'performance' ? 1 : 2), k = P.width / (N + 1.44)
        const px = P.left - C.left + P.width / 2, py = P.top - C.top + P.height / 2, v: Vue = { x: N / 2, y: N / 2, a: ALTITUDE, r: 0, px, py, m: k * ALTITUDE / FOCALE }
        t.width = Math.round(C.width * d); t.height = Math.round(C.height * d)
        const zones = [...texte.current!.children].map(e => e.getBoundingClientRect())
        const arbres = M.arbres.filter(a => {
          const [x, y, s] = poser(v, a.x, a.y, a.h), w = a.t * 1.2 * s + 22, X = x + C.left, Y = y + C.top
          return x > -w && x < C.width + w && y > w + 60 && y < C.height + w && !zones.some(r => X + w + s > r.left && X - w < r.right && Y + w + s > r.top && Y - w < r.bottom) // + s : son ombre
        })
        dessin.current = { g: t.getContext('2d')!, M: { ...M, arbres }, v, d, px, py, s: k, x: 0, y: 0, E: dessin.current?.E ?? etat(c), fond: sol(M, v, C.width, C.height, d, getComputedStyle(document.documentElement).getPropertyValue('--police-affiche') || 'sans-serif') }
        const D = dessin.current; peindre(D.g, D.M, D.fond, D.v, D.E, 3 + D.E.depuis, D.d) // redimensionner vide la toile : on repeint tout de suite
      }
      quandPolices(cadre.current!, () => { mesurer(); setPret(true) })
      ro = observerTaille(mesurer); ro.observe(cadre.current!)
    }, 60)
    let ro: ResizeObserver | undefined
    return () => { clearTimeout(attente); ro?.disconnect() }
  }, [palier]) // eslint-disable-line react-hooks/exhaustive-deps

  useImage(cadre, (t, dt) => {
    const D = dessin.current; if (!D) return
    if (D.E.c !== c) D.E = etat(c)
    const E = D.E, L = E.T, fini = () => L.every(x => x.u >= 1)
    // le dessin suit la liste des coups : il ajoute le trajet qui manque, retire celui qu'on a annulé
    const bon = L.every((x, i) => i < pos.length - 1 && x.a.join() === milieu(pos[i + 1]).join()), der = L[L.length - 1]
    if (!bon && der) { der.u -= reduit ? 1 : dt * 15 / der.l; if (der.u <= 0) L.pop() }
    else if (der && der.u < 1) { der.u = reduit ? 1 : Math.min(1, der.u + dt * 7.5 / der.l ** .7); if (der.u === 1) { E.choc = reduit ? 0 : 1; jouer('pierre', pointeur.nx) } }
    else if (L.length < pos.length - 1) { const de = milieu(pos[L.length]), a = milieu(pos[L.length + 1]); L.push({ de, a, l: Math.hypot(a[0] - de[0], a[1] - de[1]), u: 0 }); jouer('goutte') }
    const f = L[L.length - 1], k = f ? Math.max(0, f.u) ** 1.5 : 0; E.ou = f ? [f.de[0] + (f.a[0] - f.de[0]) * k, f.de[1] + (f.a[1] - f.de[1]) * k] : milieu(pos[0]); E.choc = suivre(E.choc, 0, 12, dt)
    const gagne = ou === c.source && L.length === pos.length - 1 && fini()
    if (gagne && !E.depuis) { E.depuis = t; setArrive(true); jouer('vague'); setTimeout(() => jouer('reussite'), 900) }
    E.eau = gagne ? reduit ? 1 : Math.min(1, E.eau + dt / 4.2) : 0
    const repos = fini() && L.length === pos.length - 1; E.vise = vise ?? indice; E.arrets = ([0, 1, 2, 3] as Sens[]).map(x => { const a = glisser(c, ou, x); return repos && a !== ou ? milieu(a) : null })
    D.x = suivre(D.x, reduit ? 0 : pointeur.nx * 1.5 + Math.sin(t * .23) * .3, 3, dt); D.y = suivre(D.y, reduit ? 0 : -pointeur.ny * 1.2 + Math.cos(t * .19) * .25, 3, dt)
    // l'oeil bouge, le sol reste : seuls les volumes glissent
    D.v.x = N / 2 + D.x; D.v.y = N / 2 + D.y; D.v.px = D.px + D.x * D.s; D.v.py = D.py + D.y * D.s
    peindre(D.g, D.M, D.fond, D.v, E, reduit ? 3 + E.depuis : t, D.d)
    return !reduit // sans mouvement, tout est posé en quelques images : la boucle peut dormir
  })

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const x = FLECHES[e.key], a = document.activeElement
      if (x === undefined || arrive || e.metaKey || e.ctrlKey || e.altKey || (a && a !== document.body && !cadre.current!.contains(a)) || scrollY > innerHeight * .5) return
      e.preventDefault(); bouger(x)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  // les boutons changent quand l'eau revient ou repart : le foyer ne doit pas tomber dans le vide
  useEffect(() => { const a = document.activeElement; if ((arrive || graine !== 7) && (a === document.body || cadre.current!.contains(a))) texte.current!.focus({ preventScroll: true }) }, [arrive, graine])

  const vers = (e: PointerEvent, de?: [number, number]): Sens | null => {
    const D = dessin.current; if (!D) return null
    let dx, dy
    if (de) { dx = e.clientX - de[0]; dy = e.clientY - de[1] }
    else { const r = cadre.current!.getBoundingClientRect(), k = FOCALE * D.v.m / (D.v.a - FOND), [x, y] = milieu(ou); dx = D.v.x + (e.clientX - r.left - D.v.px) / k - x; dy = D.v.y + (e.clientY - r.top - D.v.py) / k - y; if (Math.max(Math.abs(dx), Math.abs(dy)) < .5) return null }
    return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0
  }
  const lacher = (e: PointerEvent) => { const d = depart.current; depart.current = null; if (!d || arrive) return; const x = vers(e, Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 24 ? d : undefined); if (x !== null) bouger(x) }

  return (
    <section ref={cadre} data-theme="chaux" className={s.cour} data-pret={pret || undefined}>
      <canvas ref={toile} aria-hidden="true" />
      <div ref={plateau} className={s.plateau} aria-hidden="true" onPointerDown={e => { depart.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerUp={lacher} onPointerCancel={() => { depart.current = null }}
        onPointerMove={e => { if (e.pointerType === 'mouse') setVise(arrive ? null : vers(e)) }} onPointerLeave={() => setVise(null)} />
      <div ref={texte} className={s.texte} tabIndex={-1}>
        <div className={s.tete} aria-live="polite">
          <Titre key={String(arrive)} niveau={1} sortie={false}>{(arrive ? T.revenue : T.sec)[lang]}</Titre>
          <p className="chapo">{arrive ? bilan[lang](pos.length - 1, mieux) : <>{T.texte[lang]} <span className={s.jeu}>{T.jeu[lang]}</span></>}</p>
        </div>
        {arrive ? <div className={s.fin}><Bouton vers="accueil" grand>{T.maison[lang]}</Bouton><Bouton genre="ligne" onClick={nouvelle}>{T.autre[lang]}</Bouton></div> : <div className={s.commandes}>
          <div role="group" aria-label={T.groupe[lang]}>
            {([3, 0, 2, 1] as Sens[]).map(x => <button key={x} aria-label={T.sens[x][lang]} data-indice={indice === x || undefined} onClick={() => bouger(x)} onPointerEnter={() => setVise(x)} onPointerLeave={() => setVise(null)}><Icone nom={ICONES[x]} /></button>)}
            <button className={s.ligne} aria-label={T.annuler[lang]} data-curseur={T.annuler[lang]} data-indice={!chemin || undefined} aria-disabled={pos.length < 2} onClick={() => { setIndice(null); setBute(false); if (pos.length > 1) setPos(p => p.slice(0, -1)) }}><Icone nom="rejouer" /></button>
            <button className={s.ligne} aria-label={T.indice[lang]} data-curseur={T.indice[lang]} aria-disabled={!chemin} onClick={() => { setBute(false); if (chemin) setIndice(chemin[0]) }}><Icone nom="loupe" /></button>
          </div>
          <p role="status">{bute ? T.mur[lang] : !chemin ? T.impasse[lang] : indice !== null ? essayez[lang](T.sens[indice][lang]) : pos.length > 1 ? position[lang](nom(ou), pos.length - 1) : <><span className={s.souris}>{T.aide[lang]}</span><span className={s.doigt}>{T.doigt[lang]}</span></>}<span className="vh"> {T.source[lang]} {nom(c.source)}.</span></p>
        </div>}
        <p className={s.liens}><span>{T.sinon[lang]}</span> {!arrive && <Lien vers="accueil">{nomsRoutes.accueil[lang]}</Lien>} <Lien vers="creations">{nomsRoutes.creations[lang]}</Lien> <Lien vers="contact">{nomsRoutes.contact[lang]}</Lien> <button onClick={() => dispatchEvent(new Event('rr-chercher'))}>{T.chercher[lang]}</button></p>
      </div>
    </section>
  )
}
