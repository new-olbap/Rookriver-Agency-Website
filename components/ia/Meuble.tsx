'use client'
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Icone } from '@/components/Icone'
import { meuble as T, metiers } from '@/content/ia'
import type { Lang } from '@/lib/i18n'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { FACES } from './Faces'
import s from './Meuble.module.css'

const N = metiers.length, mod = (n: number) => ((n % N) + N) % N

/** Un meuble à six faces qu'on fait tourner. La face tournée vers soi est un vrai poste de travail ; les autres attendent leur tour. */
export function Meuble({ lang }: { lang: Lang }) {
  // `cran` n'est pas ramené entre 0 et 5 : le meuble prend toujours le chemin le plus court et ne revient jamais en arrière
  const [cran, setCran] = useState(0), i = mod(cran)
  const rotor = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), geste = useRef({ x: 0, y: 0, dx: 0, t: 0, actif: false })
  // au téléphone les flèches sont sous le meuble : la face suivante se lit depuis son haut
  const aller = (n: number) => {
    if (n !== cran) jouer('pierre'); setCran(n)
    const e = scene.current!; if (e.getBoundingClientRect().top < 0) e.scrollIntoView({ behavior: reduit() ? 'instant' : 'smooth' })
  }
  const vers = (k: number) => { const d = mod(k - cran); aller(cran + (d > N / 2 ? d - N : d)) }

  const angle = (dx: number) => rotor.current!.style.setProperty('--a', `${-cran * 60 + dx / rotor.current!.clientWidth * 60}deg`)
  const prendre = (e: PointerEvent<HTMLElement>) => { if ((e.target as HTMLElement).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); geste.current = { x: e.clientX, y: e.clientY, dx: 0, t: performance.now(), actif: true }; rotor.current!.dataset.tenu = '' }
  const tirer = (e: PointerEvent) => { const g = geste.current; if (!g.actif) return; g.dx = e.clientX - g.x; angle(g.dx) }
  const lacher = () => {
    const g = geste.current; if (!g.actif) return
    g.actif = false; delete rotor.current!.dataset.tenu
    const part = g.dx / rotor.current!.clientWidth, vif = Math.abs(g.dx) > 30 && performance.now() - g.t < 350
    angle(0); if (Math.abs(part) > .28 || vif) aller(cran - Math.sign(g.dx))
  }

  return (
    <div className={s.m}>
      <nav className={s.noms} aria-label={T.choisir[lang]}>
        {metiers.map((x, k) => <button key={x.id} type="button" aria-pressed={i === k} onClick={() => vers(k)}>{x.nom[lang]}</button>)}
      </nav>
      <div ref={scene} className={s.scene}>
        <div ref={rotor} className={s.rotor} style={{ '--a': `${-cran * 60}deg` } as CSSProperties}>
          {metiers.map((x, k) => {
            const Face = FACES[x.id]
            return (
              <article key={x.id} className={s.face} data-metier={x.id} data-loin={k !== i || undefined} inert={k !== i} style={{ '--k': k } as CSSProperties} aria-labelledby={`metier-${x.id}`}>
                <header className={s.tete} data-curseur={T.tourner[lang]} onPointerDown={prendre} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher}>
                  <h3 id={`metier-${x.id}`}>{x.nom[lang]}</h3>
                  <p>{x.dit[lang]}</p>
                </header>
                <div className={s.poste}><Face lang={lang} /></div>
                <p className={s.scenario}>{T.scenario[lang]}</p>
              </article>
            )
          })}
        </div>
        <button type="button" className={`${s.cote} ${s.gauche}`} onClick={() => aller(cran - 1)} aria-label={`${T.avant[lang]} ${metiers[mod(cran - 1)].nom[lang]}`}><Icone nom="gauche" /></button>
        <button type="button" className={`${s.cote} ${s.droite}`} onClick={() => aller(cran + 1)} aria-label={`${T.apres[lang]} ${metiers[mod(cran + 1)].nom[lang]}`}><Icone nom="droite" /></button>
      </div>
      <p className="vh" aria-live="polite">{metiers[i].nom[lang]}</p>
    </div>
  )
}
