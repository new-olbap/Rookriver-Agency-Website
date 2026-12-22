'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { TOUR } from '@/content/marque'
import { plein } from '@/lib/gl'
import { borner, melanger, pointeur, reveiller, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { FRAG } from './nuanceur'
import { Onde2D } from './onde2d'
import s from './Conversation.module.css'

export type Phase = 'ecrit' | 'envoi' | 'trouble' | 'livre'
/** Une goutte part de l'endroit touché, en pixels d'écran. */
export type Chute = { x: number; y: number }
type Etat = { m: ReturnType<typeof plein>; ctx: CanvasRenderingContext2D | null; image: ImageData | null; eau: Onde2D; hauteurs: WebGLTexture | null; silhouette: WebGLTexture | null; pas: number; w: number; h: number; assises: Float32Array; zones: Float32Array; x: number; y: number; R: number; octo: number; leve: number; chute: (Chute & { t: number; grande: boolean }) | null; coups: { x: number; y: number; t: number; f: number }[]; acc: number; battement: number; livre: number; mx: number; my: number; px: number; py: number }

/** la loi de la tour : ligne droite, arrêt net */
const net = (t: number) => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2
const INTERIEUR = .79, MARGE_LETTRE = .67

/** L'étang. Chaque réponse y tombe comme une goutte et pose une assise ; l'envoi réussi dresse la tour. */
export function Bassin({ faits, total, phase, gouttes, scene }: { faits: number; total: number; phase: Phase; gouttes: RefObject<Chute[]>; scene: RefObject<HTMLElement | null> }) {
  const boite = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), etat = useRef<Etat>(null), sale = useRef(true)
  const { reduit, pret, webgl } = usePrefs()

  useEffect(() => {
    if (!pret) return
    // une toile neuve à chaque montage : un contexte rendu par `detruire` ne se rouvre pas
    const c = document.createElement('canvas'); c.className = s.toile; toile.current = c; boite.current!.replaceChildren(c)
    const m = webgl ? plein(c, FRAG, { alpha: false }) : null, ctx = m ? null : c.getContext('2d')
    if (!m && !ctx) return
    let silhouette = null
    if (m) {
      const d = document.createElement('canvas'); d.width = 128; d.height = 256
      const x = d.getContext('2d')!; x.scale(128 / 50, 256 / 82); x.translate(-6, -9); x.fill(new Path2D(TOUR)); silhouette = m.texture(d)
    }
    etat.current = { m, ctx, image: null, eau: new Onde2D(4, 4), hauteurs: m && m.gl.createTexture(), silhouette, pas: 5, w: 0, h: 0, assises: new Float32Array(32), zones: new Float32Array(8), x: 0, y: 0, R: 0, octo: 0, leve: 0, chute: null, coups: [], acc: 0, battement: .5, livre: 0, mx: 0, my: 0, px: 0, py: 0 }
    return () => { m?.detruire(); c.remove(); toile.current = null; etat.current = null }
  }, [pret, webgl])
  useEffect(() => { sale.current = true; reveiller() }, [faits, total, phase, reduit, pret, webgl]) // la réponse du serveur arrive sans geste : la boucle peut dormir
  useEffect(() => { const f = () => { sale.current = true }; addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])

  useImage(boite, (t, dt) => {
    const e = etat.current, c = toile.current, racine = scene.current
    if (!e || !c || !racine || (reduit && !sale.current)) return false
    sale.current = false
    const b = c.getBoundingClientRect(), { width: w, height: h } = b, etroit = w < 860
    if (w !== e.w || h !== e.h) {
      e.w = w; e.h = h; e.pas = Math.max(4, Math.sqrt(w * h / 62e3)); e.eau = new Onde2D(Math.ceil(w / e.pas) + 1, Math.ceil(h / e.pas) + 1); e.R = 0
    }
    const tomber = (x: number, y: number, f: number) => e.coups.push({ x, y, t, f }, { x, y, t: t + .15, f: -f * .8 }, { x, y, t: t + .31, f: f * .5 })

    // où se tient la tour : autour de la lettre sur grand écran, sous le pouce au téléphone, au large une fois la lettre partie
    const livre = phase === 'livre', ancre = racine.querySelector(`[data-ancre=${etroit ? 'etroit' : 'large'}]`)?.getBoundingClientRect()
    let bx = e.x, by = e.y, bR = e.R || 1
    if (livre) { bx = w * (etroit ? .36 : .67); by = h * (etroit ? .27 : .38); bR = etroit ? w * .155 : Math.min(w * .092, h * .15) }
    else if (ancre) { bx = ancre.left + ancre.width / 2 - b.left; by = ancre.top + ancre.height / 2 - b.top; bR = etroit ? Math.min(w * .195, 117) : Math.max(ancre.width / 2 / MARGE_LETTRE, Math.min(Math.hypot(ancre.width, ancre.height) * .49, h * .48, h * .51 - 72, w * .265)) } // le mur grandit avec la lettre
    if (reduit || !e.R || (!livre && !e.livre)) { e.x = bx; e.y = by; e.R = bR }
    else { e.x = suivre(e.x, bx, 2.6, dt); e.y = suivre(e.y, by, 2.6, dt); e.R = Math.exp(suivre(Math.log(e.R), Math.log(bR), 2.6, dt)) }
    const { x: cx, y: cy, R } = e

    // les assises : de l'intérieur du mur vers le bord, rondes d'abord, puis taillées à huit pans
    const part = borner(faits / Math.max(1, total)), rmin = etroit && !livre ? .64 : INTERIEUR
    e.octo = reduit ? +(phase !== 'trouble' && part > .5) : suivre(e.octo, phase === 'trouble' ? 0 : borner((part - .45) / .5), 1.4, dt)
    for (let i = 0; i < 8; i++) {
      const oui = +(i < Math.round(part * Math.min(8, total)) && total > 0), k = i * 4, but = melanger(rmin, 1, i / Math.max(1, Math.min(8, total) - 1))
      if (!oui && e.assises[k + 1] < .02) e.assises[k] = 0
      e.assises[k] = reduit ? but : suivre(e.assises[k], but, 1.7, dt)
      // ce qui reste à bâtir se devine : un tracé pâle, comme au sol d'un chantier
      const vise = oui || (faits < total && i < total ? .24 : 0)
      e.assises[k + 1] = reduit ? vise : suivre(e.assises[k + 1], vise, oui ? 2.2 : 3, dt); e.assises[k + 2] = e.octo
    }

    // l'envoi : l'eau bat comme un cœur ; la réussite : on prend de la hauteur, une dernière goutte tombe, la tour se dresse
    const demandes = gouttes.current.splice(0)
    if (!reduit) {
      if (demandes.length) e.chute = { ...demandes.at(-1)!, t: 0, grande: false }
      if (phase === 'envoi' && (e.battement -= dt) < 0) { e.battement = .95; tomber(cx, cy, .55) }
      if (phase === 'trouble' && (e.battement -= dt) < 0) { e.battement = 2.6 + Math.random() * 2; tomber(cx + (Math.random() - .5) * R * 1.6, cy + (Math.random() - .5) * R * 1.6, .3) }
      // tant que personne n'a répondu, une goutte tombe de temps en temps : c'est là que ça se passe
      if (phase === 'ecrit' && !faits && total && (e.battement -= dt) < 0) { e.battement = 5.5; tomber(cx, cy, 1.1) }
      const av = e.livre; e.livre = livre ? e.livre + dt : 0
      if (av < 1.05 && e.livre >= 1.05) e.chute = { x: b.left + cx, y: b.top + cy, t: 0, grande: true }
    } else { e.livre = +livre; e.chute = null }
    const chute = e.chute, D = chute?.grande ? .62 : .46
    let goutte = [0, 0, 1, 0]
    if (chute) {
      chute.t += dt; const u = borner(chute.t / D), v = u * u
      goutte = [melanger(chute.x - b.left, cx, 1 - (1 - u) ** 2), melanger(chute.y - b.top, cy, 1 - (1 - u) ** 2), melanger(chute.grande ? R * 1.5 : 30, chute.grande ? 14 : 5, v), chute.grande ? borner(u * 5) : 1]
      if (u >= 1) {
        tomber(cx, cy, chute.grande ? 2.4 : 1.25); jouer(chute.grande ? 'vague' : 'goutte', cx / w * 2 - 1)
        if (chute.grande) { e.livre = 2; for (let i = 0; i < 16; i++) tomber(cx + Math.cos(i * Math.PI / 8) * R, cy + Math.sin(i * Math.PI / 8) * R, .5) }
        e.chute = null
      }
    }
    const dresse = livre && (reduit || (e.livre >= 2 && !e.chute)), avant = e.leve
    e.leve = reduit ? +livre : borner(e.leve + (dresse ? dt / 1.5 : -dt / .9))
    if (dresse && avant < .92 && e.leve >= .92) { jouer('pierre'); tomber(cx, cy, 1) }

    // la main trouble l'eau
    const mx = pointeur.x - b.left, my = pointeur.y - b.top
    if (pointeur.actif && !reduit && my > 0 && my < h && Math.hypot(mx - e.px, my - e.py) > 14) { e.eau.toucher(mx / e.pas, my / e.pas, Math.min(.11, Math.hypot(mx - e.px, my - e.py) * .0022), 2.6); e.px = mx; e.py = my }
    e.mx = suivre(e.mx, reduit ? 0 : pointeur.nx, 2, dt); e.my = suivre(e.my, reduit ? 0 : -pointeur.ny, 2, dt)
    e.coups = e.coups.filter(k => { if (k.t > t) return true; e.eau.toucher(k.x / e.pas, k.y / e.pas, k.f, 3); return false })
    for (e.acc = reduit ? 0 : Math.min(5, e.acc + dt * 120); e.acc >= 1; e.acc--) e.eau.pas()

    // les mots du visiteur s'usent quand un rond les traverse
    if (!reduit) racine.querySelectorAll<HTMLElement>('[data-mot]').forEach(el => {
      const r = el.getBoundingClientRect(), q = Math.round(borner(Math.abs(e.eau.lire((r.left + r.width / 2 - b.left) / e.pas, (r.top + r.height / 2 - b.top) / e.pas)) * 2.2) * 12) * 8
      if (+(el.dataset.use ?? 0) !== q) { el.dataset.use = String(q); el.style.fontVariationSettings = `'EROS' ${q}` }
    })
    racine.querySelectorAll('[data-zone]').forEach((z, i) => { const r = z.getBoundingClientRect(); if (i < 2) e.zones.set(r.width ? [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top] : [-999, -999, -998, -998], i * 4) })

    const leve = net(e.leve)
    if (!e.m) return dessiner2d(c, e, leve)
    const { gl } = e.m, palier = usePrefs.getState().palier
    gl.bindTexture(gl.TEXTURE_2D, e.hauteurs); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, e.eau.l, e.eau.m, 0, gl.RED, gl.FLOAT, e.eau.h)
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v)
    e.m.tailler(reduit ? devicePixelRatio : palier === 'performance' ? .7 : Math.min(devicePixelRatio, palier === 'cinema' ? 1.5 : 1))
    e.m.dessiner({ onde: e.hauteurs!, silhouette: e.silhouette!, css: [w, h], grille: [e.eau.l, e.eau.m], centre: [cx, cy], main_: [e.mx, e.my], R, t: reduit ? 8 : t % 900, leve, trait: etroit ? 1.1 : 1.5, assises: e.assises, goutte, zones: e.zones })
  })
  return <div ref={boite} className={s.etang} aria-hidden="true" />
}

