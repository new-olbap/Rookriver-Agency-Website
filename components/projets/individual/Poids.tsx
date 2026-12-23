'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { observerTaille } from '@/lib/mouvement'
import type { Lang } from '@/lib/i18n'
import { usePrefs } from '@/lib/prefs'
import { axes, blanc, justifier, mesurer, oublier, rogner } from './largeurs'
import poids from './poids.json'
import { textes } from './textes'
import s from './Poids.module.css'

const total = Object.values(poids).reduce((a, b) => a + b), CLES = ['police', 'js', 'html', 'css'] as const
const ko = (n: number, lang: Lang, d = 1) => (n / 1000).toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d }) + (lang === 'fr' ? '\u00a0ko' : '\u00a0kB')

/** Le poids du projet, écrit sur une ligne : chaque mot occupe exactement sa part des octets. */
export function Poids({ lang }: { lang: Lang }) {
  const t = textes[lang].poids, ligne = useRef<HTMLDListElement>(null), fixe = usePrefs(p => p.reduit)
  const [W, setW] = useState(0), [pese, setPese] = useState(false), [direct, setDirect] = useState<{ n: number; o: number } | null>(null)
  useEffect(() => {
    const e = ligne.current!, ro = observerTaille(() => setW(e.clientWidth)); ro.observe(e)
    document.fonts.ready.then(() => { if (e.isConnected) { oublier(); setW(0); setW(e.clientWidth) } })
    const io = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return
      io.disconnect(); setPese(true)
      const R = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[]
      setDirect({ n: R.length, o: R.reduce((a, r) => a + (r.encodedBodySize || r.transferSize), 0) }) // le cache ne fausse rien : c'est la taille du fichier, pas du voyage
    }, { threshold: .9 })
    io.observe(e)
    return () => { ro.disconnect(); io.disconnect() }
  }, [])

  const vrai = pese || fixe, etroit = W > 0 && W < 700
  const mots = useMemo(() => {
    if (!W) return null
    // sur une feuille étroite, la police prend la première ligne et donne l'échelle de la seconde
    const parts = CLES.map(c => poids[c] / (etroit ? poids.police : total) * W), avant = CLES.map((_, i) => etroit ? i ? W / 3 : W : W / 4)
    const T = CLES.map(c => { const L = [...t.mots[c]], T = mesurer(L, ligne.current!); T[0] = rogner(T[0], L[0]); T[T.length - 1] = rogner(T[T.length - 1], L[L.length - 1], true); return T })
    const F = Math.min(...parts.map((l, i) => (l - 14) / T[i].reduce((a, x) => a + x[0], 0))) // le plus petit mot, en filet d'encre, fixe le corps de toute la ligne
    return CLES.map((_, i) => { const l = (vrai ? parts : avant)[i]; return { l, F, us: justifier(T[i], T[i].map(() => 0), (l - 14) / F) } })
  }, [W, etroit, vrai, t])

  return (
    <section data-theme="individual" className={s.poids} aria-labelledby="poids">
      <h2 id="poids">{t.titre(ko(total, lang, 0))}</h2>
      <dl ref={ligne} className={s.ligne} data-etroit={etroit ? '' : undefined}>
        {CLES.map((c, i) => {
          const m = mots?.[i], L = [...t.mots[c]]
          return (
            <div key={c} style={m && { width: m.l }}>
              <dt style={m && { fontSize: m.F }}><span className="vh">{t.mots[c]}</span><span aria-hidden="true">{L.map((x, k) => <i key={k} style={m && { fontVariationSettings: axes(m.us[k]), marginLeft: k ? 0 : -blanc(x, m.us[k]) + 'em' }}>{x}</i>)}</span></dt>
              <dd>{ko(poids[c], lang)}</dd>
            </div>
          )
        })}
      </dl>
      <div className={s.dire}>
        <p>{t.pese}</p>
        <p>{t.direct}{' '}<b>{direct ? t.mesure(direct.n, direct.o > 1e6 ? (direct.o / 1e6).toLocaleString(lang, { maximumFractionDigits: 1 }) + (lang === 'fr' ? '\u00a0Mo' : '\u00a0MB') : ko(direct.o, lang, 0)) : '…'}</b></p>
      </div>
      <h3>{t.capot}</h3>
      <dl className={s.faits}>{t.faits.map(([titre, texte]) => <div key={titre}><dt>{titre}</dt><dd>{texte}</dd></div>)}</dl>
    </section>
  )
}
