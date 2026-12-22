'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { axes, blanc, justifier, largeur, mesurer, oublier, rogner } from './largeurs'
import { textes } from './textes'
import s from './Prenom.module.css'

type Lettre = { id: number; c: string; /** hésitation avant la lettre, en secondes */ t: number }
const LOU: Lettre[] = [{ id: 1, c: 'L', t: .3 }, { id: 2, c: 'o', t: .62 }, { id: 3, c: 'u', t: .24 }]
const POINT = .2, MAX = 14
let suivant = 4

/** On tape son prénom : la largeur de chaque lettre est le temps qu'on a mis à la trouver. */
export function Prenom({ lang }: { lang: Lang }) {
  const t = textes[lang].prenom, scene = useRef<HTMLParagraphElement>(null), champ = useRef<HTMLInputElement>(null), derniere = useRef(0), minuteurs = useRef<number[]>([])
  const [lettres, setLettres] = useState(LOU), [visibles, setVisibles] = useState(99), [dim, setDim] = useState<{ W: number; F: number; v: number } | null>(null)
  const fixe = usePrefs(p => p.reduit)
  const L = lettres.slice(0, visibles)

  useEffect(() => {
    const e = scene.current!, mesure = () => { if (!e.isConnected) return; oublier(); setDim(d => ({ W: e.clientWidth, F: Math.min(e.clientHeight / .82, e.clientWidth / 1.9), v: (d?.v ?? 0) + 1 })) }
    const ro = observerTaille(mesure); ro.observe(e); document.fonts.ready.then(mesure)
    return () => { ro.disconnect(); minuteurs.current.forEach(clearTimeout) }
  }, [])
  const premiere = L[0]?.c.toLocaleUpperCase(lang).normalize('NFD')[0]
  const us = useMemo(() => {
    if (!dim || !L.length) return []
    const T = mesurer(L.map(l => l.c.toLocaleUpperCase(lang)), scene.current!), tri = lettres.map(l => l.t).sort((a, b) => a - b), median = tri[tri.length >> 1]
    // en puissances de deux autour de l'hésitation médiane : hésiter deux fois plus se voit nettement, quatre fois plus reste lisible
    return justifier([rogner(T[0], premiere), ...T.slice(1)], L.map(l => borner(Math.log2(l.t / median) * .42, -.5, .8)), dim.W / dim.F - POINT).map((u, i) => ({ u, l: largeur(T[i], u) }))
  }, [dim, L, lettres, lang, premiere])

  const ecrire = (v: string) => {
    minuteurs.current.forEach(clearTimeout); setVisibles(99)
    const texte = [...v].slice(0, MAX), ici = performance.now(), dt = borner((ici - derniere.current) / 1000, .06, 2); derniere.current = ici
    setLettres(A => {
      let d = 0; while (d < A.length && d < texte.length && A[d].c === texte[d]) d++
      let f = 0; while (f < A.length - d && f < texte.length - d && A[A.length - 1 - f].c === texte[texte.length - 1 - f]) f++
      const neuves = texte.slice(d, texte.length - f).map(c => ({ id: suivant++, c, t: A.length ? dt : .35 }))
      return [...A.slice(0, d), ...neuves, ...A.slice(A.length - f)]
    })
  }
  const rejouer = () => {
    minuteurs.current.forEach(clearTimeout); setVisibles(0)
    let quand = 250; minuteurs.current = lettres.map((l, i) => { if (i) quand += borner(l.t, .08, 1.4) * 1000; return window.setTimeout(() => setVisibles(i + 1), quand) })
  }
  return (
    <section data-theme="individual-encre" className={s.encre} aria-labelledby="prenom">
      <div className={s.tete}>
        <h2 id="prenom">{t.titre}</h2>
        <p>{t.texte}</p>
      </div>
      <p ref={scene} className={s.scene} aria-hidden="true" onClick={() => champ.current!.focus()}>
        {L.map((l, i) => (
          <span key={l.id} className={s.lettre} style={us[i] ? { fontVariationSettings: axes(us[i].u), fontSize: dim!.F, marginLeft: i ? 0 : -blanc(premiere, us[i].u) + 'em' } : undefined}>
            {l.c.toLocaleUpperCase(lang)}{us[i] && us[i].l * dim!.F > 52 && <small style={{ left: blanc(l.c.toLocaleUpperCase(lang).normalize('NFD')[0], us[i].u) * dim!.F }}>{l.t.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s</small>}
          </span>
        ))}
        <i data-point="" className={s.point} style={{ fontSize: dim?.F }} />
      </p>
      <div className={s.saisie}>
        <label htmlFor="champ-prenom">{t.champ}</label>
        <input ref={champ} id="champ-prenom" type="text" value={lettres.map(l => l.c).join('')} maxLength={MAX} autoComplete="off" autoCapitalize="words" spellCheck={false} aria-describedby="note-prenom" onFocus={e => { derniere.current = performance.now(); if (lettres === LOU) e.target.select() }} onChange={e => ecrire(e.target.value)} />
        {!fixe && <button type="button" onClick={rejouer} disabled={lettres.length < 2}>{t.rejouer}</button>}
        <p id="note-prenom">{t.note}</p>
      </div>
    </section>
  )
}
