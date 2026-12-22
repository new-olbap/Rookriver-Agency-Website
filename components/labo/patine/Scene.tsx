'use client'
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent } from 'react'
import { observerTaille, pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs, type Palier } from '@/lib/prefs'
import type { PropsExperience } from '../types'
import { creer, type Geste, type Moteur, type Outil } from './moteur'
import s from './Scene.module.css'

/** côté long de la simulation, pas d'années par image, définition au plus */
const PALIERS: Record<Palier, [number, number, number]> = { performance: [512, 20, 1], equilibre: [768, 32, 1.5], cinema: [1024, 40, 2] }

/** ce qu'on répond au bouton d'inclinaison */
const DITS = {
  oui: { fr: 'Inclinez le téléphone : la lumière glisse sur le cuivre.', en: 'Tilt the phone: light slides over the copper.' },
  fini: { fr: 'La lumière suit de nouveau votre doigt.', en: 'Light follows your finger again.' },
  refus: { fr: 'Votre téléphone a refusé de donner son inclinaison. Le doigt marche toujours.', en: 'Your phone refused to share its tilt. Your finger still works.' },
  rien: { fr: 'Cet appareil n’indique pas son inclinaison.', en: 'This device does not report its tilt.' },
}

/** ce que l'image montre, pour qui ne la voit pas */
const decrire = (ans: number, en: boolean) => en
  ? `Hammered copper sheet aged ${ans} ${ans === 1 ? 'year' : 'years'}: ${ans < 1 ? 'bare pink metal reflecting a large window' : ans < 9 ? 'reddened metal, browning in the hollows' : ans < 25 ? 'brown metal, first green streaks where the water runs' : ans < 50 ? 'green spreading everywhere, a tower and a river showing through as brown metal' : 'thick green crust, with a tower and a river showing through'}. Below, the wall takes the stains.`
  : `Plaque de cuivre martelée âgée de ${ans} ${ans < 2 ? 'an' : 'ans'} : ${ans < 1 ? 'métal rose et nu où se reflète une grande fenêtre' : ans < 9 ? 'métal rougi, qui brunit dans les creux' : ans < 25 ? 'métal brun, premières coulées vertes là où l’eau passe' : ans < 50 ? 'le vert gagne partout, une tour et une rivière y restent dessinées en brun' : 'épaisse croûte verte, où se lisent une tour et une rivière'}. Dessous, le mur garde les coulures.`

