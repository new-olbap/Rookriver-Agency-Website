'use client'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import s from './Boutique.module.css'
import { Fendu } from './Fendu'
import { motValable, useMaison } from './magasin'
import m from './monde.module.css'
import { notes } from './notes'
import { boutique as t, formats, mobile } from './textes'
import { Vitrine } from './Vitrine'

const prix = (n: number, lang: Lang) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/** met un flacon au panier ; deux flacons identiques font une ligne de deux */
function ajouter(taille: number, mot: string) {
  const { panier, regler } = useMaison.getState(), i = panier.findIndex(a => a.taille === taille && a.mot === mot)
  regler({ panier: i < 0 ? [...panier, { taille, mot, n: 1 }] : panier.map((a, j) => j === i ? { ...a, n: a.n + 1 } : a), ouvert: true }); jouer('cuivre')
}

function Contenances({ nom, choix, choisir, lang }: { nom: string; choix: number; choisir: (i: number) => void; lang: Lang }) {
  return (
    <fieldset className={s.formats}>
      <legend>{t.contenance[lang]}</legend>
      {formats.map((f, i) => (
        <label key={f.ml}><input type="radio" name={nom} checked={choix === i} onChange={() => choisir(i)} /><b>{f.ml} ml</b></label>
      ))}
    </fieldset>
  )
}

export function Boutique({ lang }: { lang: Lang }) {
  const { mot: perso, panier, regler } = useMaison(), mot = perso || notes[0].mot[lang]
  const [choix, setChoix] = useState(1), [saisie, setSaisie] = useState<string | null>(null), f = formats[choix], faute = saisie !== null && !motValable(saisie.trim())
  useEffect(() => { // le verre se retaille quand on arrête d'écrire
    const x = saisie?.trim().toLocaleUpperCase(lang); if (!x || !motValable(x)) return
    const id = setTimeout(() => regler({ mot: x }), 600); return () => clearTimeout(id)
  }, [saisie, lang, regler])
  const n = panier.reduce((a, b) => a + b.n, 0)
  return (
    <section data-theme="ambre-clair" className={`${m.section} ${m.biais} ${s.boutique}`}>
      <div className={s.scene} data-curseur={lang === 'fr' ? 'Éclairer' : 'Light it'}><Vitrine jour mot={mot} mur={`${f.ml} ml`} actif echelle={f.echelle} marge={.09} etiquette={t.tableau[lang]} /></div>
      <form className={s.fiche} onSubmit={e => { e.preventDefault(); if (!faute) ajouter(f.ml, saisie?.trim().toLocaleUpperCase(lang) || mot) }}>
        <Fendu>{t.titre[lang]}</Fendu>
        <p className={s.nom}><b>{t.nom[lang]}</b> <output>{prix(f.prix, lang)}</output></p>
        <p>{t.texte[lang]}</p>
        <Contenances nom="contenance" choix={choix} choisir={setChoix} lang={lang} />
        <label className={s.mot}><span>{t.mot[lang]}</span>
          <input value={saisie ?? mot} onChange={e => setSaisie(e.target.value)} maxLength={7} autoComplete="off" spellCheck={false} aria-invalid={faute} aria-describedby="eclat-aide" />
        </label>
        <p id="eclat-aide" className={s.aide} data-faute={faute || undefined}>{t.aide[lang]}</p>
        <div className={s.actions}>
          <button className={s.plein}>{t.ajouter[lang]}</button>
          <button type="button" className={s.nu} onClick={() => regler({ ouvert: true })}>{t.panier[lang]} ({n})</button>
        </div>
        <p className={s.demo}>{t.demo[lang]}</p>
        <details><summary>{t.composition[lang]}</summary><dl>{notes.map((x, i) => <div key={i}><dt>{x.nom[lang]}</dt><dd>{x.matieres[lang]}</dd></div>)}</dl></details>
        <details><summary>{t.verre[lang]}</summary><p>{t.verreTexte[lang]}</p></details>
      </form>
      <Panier lang={lang} />
    </section>
  )
}

/** Le dernier bouton du panier vient de disparaître : le foyer passe à la phrase qui le remplace. */
const lire = (e: HTMLElement | null) => e?.focus()

