'use client'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { essais } from '@/content/particuliers'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Dessin.module.css'

const T = essais.dessin, COULEURS = ['#0b2320', '#c4623c', '#1f8a72'], L = 1200, H = 800
type Trait = { c: string; P: [number, number, number][] }

/** Une feuille où l'on dessine : le trait s'épaissit quand la main ralentit, comme un crayon gras. */
export default function Dessin({ lang }: { lang: Lang }) {
  const toile = useRef<HTMLCanvasElement>(null), encours = useRef<Trait | null>(null)
  const [traits, setTraits] = useState<Trait[]>([]), [coul, setCoul] = useState(0), [mot, setMot] = useState(''), [dit, setDit] = useState<'' | 'vide' | 'garde'>('')

  const segment = (g: CanvasRenderingContext2D, t: Trait, i: number) => {
    const [x0, y0] = t.P[Math.max(0, i - 1)], [x, y, e] = t.P[i]
    g.strokeStyle = t.c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = e; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke()
  }
  useEffect(() => {
    const g = toile.current!.getContext('2d')!; g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, L, H)
    for (const t of traits) t.P.forEach((_, i) => segment(g, t, i))
    if (mot) { g.fillStyle = COULEURS[0]; g.font = `400 46px ${getComputedStyle(toile.current!).getPropertyValue('--police-texte')}, Georgia, serif`; g.textAlign = 'center'; g.fillText(mot, L / 2, H - 44, L - 80) }
  }, [traits, mot])

  const point = (e: PointerEvent, x = e.clientX, y = e.clientY): [number, number] => { const r = toile.current!.getBoundingClientRect(); return [(x - r.left) / r.width * L, (y - r.top) / r.height * H] }
  const debut = (e: PointerEvent) => { if (e.button) return; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* pointeur déjà relâché */ } encours.current = { c: COULEURS[coul], P: [[...point(e), 9]] }; segment(toile.current!.getContext('2d')!, encours.current, 0); setDit('') }
  const suite = (e: PointerEvent) => {
    const t = encours.current; if (!t) return
    for (const v of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) {
      const [x, y] = point(e, v.clientX, v.clientY), [a, b, ep] = t.P[t.P.length - 1], d = Math.hypot(x - a, y - b); if (d < 2) continue
      t.P.push([x, y, ep + (Math.max(4, 13 - d * .22) - ep) * .3]); segment(toile.current!.getContext('2d')!, t, t.P.length - 1)
    }
  }
  const fin = () => { const t = encours.current; if (t) { encours.current = null; setTraits(a => [...a, t]) } }
  const garder = () => {
    if (!traits.length && !mot) { jouer('erreur'); return setDit('vide') }
    toile.current!.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${T.fichier[lang]}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); jouer('reussite'); setDit('garde') })
  }
  return (
    <div className={`${c.cadre} ${s.cadre}`}>
      <div className={s.feuille}>
        <canvas ref={toile} width={L} height={H} role="img" aria-label={T.feuille[lang]} onPointerDown={debut} onPointerMove={suite} onPointerUp={fin} onPointerCancel={fin} data-curseur={lang === 'fr' ? 'Dessiner' : 'Draw'} />
        {!traits.length && !mot && <p aria-hidden="true">{T.invite[lang]}</p>}
      </div>
      <div className={s.outils}>
        <div className={s.couleurs} role="group">{T.couleurs[lang].map((n, i) => <button key={n} type="button" aria-pressed={coul === i} onClick={() => setCoul(i)} style={{ '--c': COULEURS[i] } as React.CSSProperties}>{n}</button>)}</div>
        <button type="button" className={`${c.bouton} ${c.creux}`} aria-disabled={!traits.length} onClick={() => setTraits(a => a.slice(0, -1))}>{T.annuler[lang]}</button>
        <button type="button" className={`${c.bouton} ${c.creux}`} aria-disabled={!traits.length && !mot} onClick={() => { setTraits([]); setMot(''); setDit('') }}>{T.effacer[lang]}</button>
      </div>
      <div className={s.bas}>
        <label className={c.champ}>{T.mot[lang]}<input value={mot} maxLength={60} placeholder={T.motVide[lang]} onChange={e => { setMot(e.target.value); setDit('') }} autoComplete="off" /></label>
        <button type="button" className={c.bouton} onClick={garder}>{T.garder[lang]}</button>
        <p aria-live="polite">{dit ? T[dit][lang] : ''}</p>
      </div>
    </div>
  )
}
