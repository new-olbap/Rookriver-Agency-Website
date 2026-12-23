'use client'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { labo as T } from '@/content/labo'
import { observerTaille } from '@/lib/mouvement'
import type { L, Lang } from '@/lib/i18n'
import { inonder } from '@/lib/navigation'
import { jouer } from '@/lib/son'
import { statique } from '@/lib/statique'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Icone, type NomIcone } from '../Icone'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import { auHasard, defauts, ecrire } from './adresse'
import { demandee, experiences } from './index'
import { scenes } from './scenes'
import type { Param, Poignee, Valeurs } from './types'
import s from './Atelier.module.css'

/** « 30° » se colle, « 2 % » non en français, « 2% » oui en anglais. */
const mesure = (v: number | string, u: string | undefined, lang: Lang) => Number(v).toLocaleString(lang) + (!u ? '' : u[0] === '°' || (lang === 'en' && u[0] === '%') ? u : ` ${u}`)

function Commande({ p, v, lang, changer, agir }: { p: Param; v: number | string; lang: Lang; changer: (x: number | string) => void; agir: () => void }) {
  if (p.type === 'action') return <Bouton genre="ligne" className={p.tactile ? s.tactile : undefined} onClick={agir}>{p.nom[lang]}</Bouton>
  if (p.type === 'choix') return (
    <fieldset className={s.choix}><legend>{p.nom[lang]}</legend>
      <div>{p.options.map(o => <label key={o.v}><input type="radio" name={p.cle} value={o.v} checked={v === o.v} onChange={() => changer(o.v)} /><span>{o.l[lang]}</span></label>)}</div>
    </fieldset>
  )
  if (p.type === 'curseur') return (
    <label className={s.curseur}><span>{p.nom[lang]}</span><output aria-hidden>{mesure(v, p.unite?.[lang], lang)}</output>
      <input type="range" min={p.min} max={p.max} step={p.pas} value={v} aria-valuetext={mesure(v, p.unite?.[lang], lang)} onChange={e => changer(Number(e.target.value))} style={{ '--v': (Number(v) - p.min) / (p.max - p.min) } as CSSProperties} />
    </label>
  )
  return <label className={p.type === 'couleur' ? s.couleur : s.texte}><span>{p.nom[lang]}</span><input type={p.type === 'couleur' ? 'color' : 'text'} value={v} maxLength={p.type === 'texte' ? p.max : undefined} onFocus={e => e.target.select()} onChange={e => changer(e.target.value)} autoComplete="off" spellCheck={false} /></label>
}

/** Sans serveur, c'est le navigateur qui lit l'adresse. */
export function AtelierLu({ lang }: { lang: Lang }) { const q = useSearchParams(); return <Atelier lang={lang} {...useMemo(() => demandee(q), [q])} /> }