export default function Scene({ valeurs, lang, actif, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null), gestes = useRef<Geste[]>([])
  const reduit = useReduit(), palier = usePrefs(p => p.palier), [version, setVersion] = useState(0), [sans, setSans] = useState(false)
  const v = { annees: Number(valeurs.annees), pluie: Number(valeurs.pluie), sel: Number(valeurs.sel) }, outil = String(valeurs.geste) as Outil
  // ce que la boucle lit sans relancer React
  const m = useRef({ v, avant: 0, retaille: true, facteur: 1, lent: 0, depuis: 0, appui: false, dernier: null as number[] | null, auto: [] as number[][], tel: null as number[] | null })
  useEffect(() => { m.current.v = v; moteur.current?.regler(v); if (reduit) fixe() }, [v.annees, v.pluie, v.sel]) // eslint-disable-line react-hooks/exhaustive-deps

  /** l'atelier efface son titre au premier geste */
  const joue = () => !!cadre.current?.closest('[data-joue]')
  /** mouvement réduit : tout le calcul d'un coup, puis une seule image */
  const fixe = () => { const x = moteur.current; if (!x) return; x.tailler(Math.min(devicePixelRatio, PALIERS[palier][2])); x.finir(); x.cam[2] = joue() ? x.vise : 1; x.dessiner() }

  useEffect(() => {
    const c = toile.current, d = cadre.current; if (!c || !d) return
    const css = getComputedStyle(d).getPropertyValue('--fond').trim(), n = parseInt(/^#[0-9a-f]{6}$/i.test(css) ? css.slice(1) : 'dd8f67', 16)
    // la tôle s'arrête là où commence le titre de l'atelier (ou là où il finit, sur téléphone)
    const telephone = innerWidth <= 860, tete = d.closest('section'), h1 = tete?.querySelector('h1')?.getBoundingClientRect(), mot = tete?.querySelector('header p')?.getBoundingClientRect(), boite = d.getBoundingClientRect()
    const titre = !h1?.height ? (telephone ? 70 : d.clientHeight * .2) : telephone ? h1.bottom - boite.top + 18 : boite.bottom - h1.top + 24
    const x = creer(c, { cote: PALIERS[palier][0], parImage: PALIERS[palier][1], telephone, titre, entete: h1?.height ? 92 : d.clientHeight * .09, approche: !h1?.height ? titre : telephone ? 96 : mot ? boite.bottom - mot.top + 30 : titre, gestes: gestes.current, fond: [n >> 16, n >> 8 & 255, n & 255].map(k => (k / 255) ** 2.2) })
    if (!x) { setSans(true); return }
    moteur.current = x; Object.assign(m.current, { retaille: true, facteur: 1, lent: 0, avant: 0 }); x.regler(m.current.v)
    if (reduit) { x.lum[0] = -.35; x.lum[1] = .3; fixe() }
    // le cadre change de forme : la tôle est recoupée, puis rejoue ses années et vos gestes
    const ro = observerTaille(() => { if (Math.abs(d.clientWidth / Math.max(1, d.clientHeight) / x.ratio - 1) > .03) setVersion(k => k + 1); else if (reduit) fixe(); else m.current.retaille = true })
    ro.observe(d)
    const perdu = (e: Event) => e.preventDefault(), rendu = () => setVersion(k => k + 1)
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu); document.addEventListener('fullscreenchange', rendu)
    return () => { ro.disconnect(); document.removeEventListener('fullscreenchange', rendu); c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); moteur.current = null; x.detruire() }
  }, [palier, version, reduit]) // eslint-disable-line react-hooks/exhaustive-deps

  useImage(cadre, t => {
    const x = moteur.current, e = m.current; if (!x) return
    const dt = Math.min(.25, e.avant ? t - e.avant : .016); e.avant = t
    // plus de 24 ms par image pendant deux secondes : on baisse la définition, jamais sous 70 %
    e.lent = dt > .024 ? e.lent + dt : 0
    if (e.lent > 2 && e.facteur > .7) { e.facteur = Math.max(.7, e.facteur * .85); e.lent = 0; e.retaille = true }
    if (e.retaille) { x.tailler(Math.min(devicePixelRatio, PALIERS[palier][2]) * e.facteur); e.retaille = false }
    const r = cadre.current!.getBoundingClientRect(), [px, py] = e.tel ?? (pointeur.actif ? [(pointeur.x - r.left) / r.width * 2 - 1, 1 - (pointeur.y - r.top) / r.height * 2].map(k => Math.max(-1.2, Math.min(1.2, k))) : [-.45 + .12 * Math.sin(t * .3), .5])
    if (!e.appui) x.cam[2] = suivre(x.cam[2], joue() ? x.vise : 1, 1.7, dt) // jamais pendant un trait
    x.lum[0] = suivre(x.lum[0], px * .62, 2.4, dt); x.lum[1] = suivre(x.lum[1], py * .4 + .12, 2.4, dt)
    x.vue[0] = suivre(x.vue[0], px * .035, 2, dt); x.vue[1] = suivre(x.vue[1], py * .03, 2, dt)
    for (let i = 0; i < Math.ceil(dt * 60) && e.auto.length; i++) x.prolonger(e.auto.shift()!)
    x.tourner(dt); x.dessiner()
  }, actif && !reduit && !sans)

  // l'inclinaison : seulement si on la demande, l'iPhone exige un geste et un accord
  const pencher = useRef((e: DeviceOrientationEvent) => {
    if (e.gamma === null || e.beta === null) return
    const a = (screen.orientation?.angle ?? 0) * Math.PI / 180, x = e.gamma * Math.cos(a) + e.beta * Math.sin(a), y = e.beta * Math.cos(a) - e.gamma * Math.sin(a) // téléphone couché : les axes tournent
    m.current.tel = [Math.max(-1, Math.min(1, x / 28)), Math.max(-1, Math.min(1, (45 - y) / 28))]
  })
  const redresser = () => { removeEventListener('deviceorientation', pencher.current); m.current.tel = null }
  useEffect(() => redresser, [])
  const incliner = async () => {
    if (m.current.tel) { redresser(); return DITS.fini }
    try { if (await (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission?.() === 'denied') return DITS.refus } catch { return DITS.refus }
    addEventListener('deviceorientation', pencher.current)
    for (let i = 0; i < 12 && !m.current.tel; i++) await new Promise(r => setTimeout(r, 100))
    if (m.current.tel) return DITS.oui
    redresser(); return DITS.rien
  }

  const viser = (e: { clientX: number; clientY: number }) => { const r = cadre.current!.getBoundingClientRect(); return moteur.current!.viser(e.clientX - r.left, e.clientY - r.top) }
  const poser = (e: PointerEvent) => {
    if (!moteur.current || e.button) return
    e.currentTarget.setPointerCapture(e.pointerId); m.current.appui = true; m.current.auto = []
    const p = viser(e); moteur.current.commencer(outil, p); moteur.current.prolonger([p[0] + (outil === 'graver' ? .0045 : .013), p[1]])
  }
  const bouger = (e: PointerEvent) => {
    const x = moteur.current; if (!x) return
    const p = viser(e), d = m.current.dernier
    if (m.current.appui) { const tous = e.nativeEvent.getCoalescedEvents?.() ?? []; (tous.length ? tous : [e]).forEach(k => x.prolonger(viser(k))) }
    else if (!reduit && e.pointerType === 'mouse' && outil === 'mouiller' && d && !m.current.auto.length) { const l = Math.hypot(p[0] - d[0], p[1] - d[1]); if (l < .02) return; if (l < .4) x.effleurer(d, p) }
    m.current.dernier = p
  }
  const lever = () => { if (m.current.appui && reduit) fixe(); m.current.appui = false }

  useImperativeHandle(ref, () => ({
    image: async () => moteur.current?.image() ?? null,
    action: cle => {
      if (cle === 'incliner') return incliner()
      const x = moteur.current; if (!x) return
      if (cle === 'neuf') { x.neuve(); if (reduit) fixe() }
      if (cle === 'passer') {
        // le même geste sans la main : une longue vague en travers de la plaque, jamais deux fois la même
        const y = .3 - Math.random() * .45, a = .05 + Math.random() * .09, f = Math.random() * 6, large = Math.min(.62, .42 * x.ratio)
        const pts = Array.from({ length: 64 }, (_, i) => { const t = i / 63 * 2 - 1; return [t * large, y + a * Math.sin(t * 3.4 + f)] })
        x.commencer(outil, pts[0]); if (reduit) { pts.forEach(p => x.prolonger(p)); fixe() } else m.current.auto = pts
      }
    },
  }), [outil, reduit]) // eslint-disable-line react-hooks/exhaustive-deps

  if (sans) return <div className={s.repli} role="img" aria-label={decrire(18, lang === 'en')}><p>{lang === 'en' ? 'This experiment needs your graphics card. Here is the sheet as it looks after eighteen years.' : 'Cette expérience a besoin de la carte graphique. Voici la plaque telle qu’elle est après dix-huit ans.'}</p></div>
  return (
    <div ref={cadre} className={s.cadre} onPointerDown={poser} onPointerMove={bouger} onPointerUp={lever} onPointerCancel={lever} onPointerLeave={() => { m.current.dernier = null }}>
      <canvas ref={toile} role="img" aria-label={decrire(v.annees, lang === 'en')} />
      <div className={s.main} aria-hidden="true" />
    </div>
  )
}
