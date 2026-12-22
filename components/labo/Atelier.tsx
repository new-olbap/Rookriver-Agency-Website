'use client'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { labo as T } from '@/content/labo'
import type { L, Lang } from '@/lib/i18n'
import { inonder } from '@/lib/navigation'
import { jouer } from '@/lib/son'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Icone, type NomIcone } from '../Icone'
import { Titre } from '../Titre'
import { auHasard, defauts, ecrire, relire } from './adresse'
import { experiences } from './index'
import { scenes } from './scenes'
import type { Param, Poignee, Valeurs } from './types'
import s from './Atelier.module.css'

/** « 30° » se colle, « 2 % » non en français, « 2% » oui en anglais. */
const mesure = (v: number | string, u: string | undefined, lang: Lang) => Number(v).toLocaleString(lang) + (!u ? '' : u[0] === '°' || (lang === 'en' && u[0] === '%') ? u : ` ${u}`)

function Commande({ p, v, lang, changer, agir }: { p: Param; v: number | string; lang: Lang; changer: (x: number | string) => void; agir: () => void }) {
  if (p.type === 'action') return <Bouton genre="ligne" onClick={agir}>{p.nom[lang]}</Bouton>
  if (p.type === 'choix') return (
    <fieldset className={s.choix}><legend>{p.nom[lang]}</legend>
      <div>{p.options.map(o => <label key={o.v}><input type="radio" name={p.cle} value={o.v} checked={v === o.v} onChange={() => changer(o.v)} /><span>{o.l[lang]}</span></label>)}</div>
    </fieldset>
  )
  if (p.type === 'curseur') return (
    <label className={s.curseur}><span>{p.nom[lang]}</span><output>{mesure(v, p.unite?.[lang], lang)}</output>
      <input type="range" min={p.min} max={p.max} step={p.pas} value={v} aria-valuetext={mesure(v, p.unite?.[lang], lang)} onChange={e => changer(Number(e.target.value))} style={{ '--v': (Number(v) - p.min) / (p.max - p.min) } as CSSProperties} />
    </label>
  )
  return <label className={p.type === 'couleur' ? s.couleur : s.texte}><span>{p.nom[lang]}</span><input type={p.type === 'couleur' ? 'color' : 'text'} value={v} maxLength={p.type === 'texte' ? p.max : undefined} onChange={e => changer(e.target.value)} autoComplete="off" spellCheck={false} /></label>
}

