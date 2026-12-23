'use client'
import { useEffect, useRef, useState } from 'react'
import { faq as T } from '@/content/faq'
import { nomsRoutes } from '@/content/routes'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille, useImage, useReduit } from '@/lib/mouvement'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Icone } from '../Icone'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import { chercher, lire } from './lire'
import { riviere, type Cote } from './riviere'
import s from './Sonde.module.css'

const TOUTES = T.niveaux.flatMap(v => v.questions), SOMBRE = T.niveaux.findIndex(v => v.theme === 'nuit')

export function Sonde({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), poulie = useRef<SVGGElement>(null), eau = useRef<ReturnType<typeof riviere>>(null)
  const mesures = useRef<{ cotes: Cote[]; lit: number; clair: number; noir: number }>(null)
  const [mot, setMot] = useState('')
  const reduit = useReduit()
  const cle = mot.trim(), trouves = chercher(TOUTES, mot, lang), n = trouves.length

  // un lien vers une question l'ouvre
  useEffect(() => {
    const f = () => { const d = document.getElementById(location.hash.slice(1)); if (d instanceof HTMLDetailsElement) { d.open = true; d.scrollIntoView({ block: 'center' }) } }
    f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    if (reduit) return
    eau.current = riviere(getComputedStyle(document.documentElement).getPropertyValue('--police-affiche') || 'sans-serif')
    const b = bloc.current!, c = toile.current!, mesurer = () => {
      const d = Math.min(1.5, devicePixelRatio), S = [...b.querySelectorAll<HTMLElement>('[data-m]')], lit = b.offsetHeight - Math.min(230, innerHeight * .26)
      // redimensionner vide la toile : une question qui s'ouvre ne doit pas éteindre l'eau
      const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      const bord = S[SOMBRE].parentElement!, clair = bord.offsetTop - parseFloat(getComputedStyle(S[SOMBRE - 1].parentElement!).paddingBottom)
      mesures.current = { lit, clair, noir: Math.max(clair + 110, bord.offsetTop + parseFloat(getComputedStyle(bord).paddingTop)), cotes: [...S.map((e, i) => ({ y: i ? e.parentElement!.offsetTop + 90 : 0, m: Number(e.dataset.m) })), { y: b.offsetHeight + 400, m: 14 }] }
    }
    const ro = observerTaille(mesurer); ro.observe(b); ro.observe(c)
    return () => ro.disconnect()
  }, [reduit])
  useImage(bloc, (t, dt) => {
    const c = toile.current!, M = mesures.current, g = c.getContext('2d'), b = bloc.current!; if (!M || !g || !eau.current) return
    const l = c.clientWidth, h = c.clientHeight, haut = borner(-b.getBoundingClientRect().top, 0, b.offsetHeight - h)
    eau.current.dessiner(g, { t, dt, l, h, d: c.width / l, haut, etroit: l < 860, langue: lang, ...M })
    poulie.current?.setAttribute('transform', `rotate(${(scrollY * .55).toFixed(1)})`)
  }, !reduit)

  return (
    <div className={s.page}>
      <Section theme="ciel" className={s.rive}>
        <div className="grille">
          <Titre niveau={1} taille={1} className={s.titre}>{T.titre[lang]}</Titre>
          <p className={`chapo ${s.texte}`}>{T.texte[lang]}</p>
          <form role="search" className={s.chercher} onSubmit={e => { e.preventDefault(); bloc.current!.querySelector<HTMLElement>('details:not([hidden]) summary')?.focus() }}>
            <label htmlFor="mot">{T.chercher[lang]}</label>
            <span><Icone nom="loupe" /><input id="mot" type="search" value={mot} onChange={e => setMot(e.target.value)} placeholder={T.exemple[lang]} autoComplete="off" enterKeyHint="search" /></span>
            <p role="status">{cle && (n ? (n > 1 ? T.compte[lang].replace('{n}', String(n)) : T.une[lang]) : T.aucune[lang])}</p>
          </form>
        </div>
        <svg className={s.potence} viewBox="-70 -40 170 320" aria-hidden="true" >
          <path d="M900-26H-8V-12H900ZM900 508 34-12H56L900 494Z" /><path d="M0-14V34" strokeWidth="7" stroke="currentColor" />
          <g transform="translate(0 34)"><g ref={poulie}><circle r="25" fill="none" stroke="currentColor" strokeWidth="6" /><path d="M0-22V22M-22 0H22M-16-16 16 16M-16 16 16-16" stroke="currentColor" strokeWidth="3.4" /><circle r="7" /></g></g>
          <path className={s.corde} d="M-26 34V2000M26 34V62" />
        </svg>
      </Section>
      <div ref={bloc} className={s.eau}>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
        {T.niveaux.map((v, i) => {
          const Q = v.questions.filter(q => trouves.includes(q))
          return (
            <Section key={v.m} theme={v.theme} eau={!i} className={s.niveau} label={v.nom[lang]}>
              <div data-m={v.m} className={s.repere} />
              <div className={s.contenu} hidden={!Q.length}>
                <h2 className={s.nom}>{v.nom[lang]}{v.m > 0 && <span>{v.m} {T.metres[lang]}</span>}</h2>
                {v.questions.map(q => (
                  <details key={q.id} id={q.id} className={s.question} hidden={!Q.includes(q)} open={(cle && n < 3) || undefined} onToggle={() => eau.current?.secouer()}>
                    <summary><i aria-hidden="true" /><h3>{q.q[lang]}</h3></summary>
                    <div className={s.reponse}>
                      <p>{lire(q.r[lang], lang)}</p>
                      {q.vers && <p className={s.suite}>{T.suite[lang]} <Lien vers={q.vers}>{nomsRoutes[q.vers][lang]}</Lien></p>}
                    </div>
                  </details>
                ))}
              </div>
            </Section>
          )
        })}
        <Section theme="nuit" className={s.fond}>
          <div className={s.contenu}>
            {cle && n < TOUTES.length && <button className={s.effacer} onClick={() => { setMot(''); document.getElementById('mot')!.focus() }}>{T.effacer[lang]}</button>}
            <Titre taille={2}>{T.fond[lang]}</Titre>
            <p className="chapo">{T.fondTexte[lang]}</p>
            <Bouton vers="contact" suite="?sujet=question" grand>{T.poser[lang]}</Bouton>
          </div>
          <svg className={s.bouteille} viewBox="0 0 230 92" aria-hidden="true">
            <path d="M8 30Q8 12 28 12H132Q150 12 162 26L176 34H214Q222 34 222 42V52Q222 60 214 60H176L162 68Q150 82 132 82H28Q8 82 8 64Z" className={s.verre} />
            <path d="M44 34 128 26Q140 44 130 66L46 70Q58 52 44 34Z" className={s.papier} /><path d="M62 42 118 37M64 50 116 46M63 59 104 57" className={s.lignes} />
            <path d="M206 34H226V60H206Z" className={s.bouchon} /><path d="M22 24Q60 16 122 20" className={s.reflet} />
          </svg>
        </Section>
      </div>
    </div>
  )
}
