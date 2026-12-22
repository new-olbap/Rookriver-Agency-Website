'use client'
import { useRef, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { LigneEau } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { garder, methode, souvent } from '@/content/automatisations'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, useProgression } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import { heures } from './heures'
import { useMesure } from './mesure'
import { Volant } from './Volant'
import s from './Suite.module.css'

/** L'eau monte avec le défilement : chaque tâche noyée laisse place à ce qui se passe quand elle se fait seule. */
export function Souvent({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), n = useRef(0)
  useProgression(ref, p => {
    const v = lisser(.06, .94, p), k = Math.floor(v * souvent.taches.length)
    ref.current!.style.setProperty('--m', v.toFixed(4)); if (k !== n.current) { n.current = k; jouer('goutte') }
  }, 'collant')
  return (
    <div ref={ref} className={s.souvent}>
      <div className={s.cadre}>
        <ul className={s.sec}>{souvent.taches.map(t => <li key={t.sujet.fr}><span>{t.sujet[lang]}</span><strong>{t.avant[lang]}</strong><em>{t.apres[lang]}</em></li>)}</ul>
        <div className={s.eau} aria-hidden="true"><LigneEau calme /><div className={s.coupe}><ul>{souvent.taches.map(t => <li key={t.sujet.fr}><span>{t.sujet[lang]}</span><strong>{t.apres[lang]}</strong></li>)}</ul></div></div>
      </div>
    </div>
  )
}

/** La rivière contourne ce qu'elle ne doit pas emporter. */
export function Garder({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null)
  useProgression(ref, p => ref.current!.style.setProperty('--l', lisser(.08, .82, p).toFixed(4)))
  return (
    <div ref={ref} className={s.garder}>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M450 -40C450 180 460 300 300 390S60 500 110 680S300 960 540 1040" /><path className={s.reflet} pathLength={1} d="M450 -40C450 180 460 300 300 390S60 500 110 680S300 960 540 1040" /></svg>
      {garder.pierres.map((p, i) => <article key={p.titre.fr} className="par" style={{ '--p': [.08, .14, -.04, .12][i] } as CSSProperties}><h3>{p.titre[lang]}</h3><p>{p.texte[lang]}</p></article>)}
    </div>
  )
}

/** Un quart de tour par étape : c'est la vanne du début, qui s'ouvre avec le défilement. */
export function Methode({ lang, duree, mention }: { lang: Lang; duree: string; mention: string }) {
  const ref = useRef<HTMLDivElement>(null), n = useRef(0), { an, avis, touche } = useMesure(), M = methode
  useProgression(ref, () => {
    const el = ref.current!, E = [...el.querySelectorAll('li')], v = E.reduce((a, li) => a + borner((innerHeight * .72 - li.getBoundingClientRect().top) / (innerHeight * .22)), 0) / E.length, k = Math.floor(v * 4 + .001)
    el.style.setProperty('--v', v.toFixed(4)); if (k !== n.current) { n.current = k; jouer('cuivre'); E.forEach((li, i) => li.toggleAttribute('data-ouvert', i < k)) }
  })
  return (
    <div ref={ref} className={s.methode}>
      <div className={s.roue}><div><Volant /></div><p className="petit">{M.duree[lang][0]} <strong>{duree}</strong>{M.duree[lang][1]}</p></div>
      <div className={s.quarts}>
        <Titre taille={1}>{M.titre[lang]}</Titre>
        <ol>{M.quarts.map(q => <li key={q.titre.fr}><h3>{q.titre[lang]}</h3><p>{q.texte[lang]}</p></li>)}</ol>
        <div className={s.fin}>
          <p className="chapo">{!touche ? M.sans[lang] : avis === 'loin' || avis === 'jamais' ? M.attendre[lang] : <>{M.avec[lang][0]} <strong>{heures(an, lang)}</strong> {M.avec[lang][1]}</>}</p>
          <div><Bouton grand vers="configurateur" suite="?quoi=automatisation">{M.estimer[lang]}</Bouton><a href="#calcul">{M.refaire[lang]}</a></div>
          <p className="petit">{mention}</p>
        </div>
      </div>
    </div>
  )
}
