'use client'
import { useEffect, useState } from 'react'
import { coulisses } from '@/content/coulisses'
import type { Lang } from '@/lib/i18n'
import { detecter, usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Bouton } from '../Bouton'
import { Titre } from '../Titre'
import { defilerVers } from '../Vie'
import s from './Essais.module.css'

const T = coulisses.essais

/** Un tableau électrique : chaque levier coupe pour de vrai une partie du site. */
export function Essais({ lang, tarifs }: { lang: Lang; /** adresse de la page ouverte sans code */ tarifs: string }) {
  const p = usePrefs(), [tab, setTab] = useState(false), [nu, setNu] = useState(false), [sans, setSans] = useState(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Tab') setTab(e.type === 'keydown') }
    addEventListener('keydown', k); addEventListener('keyup', k)
    return () => { removeEventListener('keydown', k); removeEventListener('keyup', k) }
  }, [])
  const coupe: Record<string, boolean> = { webgl: p.pret && !p.webgl, mouvement: p.pret && p.reduit, qualite: p.qualite === 'performance', script: nu }
  const agir: Record<string, () => void> = {
    webgl: () => { const peut = detecter().webgl; setSans(!peut); p.regler({ webgl: !p.webgl && peut }) },
    mouvement: () => p.regler({ mouvement: !p.reduit ? 'reduit' : matchMedia('(prefers-reduced-motion: reduce)').matches ? 'complet' : 'auto' }),
    qualite: () => p.regler({ qualite: p.qualite === 'performance' ? 'auto' : 'performance' }),
    script: () => setNu(n => !n),
  }
  return (
    <div className={s.essais}>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <ul className={s.tableau}>
        {T.cas.map(c => (
          <li key={c.cle} data-coupe={coupe[c.cle] || undefined}>
            {c.b ? (
              <button className={s.levier} onClick={e => {
                // la page change de hauteur quand le mouvement s'arrête : le levier doit rester sous la main
                const el = e.currentTarget, y = el.getBoundingClientRect().top
                jouer(coupe[c.cle] ? 'cuivre' : 'pierre', -.6); agir[c.cle]()
                requestAnimationFrame(() => requestAnimationFrame(() => defilerVers(scrollY + el.getBoundingClientRect().top - y, { immediat: true })))
              }}><i aria-hidden="true" /><span>{c.b[+coupe[c.cle]][lang]}</span></button>
            ) : <kbd className={s.touche} data-bas={tab || undefined}>{T.tab[lang]}</kbd>}
            <div><h3>{c.q[lang]}</h3><p>{c.r[lang]}</p>{c.cle === 'webgl' && sans && <p role="alert">{T.sans[lang]}</p>}{/* sans « allow-scripts », le navigateur n'exécute rien ; même origine, pour que les polices se chargent */}{c.cle === 'script' && nu && <iframe src={tarifs} sandbox="allow-same-origin" title={T.cadre[lang]} className={s.nu} />}</div>
          </li>
        ))}
      </ul>
      <div className={s.bilan}><p role="status">{T.bilan[lang][Object.values(coupe).filter(Boolean).length]}</p><Bouton genre="ligne" icone="haut" onClick={() => defilerVers(0)}>{T.voir[lang]}</Bouton></div>
    </div>
  )
}