/** Sans WebGL2 : la même eau, les mêmes assises et la même tour, à plat. */
function dessiner2d(c: HTMLCanvasElement, e: Etat, leve: number) {
  const x = e.ctx!, { l, m, h } = e.eau
  if (c.width !== Math.round(e.w)) { c.width = Math.round(e.w); c.height = Math.round(e.h) }
  if (e.image?.width !== l || e.image.height !== m) e.image = x.createImageData(l, m)
  const d = e.image.data
  for (let i = 0; i < h.length; i++) { const p = ((h[i] - (h[i - 1] ?? 0)) + (h[i] - (h[i - l] ?? 0))) * 120; d[i * 4] = 11 + p * .5; d[i * 4 + 1] = 35 + p; d[i * 4 + 2] = 32 + p * .85; d[i * 4 + 3] = 255 }
  const g = new OffscreenCanvas(l, m); g.getContext('2d')!.putImageData(e.image, 0, 0)
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(g, 0, 0, e.w, e.h)
  const pan = (r: number, k: number) => { x.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, u = Math.cos(a), v = Math.sin(a), o = Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * .7071), q = r / melanger(1, o, k); x.lineTo(e.x + u * q, e.y + v * q) } }
  if (leve > .01) { x.save(); x.translate(e.x, e.y); x.rotate(Math.PI * .79); x.scale(e.R / 23, e.R / 23 * leve * 1.4); x.translate(-31, -90); x.fillStyle = 'rgb(3 14 12 / .75)'; x.fill(new Path2D(TOUR)); x.restore() }
  for (let i = 0; i < 8; i++) { const [r, p, k] = e.assises.subarray(i * 4); if (p < .02) continue; pan(r * e.R, k); x.strokeStyle = `rgb(221 143 103 / ${p})`; x.lineWidth = 2; x.stroke() }
  if (leve > .01) for (let i = 0; i < 8; i++) { x.save(); x.translate(e.x, e.y); x.rotate(i * Math.PI / 4); x.globalAlpha = leve; x.fillStyle = i > 2 && i < 7 ? '#dd8f67' : '#a35f41'; x.fillRect(e.R * .72, -e.R * .28, e.R * .3, e.R * .56); x.restore() }
}
