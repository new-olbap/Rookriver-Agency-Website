'use client'
import { Fragment, useEffect, useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, observerTaille, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { textes } from './textes'
import s from './Cases.module.css'

/** « Master de {6:cartographie} » : le mot numéroté voyage de sa case à sa place dans la phrase. « ● » pose le point. */
const lire = (texte: string, attribut: string) => texte.split(/(\{\d:[^}]+\}\S*)/).map((x, i) => {
  const m = x.match(/^\{(\d):([^}]+)\}(\S*)$/)
  if (!m) return x.split(/( )/).map((w, k) => w.trim() ? <span key={i + '.' + k} data-mot="">{w}</span> : <Fragment key={i + '.' + k}>{w}</Fragment>)
  return <span key={i} className={s.lie}><b {...{ [attribut]: m[1] }}>{m[2]}</b>{m[3] === '●' ? <Point vers /> : m[3] && <span data-mot="">{m[3]}</span>}</span>
})
const Point = ({ vers }: { vers?: boolean }) => <span className={s.point} data-point={vers ? '' : undefined} data-vers={vers ? 'p' : undefined} data-de={vers ? undefined : 'p'}><i /></span>

type Trait = [number, number, number, number]
type Geo = { traits: [Trait, Trait][]; vols: { el: HTMLElement; dx: number; dy: number; k: number; bille: boolean }[]; mots: HTMLElement[]; reste: HTMLElement[]; L: SVGLineElement[] }

/** Un CV en six cases. En défilant, les sept traits du tableau se déplient et deviennent les sept soulignés d'une seule phrase. */
export function Cases({ lang }: { lang: Lang }) {
  const t = textes[lang].cases, hote = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), geo = useRef<Geo>(null), p = useRef(0)
  const fixe = usePrefs(x => x.reduit)

  const poser = (x: number) => {
    const g = geo.current; if (!g || !scene.current) return
    p.current = x
    g.vols.forEach(({ el, dx, dy, k, bille }, i) => {
      // un mot gagne d'abord sa ligne, puis avance dedans ; le point, lui, tombe et roule
      const v = bille ? borner((x - .2) / .3) ** 2 : lisser(.17 + i * .035, .43 + i * .035, x), h = bille ? lisser(.24, .8, x) : lisser(.3 + i * .035, .56 + i * .035, x)
      el.style.transform = h >= 1 ? '' : `translate(${dx * (1 - h)}px,${dy * (1 - v)}px) scale(${melanger(k, 1, (h + v) / 2)})`
    })
    g.traits.forEach(([a, b], i) => {
      const q = lisser(.16 + i * .035, .5 + i * .035, x), [x1, y1, x2, y2] = a.map((m, k) => melanger(m, b[k], q).toFixed(1)), l = g.L[i]
      l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); l.style.strokeWidth = (2 + q * 2.5).toFixed(2)
    })
    g.reste.forEach(e => { e.style.opacity = (1 - lisser(.16, .3, x)).toFixed(2) })
    g.mots.forEach((e, i) => { e.style.opacity = lisser(0, .06, x - .6 - i / g.mots.length * .2).toFixed(2) })
    scene.current.dataset.temps = x < .2 ? '0' : x < .84 ? '1' : '2'
  }

  useEffect(() => {
    const S = scene.current!
    if (fixe) { geo.current = null; S.querySelectorAll<HTMLElement>('[style]').forEach(e => e.removeAttribute('style')); return } // tout se lit de haut en bas
    let fini = false
    const mesurer = () => {
      if (fini || !S.isConnected) return
      const o = S.getBoundingClientRect(), $ = <T extends Element>(q: string) => [...S.querySelectorAll<T & HTMLElement>(q)]
      const L = [...S.querySelectorAll('line')], cases = $('dl > div').map(e => e.getBoundingClientRect()), arrivee = $('[data-vers]'), P = $('p').find(e => e.contains(arrivee[0]))!
      arrivee.forEach(e => { e.style.transform = '' })
      const V = arrivee.map(e => e.getBoundingClientRect()), pas = (l: number[]) => l.sort((a, b) => a - b).filter((n, i) => !i || n - l[i - 1] > 3)
      const xs = pas([...cases.map(c => c.left), Math.max(...cases.map(c => c.right))]), ys = pas([...cases.map(c => c.top), Math.max(...cases.map(c => c.bottom))])
      const grille: Trait[] = [...ys.map((y): Trait => [xs[0], y, xs[xs.length - 1], y]), ...xs.map((x): Trait => [x, ys[ys.length - 1], x, ys[0]])]
      const fs = parseFloat(getComputedStyle(P).fontSize)
      geo.current = {
        L, mots: $('p [data-mot]').filter(e => P.contains(e)), reste: $('dt, dd [data-mot]'),
        traits: grille.slice(0, 7).map((a, i) => { const v = V[i], y = v.top + v.height / 2 + fs * .47; return [a, [v.left, y, v.right, y]].map(l => l.map((n, k) => n - (k % 2 ? o.top : o.left))) as [Trait, Trait] }),
        vols: arrivee.map((el, i) => { const d = S.querySelector(`[data-de="${el.getAttribute('data-vers')}"]`)!.getBoundingClientRect(), v = V[i]; return { el, dx: d.left - v.left, dy: d.top - v.top, k: d.width / v.width, bille: i === V.length - 1 } }),
      }
      poser(p.current)
    }
    const ro = observerTaille(mesurer); ro.observe(S)
    document.fonts.ready.then(mesurer)
    return () => { fini = true; ro.disconnect() }
  }, [fixe, lang])
  useProgression(hote, x => { if (!fixe) poser(borner(x * 1.06)) }, 'collant')

  return (
    <section ref={hote} data-theme="individual" className={s.hote} aria-labelledby="cases">
      <div ref={scene} className={s.scene} data-temps="0">
        <h2 id="cases" className={s.dit}>{t.titre}<Point /></h2>
        <dl className={s.grille}>{t.cases.map(([nom, texte]) => <div key={nom}><dt>{nom}</dt><dd>{lire(texte, 'data-de')}</dd></div>)}</dl>
        <p className={s.dit}>{t.sens}</p>
        <p className={s.phrase}>{lire(t.phrase + '●', 'data-vers')}</p>
        <p className={s.dit}>{t.raison}</p>
        <svg className={s.traits} aria-hidden="true">{[...'1234567'].map(i => <line key={i} />)}</svg>
      </div>
    </section>
  )
}
