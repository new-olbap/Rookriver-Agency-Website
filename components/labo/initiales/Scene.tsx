'use client'
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type PointerEvent } from 'react'
import { borner, lisser, suivre, useImage, useReduit } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import type { Lang } from '@/lib/i18n'
import type { PropsExperience } from '../types'
import { brut, champ, flottant, mailler, stl, trous, type Champ } from './champ'
import { creerMoteur, dessiner, reprises, type Moteur, type Vue } from './moteur'
import s from './Scene.module.css'

/** définition au plus, millions de points au plus */
const DEFINITION = { performance: [1, .8], equilibre: [1.5, 1.5], cinema: [2, 2.6] } as const
const MATIERES = ['pierre', 'cuivre', 'eau'], NOMS = { fr: ['de pierre', 'de cuivre', 'd’eau'], en: ['stone', 'copper', 'water'] }

/** Ce qui empêche la paire de tenir, dit avec un remède. */
function verdict(a: string, b: string, A: Champ, B: Champ, lang: Lang) {
  const fr = lang === 'fr', [ta, tb] = trous(A, B), x = ta > tb ? a : b, y = ta > tb ? b : a
  if (Math.max(ta, tb) > .02) {
    if (/^[ij]$/.test(x)) return fr ? `Le point du ${x} flotterait : essayez une majuscule.` : `The dot of the ${x} would float: try a capital.`
    if (x.normalize('NFD').length > 1) return fr ? `L’accent de « ${x} » flotterait : essayez sans accent.` : `The accent on “${x}” would float: try it without.`
    return fr ? `« ${x} » laisse un vide : « ${y} » sera coupé à cette hauteur. Essayez une lettre d’un seul tenant.` : `“${x}” leaves a gap: “${y}” will be cut at that height. Try a letter in one piece.`
  }
  if (flottant(A, B) > .004) return fr ? `Entre « ${a} » et « ${b} », un morceau ne touche plus le reste : il tomberait à l’impression.` : `Between “${a}” and “${b}”, one piece no longer touches the rest: it would fall off when printed.`
  return ''
}

