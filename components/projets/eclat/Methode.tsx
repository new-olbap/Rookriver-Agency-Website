'use client'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, reveiller, useImage, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { encre } from './encre'
import { Fendu } from './Fendu'
import { rassembler } from './lentille'
import { useMaison } from './magasin'
import s from './Methode.module.css'
import { notes } from './notes'
import { methode as t } from './textes'

/** Le film du calcul : une grille de rayons égale partout qui se rassemble en un mot. Chaque image est une vraie étape de `rassembler`. */
export function Methode({ lang }: { lang: Lang }) {
  const section = useRef<HTMLElement>(null), toile = useRef<HTMLCanvasElement>(null), glissiere = useRef<HTMLInputElement>(null), titre = useRef<HTMLDivElement>(null)
  const f = useRef({ photos: [] as Float32Array[], k: 0, vu: -1, grille: [160, 60] }), [etape, setEtape] = useState(0), [nombre, setNombre] = useState(9600)
  const reduit = usePrefs(p => p.reduit), perso = useMaison(m => m.mot), mot = perso || notes[0].mot[lang]

  useEffect(() => {
    let vivant = true; const e = f.current, etroit = innerWidth < 860, [nx, ny] = e.grille = etroit ? [84, 64] : [160, 60]; setNombre(nx * ny)
    const P = new Float32Array(nx * ny * 2), photos: Float32Array[] = e.photos = []
    for (let i = 0; i < nx * ny; i++) { P[i * 2] = (i % nx + .5) / nx; P[i * 2 + 1] = ((i / nx | 0) + .5) / ny }
    photos.push(P.slice())
    const io = new IntersectionObserver(async ([x]) => { // le film ne se calcule que si l'on s'en approche
      if (!x.isIntersecting) return
      io.disconnect(); const police = getComputedStyle(titre.current!).fontFamily.split(',')[0]; await document.fonts.load(`900 40px ${police}`).catch(() => {})
      await rassembler(encre(mot, police), 128, 72, P, (Q, k, n) => { if (k % 2 === 0 && vivant) { photos.push(k < n ? Q.map((v, i) => v / (i % 2 ? 72 : 128)) : Q.slice()); /* en cours de calcul, les points sont en cases de l'image */ e.vu = -1; reveiller() } })
    }, { rootMargin: '100%' }); io.observe(section.current!)
    return () => { vivant = false; io.disconnect() }
  }, [mot])

  const aller = (k: number) => { f.current.k = k; setEtape(k < .3 ? 0 : k < .72 ? 1 : 2) }
  useProgression(section, p => { if (reduit) return; const k = borner((p - .08) / .78); aller(k); glissiere.current!.value = String(k) }, 'collant')
  useEffect(() => { if (reduit) { aller(1); glissiere.current!.value = '1' } }, [reduit])

  useImage(section, () => {
    const e = f.current, c = toile.current!, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(1.5, devicePixelRatio)
    if (e.vu === e.k && c.width === Math.round(w * dpr)) return false
    e.vu = e.k; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
    const x = c.getContext('2d')!, n = e.photos.length - 1, u = Math.min(n, e.k ** .75 * 27), i = Math.min(Math.max(0, n - 1), u | 0), v = u - i, A = e.photos[i], B = e.photos[Math.min(n, i + 1)] // le film s'affiche pendant qu'il se calcule
    const L = c.width, H = c.height, g = L / e.grille[0] * .5
    x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255, 214, 138, ${.42 + e.k * .2})`
    for (let j = 0; j < A.length; j += 2) x.fillRect((A[j] + (B[j] - A[j]) * v) * L - g / 2, (A[j + 1] + (B[j + 1] - A[j + 1]) * v) * H - g / 2, g, g)
  })

  return (
    <section ref={section} data-theme="ambre-nuit" className={s.methode}>
      <div className={s.plateau}>
        <div ref={titre} className={s.titre}><Fendu>{t.titre[lang]}</Fendu></div>
        <canvas ref={toile} className={s.toile} role="img" aria-label={mot} />
        <div className={s.pied}>
          <input ref={glissiere} type="range" min={0} max={1} step={.002} defaultValue={0} aria-label={t.curseur[lang]} data-curseur={lang === 'fr' ? 'Glisser' : 'Drag'} onChange={e => aller(+e.target.value)} />
          <ol>{t.etapes.map((x, i) => <li key={i} data-actif={i === etape || undefined}>{x[lang].replace('{n}', nombre.toLocaleString(lang))}</li>)}</ol>
        </div>
      </div>
    </section>
  )
}
