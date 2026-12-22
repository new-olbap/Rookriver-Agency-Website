'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import { plein } from '@/lib/gl'
import { lisser, observerTaille, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { Section } from '../Eau'
import { distances, FRAG } from './gravure'
import s from './Legal.module.css'

/** Mur éclairé en lumière rasante : le titre y est creusé, le pointeur tient la lampe. Sans WebGL, le titre reste un texte frappé. */
export function Pierre({ titre, children }: { titre: string; children: ReactNode }) {
  const mur = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<ReturnType<typeof plein>>(null), tex = useRef<WebGLTexture>(null)
  const lampe = useRef({ x: -.3, y: 1.1, t0: 0 }), pret = useRef(false)
  const actif = usePrefs(p => p.pret && p.webgl && !p.reduit), palier = usePrefs(p => p.palier)

  useEffect(() => {
    if (!actif) return
    const m = mur.current!, c = toile.current!, g = moteur.current = plein(c, FRAG, { alpha: false }); if (!g) return
    const graver = () => {
      const l = m.clientWidth, h = m.clientHeight; if (!l) return
      g.tailler(Math.min(1.5, devicePixelRatio) * (l > 1500 || palier === 'performance' ? .7 : 1))
      const k = Math.min(1, 1100 / l), M = document.createElement('canvas'); M.width = Math.round(l * k); M.height = Math.round(h * k)
      const x = M.getContext('2d', { willReadFrequently: true })!, b = m.getBoundingClientRect(); x.scale(k, k); x.textBaseline = 'alphabetic'
      // de petites lettres ont des traits fins : on creuse d'autant plus pour que la peinture tienne au fond
      const creuser = 4 * Math.max(1, 120 / parseFloat(getComputedStyle(m.querySelector('h1')!).fontSize)) / k
      m.querySelectorAll<HTMLElement>('h1 span').forEach(e => {
        const st = getComputedStyle(e), r = e.getBoundingClientRect(); x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; x.letterSpacing = st.letterSpacing
        const t = x.measureText(e.textContent!); x.fillText(e.textContent!, r.left - b.left, r.top - b.top + (r.height + t.fontBoundingBoxAscent - t.fontBoundingBoxDescent) / 2)
      })
      const I = x.getImageData(0, 0, M.width, M.height), D = distances(Uint8Array.from({ length: M.width * M.height }, (_, i) => I.data[i * 4 + 3] > 127 ? 1 : 0), M.width, M.height)
      for (let i = 0; i < D.length; i++) { I.data[i * 4] = Math.min(255, D[i] * creuser); I.data[i * 4 + 3] = 255 }
      x.putImageData(I, 0, 0); tex.current = g.texture(M, tex.current); pret.current = true; m.dataset.grave = ''
    }
    let fini = false // les polices peuvent arriver après le départ : l'observateur ne se rebranche pas
    const ro = observerTaille(graver); document.fonts.ready.then(() => { if (!fini) ro.observe(m) })
    return () => { fini = true; ro.disconnect(); g.detruire(); pret.current = false; tex.current = null; delete m.dataset.grave }
  }, [actif, palier])

  useImage(mur, (t, dt) => {
    const g = moteur.current, L = lampe.current, m = mur.current!; if (!g || !pret.current) return
    L.t0 ||= t; const b = m.getBoundingClientRect(), dedans = pointeur.actif && pointeur.y > b.top && pointeur.y < b.bottom, a = .5 + (t - L.t0) * .07
    // sans pointeur, la lampe suit la course du soleil
    L.x = suivre(L.x, dedans ? pointeur.x / b.width : .5 - .62 * Math.cos(a), dedans ? 7 : 1.1, dt)
    L.y = suivre(L.y, dedans ? (pointeur.y - b.top) / b.height : .78 - .62 * Math.abs(Math.sin(a)), dedans ? 7 : 1.1, dt)
    const u = m.clientWidth, v = m.clientHeight
    g.dessiner({ uTaille: [u, v], uLum: [L.x * u, (1 - L.y) * v, Math.max(90, u * .15)], uForce: 1.02 * lisser(0, 2.2, t - L.t0), uAssise: v / Math.round(v / (u < 700 ? 130 : 190)), uTexte: tex.current!, uPierre: [.80, .845, .815], uPeinture: [.46, .17, .07], uAmbiance: [.60, .66, .645], uFeu: [.98, .93, .84] })
  }, actif)

  return (
    <Section theme="chaux" className={s.haut}>
      <div ref={mur} className={s.mur}>
        <canvas ref={toile} aria-hidden="true" />
        <h1>{titre.split('\n').map(x => <span key={x}>{x}</span>)}</h1>
      </div>
      {children}
    </Section>
  )
}