/** L'atelier : une scène à la fois, ses réglages fabriqués depuis sa fiche, et de quoi l'emporter. */
export function Atelier({ lang, depart, reglages }: { lang: Lang; depart: string; reglages: Valeurs }) {
  const [slug, setSlug] = useState(depart), [toutes, setToutes] = useState<Record<string, Valeurs>>({ [depart]: reglages })
  const [joue, setJoue] = useState(false), [plein, setPlein] = useState(false), [visible, setVisible] = useState(true), [ouvert, setOuvert] = useState(true), [mot, setMot] = useState('')
  const cadre = useRef<HTMLElement>(null), sortie = useRef<HTMLButtonElement>(null), poignee = useRef<Poignee>(null), touche = useRef(false)
  const [fichier, setFichier] = useState<Poignee['fichier']>(), [fige, setFige] = useState<Poignee['fige']>()
  // un lien du menu vers le labo, suivi depuis le labo : la page rend d'autres réglages sans se remonter
  const [recus, setRecus] = useState(reglages)
  if (recus !== reglages) { setRecus(reglages); setSlug(depart); setToutes({ [depart]: reglages }); setJoue(false); setFichier(undefined) }
  const x = experiences.find(e => e.slug === slug)!, v = { ...defauts(x), ...toutes[slug] }, Vue = scenes[slug]

  // au téléphone, l'onglet ouvert peut être hors du rang
  useEffect(() => { const b = document.getElementById('exp-' + slug)!; b.parentElement!.scrollLeft = b.offsetLeft - b.parentElement!.clientWidth * .2 }, [slug])
  // au téléphone, la scène prend la place que la consigne laisse
  useEffect(() => { const c = cadre.current!, p = c.querySelector<HTMLElement>('header p')!, o = observerTaille(() => { if (p.offsetHeight) c.style.setProperty('--consigne', p.offsetHeight + 'px') }); o.observe(p); return () => o.disconnect() }, [])
  const adresse = ecrire(x, v, x === experiences[0])
  useEffect(() => {
    if (!touche.current) return
    const i = setTimeout(() => history.replaceState(history.state, '', location.pathname + adresse), 250); return () => clearTimeout(i)
  }, [adresse])
  useEffect(() => { const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '5%' }); io.observe(cadre.current!); return () => io.disconnect() }, [])
  useEffect(() => {
    const f = () => setPlein(document.fullscreenElement === cadre.current)
    document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  // sans l'API plein écran (iPhone), le cadre couvre la page : Échap en sort aussi
  useEffect(() => { if (!plein) return; const f = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setPlein(false) }; addEventListener('keydown', f); document.documentElement.style.overflow = 'hidden'; return () => { removeEventListener('keydown', f); document.documentElement.style.overflow = '' } }, [plein])
  // le bouton touché disparaît dans les deux sens : le clavier passe à celui qui le remplace
  const rendre = useRef(false)
  useEffect(() => {
    if (plein) { if (!rendre.current) sortie.current?.focus(); rendre.current = true; return }
    if (!rendre.current) return
    if (!ouvert) { setOuvert(true); return }
    rendre.current = false; cadre.current!.querySelector<HTMLElement>('[data-outil="plein"]')?.focus({ preventScroll: true })
  }, [plein, ouvert])
  useEffect(() => { if (!mot || mot === T.calcul[lang]) return; const i = setTimeout(() => setMot(''), 4000); return () => clearTimeout(i) }, [mot, lang])

  const recevoir = useCallback((h: Poignee | null) => { poignee.current = h; setFichier(h?.fichier); setFige(h?.fige) }, [])
  const regler = (n: Valeurs) => { touche.current = true; setToutes(t => ({ ...t, [slug]: { ...t[slug], ...n } })) }
  const passer = (n: string) => { if (n === slug) return; touche.current = true; jouer('goutte'); inonder(cadre.current!, () => flushSync(() => { setSlug(n); setJoue(false); setFichier(undefined) })) }
  const onglets = (e: KeyboardEvent) => {
    const i = experiences.findIndex(n => 'exp-' + n.slug === (e.target as Element).id), k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: experiences.length - 1 }[e.key]; if (k === undefined) return
    e.preventDefault(); const n = experiences[(k + experiences.length) % experiences.length].slug; passer(n); document.getElementById('exp-' + n)?.focus()
  }
  const grandir = () => {
    if (plein) { if (document.fullscreenElement) document.exitFullscreen(); else setPlein(false); return }
    setOuvert(false); setJoue(true); const c = cadre.current!; if (c.requestFullscreen) c.requestFullscreen().catch(() => setPlein(true)); else setPlein(true)
  }
  const descendre = (b: Blob, ext: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `rook-river-${slug}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  const emporter = async (creer: () => Promise<Blob | null | undefined>, ext: string, echec: L) => {
    if (mot === T.calcul[lang]) return
    setMot(T.calcul[lang]); await new Promise(r => setTimeout(r, 60)) // le calcul bloque la page : le mot doit être peint avant
    try { const b = await creer(); if (!b) throw 0; descendre(b, ext); setMot(T.parti[lang]) } catch { setMot(echec[lang]) }
  }
  const partager = async () => {
    const url = location.origin + location.pathname + ecrire(x, v, false)
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `${x.nom[lang]}, R&R Labs`, url }); else { await navigator.clipboard.writeText(url); setMot(T.copie[lang]) } }
    catch (e) { if ((e as Error).name !== 'AbortError') { history.replaceState(history.state, '', url); setMot(T.pasCopie[lang]) } }
  }

  const sert = (cle: string) => !fige?.garde || ['plein', 'copier', 'telecharger', ...fige.garde].includes(cle)
  const outils: [NomIcone, L, () => void][] = [
    ['deplacer', T.hasard, () => { regler(auHasard(x)); jouer('goutte') }], ['rejouer', T.initial, () => regler(defauts(x))],
    ['plein', plein ? T.sortir : T.plein, grandir], ['image', T.image, () => emporter(async () => poignee.current?.image(), 'png', T.pasImage)], ['copier', T.lien, partager],
    ...fichier ? [['telecharger', fichier.nom, () => emporter(fichier.creer, fichier.extension, T.pasFichier)] as [NomIcone, L, () => void]] : [],
  ]

  return <>
    <section ref={cadre} data-theme={x.theme} className={s.atelier} data-plein={plein || undefined} data-joue={joue || undefined} aria-label={T.scene[lang]} onBlur={e => { if (plein && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) sortie.current?.focus() }}>
      <div className={s.scene} onPointerDown={() => setJoue(true)}>{Vue && <Vue key={slug} ref={recevoir} valeurs={v} lang={lang} actif={visible} changer={(c, n) => regler({ [c]: n })} />}</div>
      <header className={s.tete}>
        <h1>{T.titre[lang]}</h1>
        <p className="chapo">{(fige?.mot ?? x.consigne)[lang]}</p>
      </header>
      <div className={s.rang}>
        <p>{T.nom[lang]}</p>
        <div role="tablist" aria-label={T.liste[lang]} onKeyDown={onglets}>{experiences.map(e => <button key={e.slug} id={'exp-' + e.slug} role="tab" aria-selected={e === x} aria-controls="reglages" tabIndex={e === x ? 0 : -1} onClick={() => passer(e.slug)}>{e.nom[lang]}</button>)}</div>
        <noscript><style>{`.${s.rang}>div,.${s.panneau}{display:none!important}`}</style>{!statique && <nav aria-label={T.liste[lang]}>{experiences.map(e => <Lien key={e.slug} vers="labo" suite={`?experience=${e.slug}`} trait="nu" aria-current={e === x ? 'page' : undefined}>{e.nom[lang]}</Lien>)}</nav>}</noscript>
      </div>
      <noscript className={s.sans}><p>{T.sansjs[lang]}</p></noscript>
      <div id="reglages" role="tabpanel" aria-labelledby={'exp-' + slug} className={s.panneau} data-ferme={!ouvert || undefined}>
        <button className={s.poignee} aria-expanded={ouvert} onClick={() => setOuvert(o => !o)}><Icone nom="reglages" />{T.reglages[lang]}</button>
        <p role="status" className={s.etat}>{mot}</p>
        <div className={s.dedans} inert={!ouvert}>
          <div className={s.outils}>
            {outils.filter(([icone]) => sert(icone)).map(([icone, nom, f]) => <button key={icone} data-outil={icone} onClick={f} data-curseur={nom[lang]}><Icone nom={icone} /><span>{nom[lang]}</span></button>)}
          </div>
          {x.params.filter(p => sert(p.cle)).map(p => <Commande key={slug + p.cle} p={p} v={v[p.cle] ?? ''} lang={lang} changer={n => regler({ [p.cle]: n })} agir={() => { setJoue(true); Promise.resolve(poignee.current?.action?.(p.cle)).then(r => { if (r) setMot(r[lang]) }) }} />)}
        </div>
      </div>
      {plein && <button ref={sortie} className={s.sortir} onClick={grandir}><Icone nom="fermer" titre={T.sortir[lang]} /></button>}
    </section>
    <Section theme="chaux">
      <div className={`grille ${s.explications}`}>
        <div><h2>{T.dessous[lang]}</h2><p className="chapo">{x.phrase[lang]} {x.dessous[lang]}</p></div>
        <div><h2>{T.usage[lang]}</h2><p className="chapo">{x.usage[lang]}</p></div>
      </div>
      <div className={`grille ${s.appel}`}>
        <Titre taille={2}>{T.appel[lang]}</Titre>
        <div><p className="chapo">{T.appelTexte[lang]}</p><Bouton vers="contact" suite={`?sujet=projet&depuis=${slug}`} grand>{T.parler[lang]}</Bouton></div>
      </div>
    </Section>
  </>
}
