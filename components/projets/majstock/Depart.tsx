'use client'
import { useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, useProgression, useReduit } from '@/lib/mouvement'
import { Piece } from './Carton'
import { gardes, telecharger, useDouane } from './etat'
import { FACE } from './iso'
import { boutique } from './moteur'
import s from './Etude.module.css'

/** Le carton s'ouvre : dedans, le fichier que le visiteur vient de préparer. La feuille glisse entre deux images, le fond et le devant. */
export function Depart({ lang }: { lang: Lang }) {
  const e = useDouane(), l = gardes(e), fr = lang === 'fr', reduit = useReduit()
  const scene = useRef<HTMLDivElement>(null), feuille = useRef<HTMLSpanElement>(null)
  useProgression(scene, p => { feuille.current!.style.translate = `0 ${reduit ? 0 : (1 - lisser(.2, .47, borner(p))) * 1.4}em` })
  return <div ref={scene} className={s.ouvert}>
    <div className={s.origineOuvert}>
      <Piece nom="ouvert" />
      <span className={s.fente}><span className={s.feuille} style={{ transform: FACE }}><span ref={feuille}>
        <b>inventaire_a_importer.csv</b>
        <table aria-label={fr ? 'Contenu du fichier' : 'File contents'}><thead><tr><th scope="col">SKU</th><th scope="col">On hand (current)</th><th scope="col">On hand (new)</th></tr></thead>
          <tbody>{l.map(c => <tr key={c.sku}><td>{boutique[c.article].sku}</td><td>{c.actuel}</td><td>{c.nouveau}</td></tr>)}</tbody></table>
        {!l.length && <em>{fr ? 'Vous avez tout refusé : le fichier serait vide.' : 'You declined everything: the file would be empty.'}</em>}
      </span></span></span>
      <Piece nom="ouvert-devant" />
      <button type="button" className={s.emporter} style={{ transform: FACE }} disabled={!l.length} onClick={telecharger}>{e.parti ? (fr ? 'Fichier emporté' : 'File taken') : fr ? 'Emporter le fichier' : 'Take the file'}</button>
    </div>
  </div>
}