/** L'atelier : une scène à la fois, ses réglages fabriqués depuis sa fiche, et de quoi l'emporter. */
export function Atelier({ lang }: { lang: Lang }) {
  const [slug, setSlug] = useState(experiences[0].slug), [toutes, setToutes] = useState<Record<string, Valeurs>>({})
  const [joue, setJoue] = useState(false), [plein, setPlein] = useState(false), [visible, setVisible] = useState(true), [ouvert, setOuvert] = useState(true), [mot, setMot] = useState('')
  const cadre = useRef<HTMLElement>(null), poignee = useRef<Poignee>(null), touche = useRef(false)
  const [fichier, setFichier] = useState<Poignee['fichier']>()
  const x = experiences.find(e => e.slug === slug)!, v = { ...defauts(x), ...toutes[slug] }, Vue = scenes[slug]

  // un lien partagé rouvre l'expérience avec ses réglages
  useEffect(() => {
    const q = new URLSearchParams(location.search), e = experiences.find(y => y.slug === q.get('experience')) ?? experiences[0], r = relire(e, q)
    setSlug(e.slug); if (Object.keys(r).length) setToutes({ [e.slug]: r })
  }, [])
  const adresse = ecrire(x, v, x === experiences[0])
  useEffect(() => {
    if (!touche.current) return
    const i = setTimeout(() => history.replaceState(history.state, '', location.pathname + adresse), 250); return () => clearTimeout(i)
  }, [adresse])
  useEffect(() => { const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '5%' }); io.observe(cadre.current!); return () => io.disconnect() }, [])
  useEffect(() => {
    const f = () => { const p = document.fullscreenElement === cadre.current; setPlein(p); if (!p) setOuvert(true) }
    document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  // sans l'API plein écran (iPhone), le cadre couvre la page : Échap en sort aussi
  useEffect(() => { if (!plein) return; const f = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setPlein(false) }; addEventListener('keydown', f); document.documentElement.style.overflow = 'hidden'; return () => { removeEventListener('keydown', f); document.documentElement.style.overflow = '' } }, [plein])
  useEffect(() => { if (!mot) return; const i = setTimeout(() => setMot(''), 4000); return () => clearTimeout(i) }, [mot])

  const recevoir = useCallback((h: Poignee | null) => { poignee.current = h; setFichier(h?.fichier) }, [])
  const regler = (n: Valeurs) => { touche.current = true; setToutes(t => ({ ...t, [slug]: { ...t[slug], ...n } })) }
  const passer = (n: string) => { if (n === slug) return; touche.current = true; jouer('goutte'); inonder(cadre.current!, () => flushSync(() => { setSlug(n); setJoue(false); setFichier(undefined) })) }
  const onglets = (e: KeyboardEvent) => {
    const i = experiences.indexOf(x), k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: experiences.length - 1 }[e.key]; if (k === undefined) return
    e.preventDefault(); const n = experiences[(k + experiences.length) % experiences.length].slug; passer(n); document.getElementById('exp-' + n)?.focus()
  }
  const grandir = () => {
    if (plein) { if (document.fullscreenElement) document.exitFullscreen(); else setPlein(false); return }
    setOuvert(false); setJoue(true); const c = cadre.current!; if (c.requestFullscreen) c.requestFullscreen().catch(() => setPlein(true)); else setPlein(true)
  }
  const descendre = (b: Blob, ext: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `rook-river-${slug}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  const garder = async () => { setMot(T.calcul[lang]); try { const b = await poignee.current?.image(); if (!b) throw 0; descendre(b, 'png'); setMot('') } catch { setMot(T.pasImage[lang]) } }
  const partager = async () => {
    const url = location.origin + location.pathname + ecrire(x, v, false)
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `${x.nom[lang]}, R&R Labs`, url }); else { await navigator.clipboard.writeText(url); setMot(T.copie[lang]) } }
    catch (e) { if ((e as Error).name !== 'AbortError') { history.replaceState(history.state, '', url); setMot(T.pasCopie[lang]) } }
  }

  const outils: [NomIcone, L, () => void][] = [
    ['deplacer', T.hasard, () => { regler(auHasard(x)); jouer('goutte') }], ['rejouer', T.initial, () => regler(defauts(x))],
    ['plein', plein ? T.sortir : T.plein, grandir], ['image', T.image, garder], ['copier', T.lien, partager],
    ...fichier ? [['telecharger', fichier.nom, async () => descendre(await fichier.creer(), fichier.extension)] as [NomIcone, L, () => void]] : [],
  ]

  return <>
    <section ref={cadre} data-theme={x.theme} className={s.atelier} data-plein={plein || undefined} data-joue={joue || undefined} aria-label={T.scene[lang]}>
      <div className={s.scene} onPointerDown={() => setJoue(true)}>{Vue && <Vue key={slug} ref={recevoir} valeurs={v} lang={lang} actif={visible} changer={(c, n) => regler({ [c]: n })} />}</div>
      <header className={s.tete}>
        <h1>{T.titre[lang]}</h1>
        <p className="chapo">{x.consigne[lang]}</p>
      </header>
      <div className={s.rang} role="tablist" aria-label={T.liste[lang]} onKeyDown={onglets}>
        {experiences.map(e => <button key={e.slug} id={'exp-' + e.slug} role="tab" aria-selected={e === x} aria-controls="reglages" tabIndex={e === x ? 0 : -1} onClick={() => passer(e.slug)}>{e.nom[lang]}</button>)}
      </div>
      <div id="reglages" role="tabpanel" aria-labelledby={'exp-' + slug} className={s.panneau} data-ferme={!ouvert || undefined}>
        <button className={s.poignee} aria-expanded={ouvert} onClick={() => setOuvert(o => !o)}><Icone nom="reglages" />{T.reglages[lang]}</button>
        <div className={s.dedans} inert={!ouvert}>
          <div className={s.outils}>
            {outils.map(([icone, nom, f]) => <button key={icone} onClick={f} data-curseur={nom[lang]}><Icone nom={icone} /><span>{nom[lang]}</span></button>)}
          </div>
          <p role="status" className={s.etat}>{mot}</p>
          <p>{x.phrase[lang]}</p>
          {x.params.map(p => <Commande key={slug + p.cle} p={p} v={v[p.cle] ?? ''} lang={lang} changer={n => regler({ [p.cle]: n })} agir={() => { setJoue(true); poignee.current?.action?.(p.cle) }} />)}
        </div>
      </div>
      {plein && <button className={s.sortir} onClick={grandir}><Icone nom="fermer" titre={T.sortir[lang]} /></button>}
    </section>
    <Section theme="chaux">
      <div className={`grille ${s.explications}`}>
        <div><h2>{T.dessous[lang]}</h2><p className="chapo">{x.dessous[lang]}</p></div>
        <div><h2>{T.usage[lang]}</h2><p className="chapo">{x.usage[lang]}</p></div>
      </div>
      <div className={`grille ${s.appel}`}>
        <Titre taille={2}>{T.appel[lang]}</Titre>
        <div><p className="chapo">{T.appelTexte[lang]}</p><Bouton vers="contact" suite={`?sujet=projet&depuis=${slug}`} grand>{T.parler[lang]}</Bouton></div>
      </div>
    </Section>
  </>
}
