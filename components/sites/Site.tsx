'use client'
import { useRef, useState, type CSSProperties } from 'react'
import { constructeur as T, metiers, type Metier, type Style } from '@/content/sites'
import type { Lang } from '@/lib/i18n'
import { Dessin, vignettes } from './Dessin'
import { teinte, titrer } from './essai'
import m from './site.module.css'

/** Le petit site d'essai. Un seul balisage, huit feuilles de style : les mots ne bougent pas, le site change. */
export function Site({ style, metier, nom, lang, couleur, lettres = null, espace = 1, anim = 2, cle = 0, cache }: { style: Style; metier: Metier; nom: string; lang: Lang; couleur: string | null; lettres?: Style | null; espace?: number; anim?: number; /** change à chaque pose : relance l'arrivée des blocs */ cle?: number; cache?: boolean }) {
  const M = metiers[metier], n = nom.trim() || M.exemple[lang]
  const cadre = useRef<HTMLDivElement>(null), [reponse, setReponse] = useState(false)
  const aller = (i: number) => cadre.current!.scrollTo({ top: cadre.current!.querySelectorAll<HTMLElement>('[data-ancre]')[i].offsetTop, behavior: anim ? 'smooth' : 'auto' })
  return (
    <div className={`${m.ecran} ${m[style]}`} data-anim={anim} data-lettres={(lettres && lettres !== style) || undefined} style={{ ...teinte(style, couleur), ...titrer(style, lettres), '--e': espace, '--n': Math.max(6, n.length), '--mots': M.accroche[lang].length } as CSSProperties} aria-hidden={cache} inert={cache}>
      <div ref={cadre} key={cle} className={m.defile} data-lenis-prevent tabIndex={cache ? -1 : 0} role="group" aria-label={T.apercu[lang]}
        onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); e.currentTarget.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)) }}
        onScroll={e => e.currentTarget.style.setProperty('--sy', String(e.currentTarget.scrollTop))}>
        <div className={m.tete} data-bloc style={{ '--k': 0 } as CSSProperties}>
          <p className={m.nom}>{n}</p>
          {T.menu[lang].map((x, i) => <button key={x} type="button" className={m.menu} onClick={() => aller(i)}>{x}</button>)}
        </div>
        <div className={m.ouverture}>
          <div className={m.image} data-bloc style={{ '--k': 3 } as CSSProperties}><Dessin metier={metier} className={m.dessin} plans={style === 'immersif' ? [0, 1] : undefined} /></div>
          <p className={m.accroche} data-bloc style={{ '--k': 1 } as CSSProperties}>{M.accroche[lang].split(' ').map((x, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{x} </span>)}</p>
          {style === 'immersif' && <Dessin metier={metier} className={m.devant} plans={[2]} />}
          <p className={m.phrase} data-bloc style={{ '--k': 2 } as CSSProperties}>{M.phrase[lang]}</p>
          <button type="button" className={m.action} data-bloc style={{ '--k': 4 } as CSSProperties} onClick={() => setReponse(true)}>{M.action[lang]}</button>
          {style === 'creatif' && <p className={m.bande} aria-hidden="true"><span>{`${n} + `.repeat(8)}</span><span>{`${n} + `.repeat(8)}</span></p>}
        </div>
        <div className={m.liste} data-ancre data-bloc style={{ '--k': 5 } as CSSProperties}>
          <p className={m.titre}>{M.titre[lang]}</p>
          <ul>{M.items[lang].map(([a, b], i) => <li key={a} style={{ '--i': i } as CSSProperties}><Dessin metier={metier} cadre={vignettes[i]} className={m.vignette} /><b>{a}</b><span>{b}</span></li>)}</ul>
        </div>
        <div className={m.pied} data-ancre>
          <p className={m.grandNom} aria-hidden="true">{n}</p>
          {M.infos[lang].map(x => <p key={x}>{x}</p>)}
        </div>
      </div>
      {reponse && <div className={m.reponse} role="status"><p>{M.suite[lang]}</p><button type="button" autoFocus onClick={() => { setReponse(false); cadre.current!.querySelector<HTMLElement>(`.${m.action}`)!.focus() }}>{T.fermer[lang]}</button></div>}
    </div>
  )
}
