'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Scene } from '@/components/scene/Scene'
import { cadrer, meler, type Plan } from '@/components/tour/cadrage'
import { Ciel } from '@/components/tour/Ciel'
import { Couronne, poserCouronne } from '@/components/tour/Couronne'
import { texteEcran } from '@/components/tour/ecran'
import { creerEtat } from '@/components/tour/etat'
import { habiller } from '@/components/tour/habiller'
import { Lac, Rides } from '@/components/tour/Lac'
import { Patine } from '@/components/tour/patine'
import { Tour } from '@/components/tour/Tour'
import { borner, lisser, melanger, observerTaille, pointeur, suivre } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Freux } from './Freux'
import { BESOIN, ETROIT, etroit, FIN, LARGE, MOYEN, paraitre, planDe, type Horloge } from './plans'

type Textes = Record<'debout' | 'dansLeau' | 'rook' | 'river', RefObject<HTMLElement | null>>
type Props = { horloge: RefObject<Horloge>; cadre: RefObject<HTMLElement | null>; textes: Textes; fini: () => void }

function Realisateur({ horloge, cadre, textes, fini, etat, rides }: Props & { etat: ReturnType<typeof creerEtat>; rides: Rides }) {
  const { size, gl } = useThree()
  const m = useRef({ px: 0, py: 0, son: 0, fini: false, p: null as Plan | null, mot: 0, force: 0, tourne: 0, vitesse: 0, prise: false, sy: 9 })
  const texte = useMemo(() => texteEcran(), [])
  /** 0 : l'accroche et sa réponse dans l'eau. 1 et 2 : le mot géant, dont le lac montre le reflet. */
  const tracer = useMemo(() => async (mot: number) => {
    const c = cadre.current; if (!c) return
    await texte.tracer(c, [null, textes.rook, textes.river][mot]?.current ?? null, mot ? null : textes.dansLeau.current)
    etat.u.uAncre.value = 1 - parseFloat(getComputedStyle(c).getPropertyValue('--horizon')) / 100
  }, [texte, cadre, textes, etat])
  useEffect(() => {
    etat.u.uPhrase.value = texte.tex
    const f = () => tracer(m.current.mot), ro = observerTaille(f)
    f(); if (cadre.current) ro.observe(cadre.current)
    return () => { ro.disconnect(); texte.detruire() }
  }, [texte, etat, cadre, tracer, size])

  // tirer sur la toile fait pivoter la tour ; relâchée, elle revient d'elle-même
  useEffect(() => {
    const el = gl.domElement, k = m.current; let x = 0
    const bas = (e: PointerEvent) => { k.prise = true; x = e.clientX }, haut = () => { k.prise = false }
    const va = (e: PointerEvent) => { if (!k.prise) return; const d = (e.clientX - x) * .006; x = e.clientX; k.tourne += d; k.vitesse = d * 40 }
    el.addEventListener('pointerdown', bas); addEventListener('pointermove', va); addEventListener('pointerup', haut); addEventListener('pointercancel', haut)
    return () => { el.removeEventListener('pointerdown', bas); removeEventListener('pointermove', va); removeEventListener('pointerup', haut); removeEventListener('pointercancel', haut) }
  }, [gl])

  useFrame(({ camera }, dt) => {
    const h = horloge.current, u = etat.u, T = h.t, k = m.current, s = Math.max(0, h.s), net = usePrefs.getState().reduit
    if (h.marche) h.t = Math.min(FIN + 9, T + Math.min(dt, h.vitesse > 1 ? .5 : .05) * h.vitesse) // passer l'ouverture prend moins d'une seconde, même sur une machine lente
    const V = etroit(size.width, size.height) ? ETROIT : size.width < size.height * 1.5 ? MOYEN : LARGE

    // 1. l'éclaboussure, ralentie à son sommet, puis la même eau prend la forme du rempart
    u.uEclat.value = T > 0 && T < 2.65 ? 1 : 0
    const tau = T < .62 ? T : .62 + (T - .62) * .34
    poserCouronne(etat, tau, lisser(.95, 1.75, T))
    // 2. le cuivre monte dans l'eau comme dans un moule
    const coule = lisser(1.7, 2.6, T)
    u.uFront.value = T >= 2.65 ? 99 : 7.05 + coule * 2.2
    u.uChaud.value = lisser(1.6, 1.85, T) * (1 - lisser(2.5, 4.2, T))
    if (T < 1.6) u.uFront.value = 0
    // 3. le lac descend, la tour apparaît, l'eau ruisselle ; ensuite le défilement tient la caméra
    const d = lisser(0, 1, borner((T - 2.35) / 2.5) ** .82), but = planDe(V, s, h.i), libre = d === 1
    const vise = libre ? but : meler(V.goutte, but, d), p = (k.p ??= { ...vise }), v = net ? 1e3 : !libre ? 1e3 : s < BESOIN - .25 ? 9 : 2.6
    for (const c in p) p[c as keyof Plan] = suivre(p[c as keyof Plan], vise[c as keyof Plan], v, Math.min(dt, .1))
    u.uNiveau.value = p.niveau; u.uTrouble.value = melanger(7, .75, lisser(2.3, 3.4, T)); u.uMouille.value = T < 2.6 ? 1 : 1 - lisser(4.6, 13, T)
    // 4. l'eau répond ; quand on s'en va, la phrase se dissout et les mots géants se reflètent
    const mot = h.pose ? 1 : s < 1.3 ? 0 : 2
    if (mot !== k.mot) { k.mot = mot; k.force = 0; tracer(mot) }
    u.uPhraseForce.value = mot ? 0 : lisser(3.9, 5.2, T) * (1 - lisser(.04, .42, s)); u.uTremble.value = 1 + 7 * (1 - lisser(3.9, 5.6, T)) + s * 16
    k.force = suivre(k.force, net ? mot && paraitre(mot - 1, s) : mot === 1 ? lisser(1.05, 1.2, s) * (1 - lisser(1.62, 1.75, s)) : 0, 6, dt); u.uMot.value = k.force * (V === ETROIT ? .4 : .55); u.uHorizonY.value = (1 + p.sy) / 2
    if (Math.abs(p.sy - k.sy) > .001) { k.sy = p.sy; cadre.current?.style.setProperty('--horizon', `${((1 - p.sy) * 50).toFixed(2)}svh`) } // le ciel et les mots restent posés sur la ligne d'eau
    if (k.son < 1 && T > 0) { k.son = 1; jouer('goutte'); rides.toucher(0, 0, .5, 3) }
    if (k.son < 2 && T > 1.7) { k.son = 2; jouer('cuivre') }
    if (k.son < 3 && T > 2.4) { k.son = 3; jouer('vague') }
    if (T > 2.3 && T < 4.8) { rides.vie = 6; const a = T * 9; rides.toucher(Math.cos(a) * 2.6, Math.sin(a) * 2.6, .028, 2) }
    if (!k.fini && T >= FIN) { k.fini = true; fini() }
    // 5. l'étage du problème choisi s'ouvre, les autres se referment
    for (let i = 0; i < 4; i++) etat.ouverture[i] = suivre(etat.ouverture[i], s > BESOIN - .3 && h.i === i ? 1.6 : 0, net ? 1e3 : 3.4, Math.min(dt, .1))

    if (!k.prise) { k.tourne = suivre(k.tourne + k.vitesse * dt, 0, .5, dt); k.vitesse = suivre(k.vitesse, 0, 2.4, dt) }
    k.px = suivre(k.px, pointeur.nx, 2.2, dt); k.py = suivre(k.py, pointeur.ny, 2.2, dt)
    const f = d * p.z / 25.5
    etat.tour = p.tour + k.tourne; cadrer(camera, p, net ? 0 : k.px * 1.1 * f, net ? 0 : k.py * .35 * f)
  }, -2)
  return null
}

export default function Monde({ quandPrete, ...p }: Props & { quandPrete: () => void }) {
  const etat = useMemo(() => habiller(creerEtat()), []), rides = useMemo(() => new Rides(), []), patine = useMemo(() => new Patine(), [])
  const palier = usePrefs(p => p.palier), ombres = palier === 'cinema' ? 2048 : palier === 'equilibre' ? 1024 : 0
  return (
    <Scene toujours quandPrete={quandPrete} shadows={ombres ? { type: 1 } : false}>
      <Realisateur {...p} etat={etat} rides={rides} />
      <Ciel etat={etat} ombres={ombres} />
      <Tour etat={etat} patine={patine} ombres={ombres > 0} />
      <Freux etat={etat} arrivee={() => lisser(4.1, 7.6, p.horloge.current.t)} />
      <Lac etat={etat} rides={rides} reflet={palier === 'cinema' ? .75 : palier === 'equilibre' ? .5 : .3} />
      <Couronne etat={etat} />
    </Scene>
  )
}
