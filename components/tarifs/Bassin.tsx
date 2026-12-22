'use client'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as Pointeur } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { directions, fonctions, mention, offres, projets, provisoire, reglages, valide, type Direction, type IdFonction, type IdOffre, type TypeProjet } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { Lang } from '@/lib/i18n'
import { borner, pointeur, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { aDesPages, chiffrer, choixVide, devisOffre, devisProjet, duree, fourchette, versAdresse, type F } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { Cuve } from './cuve'
import { useBassin } from './etat'
import { AIR, basculer, COLS, depart, echelle, pose, refus, REPOS, tailler, type Id, type Pose } from './pile'
import s from './Bassin.module.css'

const nomDe = (id: Id, lang: Lang) => id === 'pages' ? T.pages[lang] : id === 'style' ? T.style[lang] : id[0] === 'p' ? projets[id.slice(2) as TypeProjet].nom[lang] : fonctions[id.slice(2) as IdFonction].nom[lang]
const prixOption = (f: IdFonction) => chiffrer({ ...choixVide, projets: ['site'], pages: 1, fonctions: [f] }).lignes[1]
const PLUS_CHER = Math.max(...(Object.keys(projets) as TypeProjet[]).map(p => devisProjet(p).cuivre[1]))
type Prise = { id: Id; x: number; y: number; dedans: boolean; bloc?: Pose; dx: number; dy: number; actif: boolean }

export function Bassin({ lang }: { lang: Lang }) {
  const { choix, devis, pile, vague, geste, poser, deplacer, regler, verser } = useBassin()
  const scene = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), cavite = useRef<HTMLDivElement>(null), fantome = useRef<HTMLDivElement>(null)
  const cuve = useRef<Cuve>(null), prise = useRef<Prise>(null), glisse = useRef(false), souris = useRef(0)
  const [tient, setTient] = useState(false)
  const { reduit, palier } = usePrefs()
  const vide = !choix.projets.length, total = echelle(devis.cuivre[1]) * (1 + REPOS + AIR)

  useEffect(() => {
    const c = cuve.current = new Cuve(toile.current!, cavite.current!, lang), dpr = palier === 'performance' ? 1 : palier === 'cinema' ? 2 : 1.5
    const mesurer = () => { c.mesurer(dpr); if (usePrefs.getState().reduit) c.image(0, 0, true) }
    const { pile, devis, vague } = useBassin.getState()
    c.ranger(pile, devis, vague)
    const ro = new ResizeObserver(mesurer); ro.observe(scene.current!); document.fonts.ready.then(mesurer)
    return () => ro.disconnect()
  }, [lang, palier])
  useEffect(() => { cuve.current!.ranger(pile, devis, vague); if (reduit) cuve.current!.image(0, 0, true) }, [pile, devis, vague, reduit])
  useImage(scene, (t, dt) => {
    const c = cuve.current!; c.image(t, dt)
    const y = pointeur.y - c.hauteurEau(); if (souris.current && Math.sign(y) !== Math.sign(souris.current) && Math.abs(y - souris.current) < 300) { c.remuer(pointeur.x, pointeur.vy || 6); jouer('goutte', pointeur.nx) }
    souris.current = y
  }, !reduit)

  // glisser : le bloc quitte le quai ou le bassin, l'eau réagit pendant le geste, le prix change quand on lâche
  const saisir = (e: Pointeur, id: Id, posee?: Pose) => {
    if (e.button) return
    glisse.current = false
    const r = e.currentTarget.getBoundingClientRect(), p: Prise = prise.current = { id, x: e.clientX, y: e.clientY, bloc: posee, dedans: !!posee, dx: e.clientX - r.left, dy: e.clientY - r.top, actif: false }
    const bouge = (m: PointerEvent) => {
      if (!p.actif) {
        if (Math.hypot(m.clientX - p.x, m.clientY - p.y) < 8) return
        if (!posee) {
          if (pose(choix, id) || refus(choix, id)) { fin(); if (refus(choix, id)) poser(id); return }
          const n = basculer(choix, id), b = tailler(n).find(b => b.id === id)
          if (!b) { fin(); return } // la maintenance n'a pas de prix d'achat : rien à poser, seulement un filet d'eau
          const large = b.prix[1] > 6000 ? 5 : [2, 3].find(u => b.prix[1] * COLS / u <= 3000) ?? 4
          p.bloc = { ...b, col: 0, l: large, y: 0, h: b.prix[1] * COLS / large }
          const [l, h] = cuve.current!.taille(p.bloc); p.dx = l / 2; p.dy = h / 2
        }
        p.actif = glisse.current = true; setTient(true)
        const image = cuve.current!.tenir(id, p.bloc!, vague, p.dx, p.dy), f = fantome.current!
        const copie = document.createElement('canvas'), [l, h] = cuve.current!.taille(p.bloc!); copie.width = image.width; copie.height = image.height; copie.getContext('2d')!.drawImage(image, 0, 0); copie.style.width = `${l}px`; copie.style.height = `${h}px`; f.replaceChildren(copie)
      }
      m.preventDefault()
      const dedans = cuve.current!.deplacer(m.clientX, m.clientY), f = fantome.current!
      f.style.transform = `translate(${m.clientX - p.dx}px,${m.clientY - p.dy}px) rotate(-1.5deg)`; f.style.opacity = dedans ? '0' : '1'
      if (reduit) cuve.current!.image(0, 0, true)
    }
    const lache = () => {
      fin(); if (!p.actif) return
      setTimeout(() => { glisse.current = false }) // le clic qui suit le geste est avalé, pas les suivants
      const col = cuve.current!.lacher()
      if (posee) { if (col === null) poser(id); else deplacer(id, col) } else if (col !== null) poser(id, borner(col, 0, COLS - p.bloc!.l))
    }
    const annule = () => { fin(); if (p.actif) { cuve.current!.lacher(); if (posee) deplacer(id, posee.col) } }
    const fin = () => { removeEventListener('pointermove', bouge); removeEventListener('pointerup', lache); removeEventListener('pointercancel', annule); setTient(false); fantome.current?.replaceChildren(); prise.current = null }
    addEventListener('pointermove', bouge, { passive: false }); addEventListener('pointerup', lache); addEventListener('pointercancel', annule)
  }

  const prix = (f: F) => f[1] > 0 ? fourchette(f, lang) : null
  const lingot = (id: Id, cout: F, note?: string) => {
    const oui = pose(choix, id), non = refus(choix, id)
    return (
      <li key={id} className={s.lingot} data-pose={oui || undefined} data-non={non || undefined}>
        <label data-curseur={oui || non ? undefined : T.glisser[lang]} onPointerDown={e => saisir(e, id)} onDragStart={e => e.preventDefault()} onClickCapture={e => { if (glisse.current) { e.preventDefault(); e.stopPropagation() } }}>
          <input type="checkbox" checked={oui} aria-disabled={!!non} onChange={() => { poser(id); jouer(oui ? 'goutte' : 'pierre') }} />
          <span className={s.nom}>{nomDe(id, lang)}</span>
          <span className={s.cout}>{non === 'compris' ? T.compris[lang] : note ?? fourchette(cout, lang)}</span>
          <i className={s.barre} style={{ '--v': borner(cout[1] / PLUS_CHER) } as CSSProperties} aria-hidden="true" />
        </label>
      </li>
    )
  }

  const x = geste?.id ? nomDe(geste.id, lang) : '', resume = vide ? T.vide[lang] : `${prix(devis.cuivre)} ${T.uneFois[lang]}${prix(devis.eau) ? `, ${prix(devis.eau)} ${T.parMois[lang]}` : ''}.`
  const maj = (t: string) => t[0].toUpperCase() + t.slice(1)
  const annonce = !geste ? maj(resume) : geste.quoi === 'refus' ? T.dit.refus[geste.pourquoi!][lang].replace('{x}', x) : geste.quoi === 'vide' ? T.vide[lang] : `${T.dit[geste.quoi][lang].replace('{x}', x)} ${maj(resume)}`

  return (
    <section id="bassin" data-theme="chaux" className={s.bassin} data-tient={tient || undefined} aria-label={T.surSite[lang]}>
      <Titre niveau={1} className={s.titre} sortie={false}>{T.h1[lang]}</Titre>
      <div ref={scene} className={s.scene} role="group" aria-label={T.scene[lang]}>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
        <div ref={cavite} className={s.cavite} aria-hidden="true">
          {pile.map(p => <div key={p.id} className={s.poignee} tabIndex={-1} data-curseur={T.glisser[lang]} onPointerDown={e => saisir(e, p.id, p)} style={{ left: `${p.col / COLS * 100}%`, width: `${p.l / COLS * 100}%`, bottom: `${p.y / total * 100}%`, height: `${p.h / total * 100}%` }}>
            <span className={s.bulle}><b>{p.nom[lang]}</b>{fourchette(p.prix, lang)}<button tabIndex={-1} onPointerDown={e => e.stopPropagation()} onClick={() => poser(p.id)}>{T.retirer[lang]}</button></span>
          </div>)}
          {vide && <p className={s.vide}>{T.vide[lang]}</p>}
          <p className={s.filet}>{prix(devis.eau) ? <>{prix(devis.eau)} <span>{T.parMois[lang]}</span></> : null}</p>
        </div>
      </div>

      <div className={s.quai}>
        <div className={s.tete}>
          <p className={s.intro}>{T.intro[lang]}</p>
          <div className={s.somme}>
            {vide ? <p className={s.rien}>{T.vide[lang]}</p> : <>
              <p className={s.fois}><strong>{prix(devis.cuivre)}</strong> {T.uneFois[lang]}</p>
              <p className={s.mois}>{prix(devis.eau) && <>{prix(devis.eau)} {T.parMois[lang]}<br /></>}{duree(devis.semaines, lang)} {T.travail[lang]}</p>
            </>}
          </div>
          <div className={s.offres} role="group" aria-label={T.verserOffre[lang]}>
            <p>{T.verserOffre[lang]}</p>
            <div>{(Object.keys(offres) as IdOffre[]).filter(o => offres[o].exemple).map(o => <button key={o} aria-pressed={JSON.stringify(depart(o)) === JSON.stringify(choix)} onClick={() => { verser(depart(o)); jouer('vague') }}>{offres[o].nom[lang]}<small>{fourchette(devisOffre(o)!.cuivre, lang)}</small></button>)}
              <button className={s.vider} disabled={vide} onClick={() => verser(null)}>{T.vider[lang]}</button></div>
          </div>
          <p className={s.mention}>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
        </div>

        <div className={s.atelier}>
          <h2>{T.choisir[lang]}</h2>
          <p>{T.choisirAide[lang]}</p>
          <p className={s.annonce} role="status" aria-live="polite" data-refus={geste?.quoi === 'refus' || undefined}>{annonce}</p>
          <fieldset><legend>{T.projets[lang]}</legend><ul>{(Object.keys(projets) as TypeProjet[]).map(p => lingot(`p:${p}`, devisProjet(p).cuivre))}</ul></fieldset>
          <fieldset className={s.reglages}><legend>{T.reglages[lang]}</legend>
            <div className={s.pages}><span id="nb-pages">{T.pages[lang]}</span>
              {aDesPages(choix) ? <span className={s.compteur} role="group" aria-labelledby="nb-pages"><button aria-label={T.moins[lang]} disabled={choix.pages <= 1} onClick={() => regler({ pages: choix.pages - 1 })}>−</button><output>{choix.pages}</output><button aria-label={T.plus[lang]} disabled={choix.pages >= reglages.pagesMax} onClick={() => regler({ pages: choix.pages + 1 })}>+</button></span> : <span className="petit">{T.sansPages[lang]}</span>}
            </div>
            <label className={s.style}><span>{T.style[lang]}</span><select value={choix.direction} disabled={vide} onChange={e => regler({ direction: e.target.value as Direction })}>{(Object.keys(directions) as Direction[]).map(d => <option key={d} value={d}>{directions[d].nom[lang]}</option>)}</select></label>
            <p className="petit">{T.styleAide[lang]}</p>
          </fieldset>
          <fieldset><legend>{T.options[lang]}</legend><ul>{(Object.keys(fonctions) as IdFonction[]).map(f => { const l = prixOption(f); return lingot(`f:${f}`, l.cuivre, l.cuivre[1] ? undefined : `${fourchette(l.eau, lang)} ${T.parMois[lang]}`) })}</ul></fieldset>
        </div>

        <div className={s.compte}>
          <h2>{T.detail[lang]}</h2>
          {vide ? <p>{T.vide[lang]}</p> : <>
            <dl>{devis.lignes.map(l => <div key={l.id}><dt>{l.nom[lang]}</dt>{l.compris ? <dd>{T.compris[lang]}</dd> : <>{prix(l.cuivre) && <dd>{prix(l.cuivre)}</dd>}{prix(l.eau) && <dd className={s.deau}>{prix(l.eau)} {T.chaque[lang]}</dd>}</>}</div>)}
              <div className={s.tout}><dt>{T.total[lang]}</dt><dd>{prix(devis.cuivre)}</dd>{prix(devis.eau) && <dd className={s.deau}>{prix(devis.eau)} {T.chaque[lang]}</dd>}</div></dl>
            <p className="petit">{T.arrondi[lang]} {mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
            <div className={s.suite}><Bouton vers="configurateur" suite={`?${versAdresse(choix)}`}>{T.continuer[lang]}</Bouton><Bouton vers="contact" genre="ligne" suite={`?sujet=devis&${versAdresse(choix)}`}>{T.devis[lang]}</Bouton></div>
          </>}
        </div>
      </div>
      <div ref={fantome} className={s.fantome} aria-hidden="true" />
    </section>
  )
}
