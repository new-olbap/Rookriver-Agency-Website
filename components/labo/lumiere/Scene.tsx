'use client'
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type PointerEvent } from 'react'
import { lisser, observerTaille, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import type { PropsExperience } from '../types'
import { NX, NY, REGLAGE, lentille, viser } from './calcul'
import { dessinerMot, peindrePlat } from './mot'
import { PAS, creerMoteur, source, viserEau, type Moteur, type Touche, type Vue } from './moteur'
import s from './Scene.module.css'

/** définition au plus, millions de points au plus, largeur de la carte de lumière, de la grille de rayons */
const BUDGET = { performance: [1, .9, 512, 224], equilibre: [1.5, 1.6, 768, 320], cinema: [2, 3.2, 1024, 448] } as const
const SOLS = { chaux: ['de chaux', 'limewashed'], carreaux: ['de carreaux verts', 'green tiled'], ardoise: ['d’ardoise', 'slate'] } as const
const lineaire = (hex: string) => [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })
const FEUILLE = [1.07, .6, .5]

export default function Scene({ valeurs, lang, actif, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null)
  const palier = usePrefs(p => p.palier), webgl = usePrefs(p => p.webgl), reduit = useReduit()
  const [panne, setPanne] = useState(false), [essai, setEssai] = useState(0), plat = !webgl || panne
  const mot = String(valeurs.mot).trim(), profondeur = Number(valeurs.profondeur), soleil = Number(valeurs.soleil), fond = valeurs.fond as keyof typeof SOLS
  const vent = mot ? Number(valeurs.vent) : Math.max(.45, Number(valeurs.vent)) // sans mot : la lumière ordinaire d'un bassin
  const e = useRef({
    t: 4, reste: 0, agite: 6, brasse: 0, vu: '', ech: 1, lent: 0, duree: 0, touches: [] as Touche[],
    de: new Float32Array(NX * NY), a: new Float32Array(NX * NY), h: new Float32Array(NX * NY), melange: 1,
    feuille: { x: FEUILLE[0], y: FEUILLE[1], a: FEUILLE[2], vx: 0, vy: 0, va: 0 }, doigt: null as null | [number, number], appui: false,
  })
  const couleurs = useRef<{ pierre: number[]; accent: number[] }>(null)

  const vue = useCallback((): Vue => {
    const m = e.current, c = cadre.current!, f = m.feuille
    if (!couleurs.current) { const css = getComputedStyle(c), l = (n: string) => lineaire(css.getPropertyValue(n).trim()); couleurs.current = { pierre: l('--fond'), accent: l('--accent') } }
    // le panneau de réglages couvre la droite sauf en plein écran, où il se replie
    const panneau = c.clientWidth > 860 && !c.closest('[data-plein]')?.querySelector('[data-ferme]') ? 370 : 0
    return { t: m.t, vent, profondeur, soleil, sol: Object.keys(SOLS).indexOf(fond), feuille: [f.x, f.y, f.a, .12], panneau, carte: BUDGET[palier][2], rayons: BUDGET[palier][3], ...couleurs.current }
  }, [palier, vent, profondeur, soleil, fond])
  const definition = useCallback(() => {
    const c = cadre.current!, [max, points] = BUDGET[palier], net = palier === 'cinema' ? Math.max(1.5, devicePixelRatio) : devicePixelRatio
    return Math.max(.5, Math.min(net, max, Math.sqrt(points * 1e6 / (c.clientWidth * c.clientHeight))) * e.current.ech)
  }, [palier])

  useEffect(() => {
    if (!webgl) return
    const c = toile.current!, m = e.current
    try { moteur.current = creerMoteur(c) } catch (x) { console.warn(x) }
    if (!moteur.current) { setPanne(true); return }
    // l'arrivée : l'eau vient d'être remuée
    moteur.current.former(m.h); m.vu = ''; m.agite = 6
    for (let i = 0; i < 3; i++) moteur.current.onduler(5, [0, 1, 2, 3].map(j => { const a = i * 4 + j, p: [number, number] = [1.45 * Math.sin(a * 2.4), .85 * Math.sin(a * 1.7 + 1)]; return { a: p, b: p, force: .0065, rayon: .05 + .02 * (a % 3) } }))
    const perdu = (x: Event) => x.preventDefault(), rendu = () => setEssai(n => n + 1)
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu)
    return () => { c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); moteur.current?.detruire(); moteur.current = null }
  }, [webgl, essai])
  useEffect(() => { e.current.ech = 1; e.current.vu = '' }, [palier, essai])

  // une image fixe : mouvement réduit, ou pas de carte graphique
  const figer = useCallback(() => {
    const m = e.current; if (!cadre.current?.clientWidth) return
    if (plat) { if (toile.current) peindrePlat(toile.current, m.a, { vent, profondeur, soleil, fond }) }
    else if (moteur.current) { m.h.set(m.a); m.melange = 1; moteur.current.former(m.h); moteur.current.dessiner(vue(), definition()) }
  }, [plat, vent, profondeur, soleil, fond, vue, definition])
  const fixe = useRef(figer)
  const immobile = plat || reduit
  useEffect(() => { fixe.current = immobile ? figer : () => {} })
  useEffect(() => {
    if (!immobile || !actif) return
    moteur.current?.calmer(); if (plat) { figer(); return }
    const o = observerTaille(figer); o.observe(cadre.current!); return () => o.disconnect()
  }, [immobile, plat, actif, figer, essai])

  // le calcul à l'envers : environ une demi-seconde, dans un ouvrier à part ; changer de mot abandonne le précédent
  useEffect(() => {
    let fini = false, ouvrier: Worker | null = null
    const poser = (h: Float32Array<ArrayBuffer>) => { if (fini) return; const m = e.current; m.de = m.h.slice(); m.a = h; m.melange = 0; m.agite = 8; ouvrier?.terminate(); fixe.current() }
    const f = async () => {
      const famille = getComputedStyle(cadre.current!).getPropertyValue('--affiche') || 'sans-serif'
      await document.fonts.load(`400 200px ${famille}`, mot || 'R').catch(() => {})
      if (fini) return
      const masque = dessinerMot(mot, famille); if (!masque) { poser(new Float32Array(NX * NY)); return }
      const ici = () => poser(lentille(viser(masque)))
      try { ouvrier = new Worker(new URL('./ouvrier.ts', import.meta.url), { type: 'module' }); ouvrier.onmessage = r => poser(r.data); ouvrier.onerror = ici; ouvrier.postMessage(masque) } catch { ici() }
    }
    f(); return () => { fini = true; ouvrier?.terminate() }
  }, [mot])

  const toucher = (a: [number, number], b: [number, number], force: number, rayon = .055) => {
    const m = e.current, f = m.feuille; m.touches.push({ a, b, force, rayon }); m.agite = 9
    const dx = f.x - b[0], dy = f.y - b[1], k = Math.exp(-(dx * dx + dy * dy) / .05) * force * 26; f.vx += dx * k * 2 + (b[0] - a[0]) * k * 4; f.vy += dy * k * 2 + (b[1] - a[1]) * k * 4; f.va += (dx * (b[1] - a[1]) - dy * (b[0] - a[0]) + .02 * Math.sin(m.t * 9)) * k * 30
  }
  /** un grand coup de main dans l'eau, u de 0 à 1 */
  const chemin = (u: number): [number, number] => [-1.15 + 2.2 * u, .1 + .42 * Math.sin(u * 8.5)]

  useImage(cadre, (_, dt) => {
    const m = e.current, g = moteur.current, c = cadre.current!; if (!g) return
    if (m.brasse > 0) { const u = 1 - m.brasse / .7; m.brasse -= dt; toucher(chemin(u), chemin(Math.min(1, u + dt / .7)), .014, .065) }
    if (m.melange < 1) { m.melange = Math.min(1, m.melange + dt / .9); const k = lisser(0, 1, m.melange); for (let i = 0; i < m.h.length; i++) m.h[i] = m.de[i] + (m.a[i] - m.de[i]) * k; g.former(m.h) }
    m.t += dt; m.agite -= dt
    const f = m.feuille, pousse = .05 * vent
    f.vx += ((FEUILLE[0] - f.x) * .5 + pousse * Math.sin(m.t * .9) - f.vx * 1.3) * dt; f.vy += ((FEUILLE[1] - f.y) * .5 + pousse * Math.cos(m.t * .7) - f.vy * 1.3) * dt; f.va += ((FEUILLE[2] - f.a) * .25 + pousse * Math.sin(m.t * .5) - f.va * 1.1) * dt
    f.x = Math.min(1.46, Math.max(-1.46, f.x + f.vx * dt)); f.y = Math.min(.86, Math.max(-.86, f.y + f.vy * dt)); f.a += f.va * dt
    const w = vue(), cle = [w.panneau, vent, profondeur, soleil, fond, m.ech, c.clientWidth, c.clientHeight].join()
    if (cle === m.vu && !vent && m.agite < 0) return // eau immobile : la carte graphique se repose
    m.vu = cle; m.reste += dt; const pas = Math.min(7, Math.max(m.touches.length ? 1 : 0, Math.floor(m.reste / PAS))); m.reste = Math.max(0, Math.min(PAS, m.reste - pas * PAS))
    g.onduler(pas, m.touches.splice(0, 4)); g.dessiner(w, definition())
    // plus de 24 ms par image pendant deux secondes : moins de points, jamais moins de la moitié
    m.duree += dt; m.lent += (dt - m.lent) * .05
    if (m.duree > 2) { if (m.lent > .024 && m.ech > .5) m.ech = Math.max(.5, m.ech * .8); m.duree = 0 }
  }, actif && !immobile)

  const retour = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(retour.current), [])
  const agiter = () => {
    jouer('vague')
    if (!immobile) { e.current.brasse = .7; return }
    // image fixe : l'eau remuée, puis l'eau calme quatre secondes plus tard
    const calme = () => { clearTimeout(retour.current); retour.current = setTimeout(() => { moteur.current?.calmer(); fixe.current() }, 4000) }
    if (plat) { if (toile.current) peindrePlat(toile.current, e.current.a, { vent: 1.4, profondeur, soleil, fond }); calme(); return }
    const g = moteur.current; if (!g) return
    for (let i = 0; i < 12; i++) g.onduler(5, [{ a: chemin(i / 12), b: chemin((i + 1) / 12), force: .012, rayon: .07 }])
    figer(); calme()
  }
  useImperativeHandle(ref, () => ({
    image: async () => plat ? new Promise(ok => toile.current ? toile.current.toBlob(ok, 'image/png') : ok(null)) : moteur.current && cadre.current?.clientWidth ? moteur.current.image(vue(), definition()) : null,
    action: c => { if (c === 'agiter') agiter() },
  }))

  /** la main remue l'eau où elle est, et aussi là où passe la lumière qu'elle montre : le mot se défait sous le doigt */
  const remuer = (a: [number, number], b: [number, number], force: number, rayon: number) => { const v = vue(); toucher(a, b, force, rayon); toucher(source(v, a), source(v, b), force * .8, rayon) }
  const point = (p: PointerEvent) => { const b = toile.current!.getBoundingClientRect(); return viserEau(vue(), b.width, b.height, p.clientX - b.left, p.clientY - b.top) }
  const bas = (p: PointerEvent) => {
    if (!p.isPrimary) return; const q = point(p), m = e.current; m.appui = true; m.doigt = q; if (!q) return
    if (p.pointerType === 'mouse') toile.current!.setPointerCapture(p.pointerId)
    if (reduit) { agiter(); return }
    remuer(q, q, .02, .05); jouer('goutte', q[0])
  }
  const bouge = (p: PointerEvent) => {
    if (!p.isPrimary || reduit) return; const m = e.current, q = point(p), a = m.doigt; m.doigt = q; if (!q || !a) return
    // la souris qui passe effleure l'eau ; le bouton enfoncé, ou le doigt, la remue
    const d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d > .002) remuer(a, q, m.appui ? Math.min(.02, d * .6) : Math.min(.006, d * .08), m.appui ? .06 : .045)
  }
  const haut = () => { e.current.appui = false; e.current.doigt = null }

  const fr = lang === 'fr', n = (x: number) => x.toLocaleString(lang), lisible = Math.abs(profondeur - REGLAGE.profondeur) < .22 && Math.abs(soleil - REGLAGE.soleil) < 9 && vent < .42
  const etiquette = (fr ? `Bassin de pierre en plein soleil, fond ${SOLS[fond][0]}, ${n(profondeur)} m d’eau, une feuille qui flotte. ` : `Stone pool in full sun, ${SOLS[fond][1]} floor, ${n(profondeur)} m of water, a floating leaf. `)
    + (!mot ? (fr ? 'La lumière dessine un filet mouvant au fond.' : 'Light draws a shifting net on the floor.') : lisible ? (fr ? `Au fond, la lumière écrit « ${mot} ».` : `On the floor, light writes “${mot}”.`) : (fr ? `La lumière du mot « ${mot} » est défaite : l’eau est calculée pour 1 m de profondeur, un soleil à 72° et peu de vent.` : `The light of the word “${mot}” has come apart: the water is worked out for a depth of 1 m, a sun at 72° and little wind.`))
  if (plat) return <div ref={cadre} className={`${s.scene} ${s.repli}`}>
    <canvas key="plat" ref={toile} role="img" aria-label={etiquette} />
    <p>{fr ? 'Sans carte graphique, voici le bassin vu d’aplomb et à l’arrêt. Les rayons, eux, sont bien calculés.' : 'Without a graphics card, here is the pool from above, standing still. The rays are still computed.'}</p>
  </div>
  return <div ref={cadre} className={s.scene}>
    <canvas key="relief" ref={toile} role="img" aria-label={etiquette} data-curseur={fr ? 'Agiter' : 'Stir'} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} onPointerLeave={haut} />
  </div>
}
