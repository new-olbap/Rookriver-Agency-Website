'use client'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type KeyboardEvent } from 'react'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, useImage, useReduit } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import { Carton, Peint, Piece } from './Carton'
import { estRefuse, useDouane } from './etat'
import { ecran, gabarit, poser, type V3 } from './iso'
import { boutique, propre } from './moteur'
import { phrase } from './phrases'
import s from './Douane.module.css'

const useAvantPeinture = typeof window === 'undefined' ? useEffect : useLayoutEffect
type Zone = 'boutique' | 'cote' | 'inconnu' | 'absent'
const PORTIQUE = -5.7, TAPIS = .42, FOND = 3.4
const RAYONS: [Zone, number][] = [['cote', -3.9], ['boutique', -1.2], ['boutique', 1.3], ['boutique', 3.8], ['absent', 6.4]]
const PALETTES = [-3.05, -5.5]
const REPERE = boutique.map(a => a.sku)

/** Où va le carton n° k d'une zone. Les rayons ont deux tablettes ; quand ils sont pleins, on pose au sol devant. */
function place(zone: Zone, k: number, dessous: (k: number) => number): { p: V3; z: number } {
  if (zone === 'inconnu') { const col = k % 4, n = Math.floor(k / 4), x = PALETTES[Math.floor(col / 2)] + .08 + (col % 2) * 1.08; return { p: [x, -2.5, .14 + (n ? dessous(k) : 0)], z: 312 + n * 10 - (col % 2) } }
  const xs = RAYONS.filter(r => r[0] === zone).map(r => r[1]), bas = xs.length * 2, n = Math.floor(k / bas), col = k % bas, x = xs[Math.floor(col / 2)] + .06 + (col % 2) * 1.08
  return n < 2 ? { p: [x, FOND + .06, n ? 1.17 : .13], z: (n ? 140 : 112) - col } : { p: [x, FOND - 1.3, 0], z: 152 - col + n }
}