export default function Scene({ valeurs, lang, actif, changer, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null)
  const palier = usePrefs(p => p.palier), webgl = usePrefs(p => p.webgl), reduit = useReduit()
  const [panne, setPanne] = useState(false), [essai, setEssai] = useState(0), [mot, setMot] = useState('')
  const a = String(valeurs.a).trim(), b = String(valeurs.b).trim(), usure = Number(valeurs.usure), angle = Number(valeurs.angle), matiere = Math.max(0, MATIERES.indexOf(String(valeurs.matiere)))
  const plein = useMemo(() => brut(), [])
  const e = useRef({ champs: [plein, plein] as [Champ, Champ], signes: ['', ''], prets: 0, ang: 4, vit: 0, cible: angle, tenu: false, t: 0, fonte: [1, 1] as [number, number], usure, de: matiere, vers: matiere, front: 2, temps: 0, panneau: -1, vu: '', n: 0, ech: 1, lent: 0, duree: 0, geste: null as null | { x: number; y: number; depart: number; glisse: boolean } })
  const reglages = useRef({ usure, lang, a, b }); useEffect(() => { reglages.current = { usure, lang, a, b } })

  useEffect(() => {
    if (!webgl) return
    const c = toile.current!, css = getComputedStyle(c), m = e.current
    try { moteur.current = creerMoteur(c, { fond: css.getPropertyValue('--fond'), accent: css.getPropertyValue('--accent') }, ...m.champs) } catch (x) { console.warn(x) }
    if (!moteur.current) { setPanne(true); return }
    m.vu = ''
    const perdu = (x: Event) => x.preventDefault(), rendu = () => setEssai(n => n + 1)
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu)
    return () => { c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); moteur.current?.detruire(); moteur.current = null }
  }, [webgl, essai])

  // une lettre change : son champ est recalculé, puis la matière fond de l'une à l'autre ; sans lettre, le côté reste plein
  useEffect(() => {
    let vivant = true; const m = e.current, famille = getComputedStyle(cadre.current!).getPropertyValue('--affiche')
    Promise.all([a, b].map(async (x, i) => { if (m.signes[i] === x && m.prets) return null; const c = x ? await dessiner(x, famille) : null; return c ? champ(c) : plein })).then(r => {
      if (!vivant) return
      r.forEach((c, i) => { if (!c) return; moteur.current?.changer(i, c, m.fonte[i]); m.champs[i] = c; m.fonte[i] = 0; m.signes[i] = [a, b][i] })
      if (m.prets && r.some(Boolean)) jouer('pierre'); m.prets++
      setMot(!a || !b ? (lang === 'fr' ? 'Il manque une lettre : ce côté reste un bloc brut.' : 'One letter is missing: that side stays a raw block.') : verdict(a, b, ...m.champs, lang))
    })
    return () => { vivant = false }
  }, [a, b, lang, plein])
  useEffect(() => { e.current.cible = angle; e.current.tenu = false }, [angle])
  useEffect(() => { const m = e.current; if (m.vers === matiere) return; m.de = m.vers; m.vers = matiere; m.front = -.12 }, [matiere])
  useEffect(() => { e.current.ech = 1; e.current.vu = '' }, [palier])

  const vue = (): Vue => {
    const m = e.current, l = (x: number, y: number) => lisser(x, y, m.t)
    return { angle: m.ang, panneau: m.panneau, lampes: [l(.05, .7), l(.5, 1.2), .35 + .65 * l(0, 1.2)], usure: m.usure, fonte: m.fonte.map(x => lisser(0, 1, x)) as [number, number], matiere: [m.de, m.vers, m.front], temps: m.temps, palier }
  }
  useImage(cadre, (_, dt) => {
    const m = e.current, g = moteur.current, c = cadre.current!; if (!g || !c.clientWidth || !m.prets) return
    const pan = c.clientWidth > 860 && !c.closest('section')?.querySelector('[data-ferme]') ? 350 : 0; m.panneau = m.panneau < 0 || reduit || Math.abs(pan - m.panneau) < .5 ? pan : suivre(m.panneau, pan, 7, dt)
    if (reduit) { m.t = 9; m.fonte = [1, 1]; m.front = 2; m.usure = usure; m.ang = m.cible; m.vit = 0 }
    else {
      m.t += dt; m.usure = Math.abs(usure - m.usure) < .002 ? usure : suivre(m.usure, usure, 9, dt)
      // la première fonte sort les lettres du bloc brut
      m.fonte = m.fonte.map(x => Math.min(1, x + dt / (m.prets < 2 ? 1.5 : .8))) as [number, number]; if (m.front < 1.1) m.front = m.front > 1.06 ? 2 : m.front + dt * 1.5
      // un seul ressort, amorti juste ce qu'il faut : il suit la main, porte l'élan et s'arrête sur les faces
      const w = m.tenu ? 20 : m.t < 2 ? 2.6 : 5.5; for (let i = 0; i < 4; i++) { m.vit += (w * w * (m.cible - m.ang) - 2 * w * m.vit) * dt / 4; m.ang += m.vit * dt / 4 }
      if (Math.abs(m.cible - m.ang) < .02 && Math.abs(m.vit) < .05) { m.ang = m.cible; m.vit = 0 }
    }
    const eau = !reduit && (m.vers === 2 || (m.front < 2 && m.de === 2)); if (eau) m.temps += dt
    const v = vue(), cle = [v.angle.toFixed(3), v.panneau.toFixed(1), v.lampes, v.usure.toFixed(4), v.fonte, m.de, m.vers, m.front.toFixed(3), palier, m.ech, c.clientWidth, c.clientHeight, m.prets].join('|'), bouge = cle !== m.vu
    m.vu = cle; m.n = bouge ? 0 : m.n + 1
    if (m.n > reprises(palier) && !eau) return // plus rien ne bouge et l'image est lisse : la carte graphique se repose
    const [max, points] = DEFINITION[palier], def = Math.min(palier === 'cinema' ? Math.max(1.25, devicePixelRatio) : devicePixelRatio, max, Math.sqrt(points * 1e6 / (c.clientWidth * c.clientHeight))) * m.ech
    // en mouvement, deux ou trois images se fondent ; à l'arrêt, la moyenne de toutes lisse les arêtes
    g.dessiner(v, def, bouge ? .6 : eau ? Math.max(.14, 1 / m.n) : 1 / m.n)
    // plus de 24 ms par image pendant deux secondes : moins de points, jamais moins de la moitié
    m.duree += dt; m.lent += (dt - m.lent) * .05; if (m.duree > 2) { if (m.lent > .024 && m.ech > .5) m.ech = Math.max(.5, m.ech * .8); m.duree = 0 }
  }, actif && webgl && !panne)

  // l'atelier relit fichier à chaque nouvelle poignée : elle doit rester la même
  const poignee = useRef(vue); useEffect(() => { poignee.current = vue })
  useImperativeHandle(ref, () => ({
    image: async () => moteur.current && cadre.current?.clientWidth ? moteur.current.image(poignee.current()) : null,
    fichier: { nom: { fr: 'Fichier 3D (STL)', en: '3D file (STL)' }, extension: 'stl', creer: async () => new Blob([stl(mailler(...e.current.champs, reglages.current.usure))], { type: 'model/stl' }) },
  }), [])

  const bas = (p: PointerEvent) => { if (p.isPrimary) e.current.geste = { x: p.clientX, y: p.clientY, depart: e.current.ang, glisse: false } }
  const bouge = (p: PointerEvent) => {
    const m = e.current, g = m.geste; if (!g || !p.isPrimary) return
    const dx = p.clientX - g.x; if (!g.glisse) { if (Math.abs(dx) < 5) return; g.glisse = true; m.tenu = true; toile.current!.setPointerCapture(p.pointerId) }
    const x = g.depart - dx * 90 / borner(cadre.current!.clientWidth * .6, 190, 440); m.cible = x < 0 ? Math.max(-4, x * .12) : x > 90 ? Math.min(94, 90 + (x - 90) * .12) : x
  }
  const haut = () => {
    const m = e.current, g = m.geste; m.geste = null; if (!g?.glisse) return
    // l'élan dit où le bloc s'arrêterait ; près d'une face, il s'y cale
    const x = m.ang + m.vit * .22; m.cible = Math.round(x < 17 ? 0 : x > 73 ? 90 : x); m.tenu = false; changer('angle', m.cible)
  }

  if (!webgl || panne) return <div ref={cadre} className={`${s.scene} ${s.repli}`}>
    <b>{a || 'R'}</b><b>{b || '&'}</b>
    <p className={s.note} role="status">{lang === 'fr' ? 'Cette expérience a besoin de la carte graphique. Le fichier 3D, lui, se calcule quand même.' : 'This experiment needs the graphics card. The 3D file can still be made.'} {mot}</p>
  </div>
  const fr = lang === 'fr', ici = angle, A = a ? `« ${a} »` : 'un bloc brut', B = b ? `« ${b} »` : 'un bloc brut', EA = a ? `“${a}”` : 'a raw block', EB = b ? `“${b}”` : 'a raw block'
  return <div ref={cadre} className={s.scene}>
    <canvas ref={toile} role="img" data-curseur={fr ? 'Tourner' : 'Turn'} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut}
      aria-label={fr ? `Bloc ${NOMS.fr[matiere]} posé dans l’angle de deux murs verts. ${ici < 12 ? `Vu de face, il se lit ${A}.` : ici > 78 ? `Vu de côté, il se lit ${B}.` : `Vu à ${ici} degrés, entre ses deux faces : son ombre dessine ${A} sur le mur du fond et ${B} sur le mur de gauche.`}` : `A ${NOMS.en[matiere]} block in the corner of two green walls. ${ici < 12 ? `Seen from the front, it reads ${EA}.` : ici > 78 ? `Seen from the side, it reads ${EB}.` : `Seen at ${ici} degrees, between its two faces: its shadow draws ${EA} on the back wall and ${EB} on the left wall.`}`} />
    <p className={s.note} role="status">{mot}</p>
  </div>
}