function Panier({ lang }: { lang: Lang }) {
  const { panier, ouvert, regler } = useMaison(), dlg = useRef<HTMLDialogElement>(null), [fini, setFini] = useState(false)
  useEffect(() => { const d = dlg.current!; if (ouvert && !d.open) { setFini(false); d.showModal() } else if (!ouvert && d.open) d.close() }, [ouvert])
  const fermer = () => regler({ ouvert: false }), cout = (ml: number) => formats.find(f => f.ml === ml)!.prix
  const changer = (i: number, d: number) => regler({ panier: panier.map((a, j) => j === i ? { ...a, n: a.n + d } : a).filter(a => a.n > 0) })
  return (
    <dialog ref={dlg} className={s.panier} data-theme="ambre-miel" aria-label={t.panier[lang]} onClose={fermer} onClick={e => { if (e.target === dlg.current) fermer() }} data-lenis-prevent>
      <div className={s.tiroir}>
        <header><h2>{t.panier[lang]}</h2><button type="button" className={s.nu} onClick={fermer}>{t.fermer[lang]}</button></header>
        {panier.length === 0 ? <p ref={lire} tabIndex={-1} className={s.vide}>{(fini ? t.fin : t.vide)[lang]}</p> : <>
          <ul>
            {panier.map((a, i) => (
              <li key={a.taille + a.mot}>
                <span className={s.vignette}><i style={{ height: `${[76, 87, 100][formats.findIndex(f => f.ml === a.taille)]}%` }} /></span>
                <span className={s.ligne}><b>{a.mot}</b>{t.nom[lang]}, {a.taille} ml<br />{prix(cout(a.taille), lang)}</span>
                <span className={s.compte}><button type="button" aria-label={`${t.moins[lang]} : ${a.mot}`} onClick={() => changer(i, -1)}>−</button><output>{a.n}</output><button type="button" aria-label={`${t.plus[lang]} : ${a.mot}`} onClick={() => changer(i, 1)}>+</button></span>
              </li>
            ))}
          </ul>
          <p className={s.total}>{t.total[lang]} <b>{prix(panier.reduce((x, a) => x + a.n * cout(a.taille), 0), lang)}</b></p>
          <button type="button" className={s.plein} onClick={() => { setFini(true); regler({ panier: [] }); jouer('reussite') }}>{t.finir[lang]}</button>
        </>}
        <p className={s.demo}>{t.demo[lang]}</p>
      </div>
    </dialog>
  )
}

export function Telephone({ lang }: { lang: Lang }) {
  const perso = useMaison(x => x.mot), n = useMaison(x => x.panier.reduce((a, b) => a + b.n, 0)), regler = useMaison(x => x.regler), [note, setNote] = useState(0), [choix, setChoix] = useState(1), mot = note ? notes[note].mot[lang] : perso || notes[0].mot[lang], x = notes[note]
  return (
    <section data-theme="ambre-feu" className={`${m.section} ${m.biaisDroit} ${s.mobile}`}>
      <div className={s.dit}><Fendu>{mobile.titre[lang]}</Fendu><ul>{mobile.points.map((p, i) => <li key={i}>{p[lang]}</li>)}</ul></div>
      <div className={s.telephone} role="group" aria-label={mobile.ecran[lang]}>
        <div className={s.ecran}>
          <p className={s.barre}><b>ÉCLAT</b><button type="button" onClick={() => regler({ ouvert: true })}>{t.panier[lang]} ({n})</button></p>
          <div className={s.scene}><Vitrine mot={mot} note={note} mur="ÉCLAT" actif marge={.03} etiquette={t.tableau[lang]} /></div>
          <div className={s.feuille}>
            <fieldset className={s.rangee}><legend className="vh">{lang === 'fr' ? 'Note' : 'Note'}</legend>{notes.map((y, i) => <label key={i}><input type="radio" name="note-tel" checked={note === i} onChange={() => setNote(i)} /><b>{y.nom[lang]}</b></label>)}</fieldset>
            <p aria-live="polite">{x.matieres[lang][0].toUpperCase() + x.matieres[lang].slice(1)}.</p>
            <fieldset className={s.rangee}><legend className="vh">{t.contenance[lang]}</legend>{formats.map((y, i) => <label key={y.ml}><input type="radio" name="ml-tel" checked={choix === i} onChange={() => setChoix(i)} /><b>{y.ml} ml</b></label>)}</fieldset>
            <button type="button" className={s.plein} onClick={() => ajouter(formats[choix].ml, mot)}>{t.ajouter[lang]} <span>{prix(formats[choix].prix, lang)}</span></button>
          </div>
        </div>
      </div>
    </section>
  )
}