type Corps = { p: V3; route: [V3, number, number][]; t: number; de: V3; attente: number }
export function Depot({ lang }: { lang: Lang }) {
  const { lignes, r, refuses, choisi, dernier, tour, choisir } = useDouane(), reduit = useReduit(), fr = lang === 'fr'
  const scene = useRef<HTMLDivElement>(null), els = useRef(new Map<string, HTMLElement>()), corps = useRef(new Map<string, Corps>()), afficheur = useRef<HTMLSpanElement>(null)
  const casiers = useRef(new Map<string, [Zone, number]>()), deja = useRef(-1), suivi = useRef(choisi), entree = useRef<'attend' | 'faite' | null>(null)

  const buts = useMemo(() => {
    const zones = new Map<string, Zone>([...lignes.map((_, i): [string, Zone] => { const t = r.sorts[i]; return [`L${i}`, estRefuse(t, refuses) || t.route === 'cote' ? 'cote' : t.route === 'inconnu' ? 'inconnu' : 'boutique'] }), ...r.absents.map((sku): [string, Zone] => [`A${sku}`, 'absent'])])
    // un carton qui ne change pas de zone garde son casier
    const avant = casiers.current, apres = new Map<string, [Zone, number]>(), pris = new Set<string>()
    for (const [id, z] of zones) { const c = avant.get(id); if (c?.[0] === z) { apres.set(id, c); pris.add(z + c[1]) } }
    for (const [id, z] of zones) if (!apres.has(id)) { let k = 0; while (pris.has(z + k)) k++; pris.add(z + k); apres.set(id, [z, k]) }
    casiers.current = apres
    const a = new Map([...apres].map(([id, [z, k]]) => [z + k, id])), haut = (id: string) => gabarit(id[0] === 'L' ? +id.slice(1) : REPERE.indexOf(id.slice(1)))[1]
    const dessous = (k: number) => { let h = 0; for (let j = k - 4; j >= 0; j -= 4) { const id = a.get('inconnu' + j); if (id) h += haut(id) } return h }
    return new Map([...apres].map(([id, [z, k]]) => [id, place(z, k, dessous)]))
  }, [lignes, r, refuses])

  const montrer = useCallback((id: string, c: Corps, z?: number) => {
    const el = els.current.get(id)
    if (!el) return
    el.style.transform = poser(c.p); if (z !== undefined) el.style.zIndex = String(z)
  }, [])
  const suivreCamera = useCallback((p: V3, doux = true) => {
    const c = scene.current!.parentElement!
    if (c.scrollWidth > c.clientWidth + 4) c.scrollTo({ left: scene.current!.offsetWidth / 2 + (ecran(p)[0] + .45) * parseFloat(getComputedStyle(scene.current!).fontSize) - c.clientWidth / 2, behavior: doux && !reduit ? 'smooth' : 'instant' })
  }, [reduit])

  useAvantPeinture(() => {
    const corrige = deja.current !== tour && deja.current >= 0 ? `L${dernier}` : ''
    deja.current = tour
    for (const id of corps.current.keys()) if (!buts.has(id)) corps.current.delete(id)
    for (const [id, { p, z }] of buts) {
      const c = corps.current.get(id)
      if (!c || reduit) { corps.current.set(id, { p, route: [], t: 0, de: p, attente: 0 }); montrer(id, corps.current.get(id)!, z); els.current.get(id)?.setAttribute('data-passe', ''); continue }
      const fin = c.route.at(-1)?.[0] ?? c.p
      if (fin.every((v, i) => v === p[i]) && id !== corrige) continue
      const y = -.35, tapis = (x: number, z = TAPIS): V3 => [x, y, z]
      // étiquette corrigée : le carton retourne devant le portique, repasse, puis prend sa nouvelle route
      c.route = entree.current === 'attend' ? c.route.map((e, i, t) => i === t.length - 1 ? [p, e[1], z] : e)
        : id === corrige ? [[[c.p[0], c.p[1], c.p[2] + 1], .22, 400], [tapis(PORTIQUE - 2, 1.2), .55, 400], [tapis(PORTIQUE - 2), .14, 240], [tapis(PORTIQUE + 1), .75, 225], [tapis(p[0]), .12 + Math.abs(p[0] - PORTIQUE) * .07, 225], [[p[0], p[1] - .5 * Math.sign(p[1]), p[2] + .25], .4, 400], [p, .2, z]]
        : [[[c.p[0], c.p[1], c.p[2] + .5], .16, 400], [[p[0], p[1], p[2] + .5], .55, 400], [p, .16, z]]
      if (id === corrige) { els.current.get(id)?.removeAttribute('data-passe'); suivreCamera(tapis(PORTIQUE + 1)) }
      c.t = 0; c.de = c.p
    }
    if (reduit && dernier >= 0) suivreCamera(buts.get(`L${dernier}`)!.p, false)
  }, [buts, tour, reduit, dernier, montrer, suivreCamera])

  // au téléphone, la vue suit le carton choisi ou refusé ; une correction a déjà son propre trajet
  useEffect(() => {
    if (suivi.current !== choisi || (tour && dernier < 0)) suivreCamera(buts.get(`L${choisi}`)!.p)
    suivi.current = choisi
  }, [choisi, tour, dernier, buts, suivreCamera])

  // première visite : le camion se vide, les cartons arrivent un par un
  useEffect(() => {
    if (reduit || entree.current) return
    const el = scene.current!
    if (el.getBoundingClientRect().top < innerHeight * .4) { entree.current = 'faite'; return }
    entree.current = 'attend'
    let k = 0
    for (const [id, c] of corps.current) if (id[0] === 'L') {
      const { p, z } = buts.get(id)!, d: V3 = [-10.4, -.35, TAPIS]
      c.route = [[[PORTIQUE - 1.1, -.35, TAPIS], .7, 240], [[PORTIQUE + 1, -.35, TAPIS], .5, 225], [[p[0], -.35, TAPIS], .1 + (p[0] - PORTIQUE + 1) * .085, 225], [[p[0], p[1] - .5 * Math.sign(p[1]), p[2] + .25], .42, 400], [p, .18, z]]
      c.p = c.de = d; c.t = 0; c.attente = k++ * .24; montrer(id, c, 240); els.current.get(id)?.removeAttribute('data-passe')
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { entree.current = 'faite'; io.disconnect() } }, { threshold: .35 })
    io.observe(el); return () => { io.disconnect(); if (entree.current === 'attend') entree.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule arrivée par visite
  }, [reduit])

  useImage(scene, (_, dt) => {
    if (entree.current !== 'faite') return
    for (const [id, c] of corps.current) {
      if (!c.route.length) continue
      if (c.attente > 0) { c.attente -= dt; continue }
      const [but, duree, z] = c.route[0], fin = c.route.length === 1, roule = z < 300 && !fin
      c.t = Math.min(1, c.t + dt / duree)
      const e = roule ? c.t : fin ? c.t * c.t : borner(c.t < .5 ? 2 * c.t * c.t : 1 - (2 - 2 * c.t) ** 2 / 2), avant = c.p[0]
      c.p = but.map((v, i) => c.de[i] + (v - c.de[i]) * e) as V3
      montrer(id, c, z)
      if (roule && avant < PORTIQUE - .5 && c.p[0] >= PORTIQUE - .5) {
        const i = +id.slice(1), st = useDouane.getState(), t = st.r.sorts[i], bon = t.route !== 'cote' && !estRefuse(t, st.refuses)
        els.current.get(id)?.setAttribute('data-passe', ''); scene.current!.dataset.feu = t.route === 'inconnu' ? 'blanc' : bon ? 'vert' : 'rouge'
        afficheur.current!.textContent = propre(st.lignes[i].ref) || '?'
        if (i === st.dernier) jouer(bon ? 'pierre' : 'erreur')
      }
      if (c.t >= 1) { c.route.shift(); c.t = 0; c.de = c.p; if (id === `L${useDouane.getState().dernier}` && c.route.length === 3) suivreCamera(c.route.at(-1)![0]) }
    }
  })

  const clavier = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d) return
    e.preventDefault(); const i = (choisi + d + lignes.length) % lignes.length
    choisir(i); els.current.get(`L${i}`)?.focus({ preventScroll: true })
  }
  const tenir = (id: string) => (el: HTMLElement | null) => { if (el) els.current.set(id, el); else els.current.delete(id) }
  const depart = (id: string) => { const b = buts.get(id)!; return { transform: poser(corps.current.get(id)?.p ?? b.p), zIndex: b.z } }
  return <div className={s.camera} data-lenis-prevent-touch="">
    <div ref={scene} className={s.scene} role="group" aria-label={fr ? 'Le dépôt : un carton par ligne du fichier. Les flèches changent de carton.' : 'The depot: one box per row of the file. Arrow keys move between boxes.'} onKeyDown={clavier}>
      <div className={s.origine}>
        <Peint sol en={[-1.1, 2.75, 0]} className={s.sol}>{fr ? 'Boutique' : 'Shop'}</Peint>
        <Peint sol en={[-3.9, 2.75, 0]} className={`${s.sol} ${s.etroit}`}>{fr ? 'Mis de côté' : 'Set aside'}</Peint>
        <Peint sol en={[6.4, 2.75, 0]} className={`${s.sol} ${s.etroit}`}>{fr ? 'Absents' : 'Missing'}</Peint>
        <Peint sol en={[-7.1, -2.85, 0]} className={`${s.sol} ${s.long}`}>{fr ? 'Retour à l’expéditeur' : 'Return to sender'}</Peint>
        {RAYONS.map(([, x]) => <Piece key={x} nom="travee" en={[x, FOND, 0]} z={100} />)}
        {RAYONS.map(([, x]) => <Piece key={x} nom="travee-devant" en={[x, FOND, 0]} z={120} />)}
        {[-16.2, -13.2, -10.2, -7.2].map(x => <Piece key={x} nom="tapis" en={[x, 0, 0]} z={200} />)}
        {[-4.2, -1.2, 1.8, 4.8, 7.8, 10.8].map(x => <Piece key={x} nom="rouleaux" en={[x, 0, 0]} z={200} />)}
        <Piece nom="portique-fond" en={[PORTIQUE, 0, 0]} z={210} />
        <Piece nom="portique" en={[PORTIQUE, 0, 0]} z={230} />
        <i className={s.feu} style={{ transform: poser([PORTIQUE, -.6, 2.32]) }} />
        <Peint en={[PORTIQUE - .28, -1.08, 2.04]} z={231} className={s.afficheur}><span ref={afficheur}>{fr ? 'Contrôle' : 'Control'}</span></Peint>
        {PALETTES.map(x => <Piece key={x} nom="palette" en={[x, -2.6, 0]} z={300} />)}
        {r.absents.map(sku => { const a = boutique.find(b => b.sku === sku)!; return <span key={sku} ref={tenir(`A${sku}`)} className={`${s.colis} ${s.fixe}`} style={depart(`A${sku}`)}><Carton i={REPERE.indexOf(sku)} stock={a} lang={lang} /></span> })}
        {lignes.map((l, i) => { const ref = refuses.has(r.sorts[i].route === 'boutique' ? (r.sorts[i] as { c: { sku: string } }).c.sku : '')
          return <button key={i} type="button" ref={tenir(`L${i}`)} className={s.colis} style={depart(`L${i}`)} tabIndex={choisi === i ? 0 : -1} aria-pressed={choisi === i} data-passe=""
            aria-label={`${propre(l.ref) || '?'}, ${l.nom}, ${fr ? 'quantité' : 'quantity'} ${l.qte}. ${phrase(r.sorts[i], lang, ref)}`} onClick={() => choisir(i)}>
            <span className={s.corps}><Carton i={i} ligne={l} sort={r.sorts[i]} refusee={ref} lang={lang} /></span>
          </button> })}
      </div>
    </div>
    <span className="vh">{ui.marqueReel[lang]}</span>
  </div>
}
