'use client'
import { useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { fournisseur, quantite } from './moteur'
import s from './Etude.module.css'

const LIGNES = [8, 9, 10, 11, 12, 13, 14]
const NOTES: Record<number, Record<Lang, string>> = {
  8: { fr: 'Des mots à la place d’un nombre', en: 'Words where a number should be' }, 9: { fr: 'La même référence deux fois, avec 7…', en: 'The same reference twice, with 7…' }, 11: { fr: 'Une espace au milieu du nombre', en: 'A space inside the number' },
  12: { fr: 'Des zéros devant, une virgule derrière', en: 'Leading zeros, trailing comma' }, 13: { fr: 'Des minuscules, et une espace à la fin', en: 'Lower case, and a space at the end' }, 14: { fr: '… puis avec 9', en: '… then with 9' },
}

/** Le classeur tel qu'il arrive, puis un champ pour éprouver la lecture des quantités. */
export function Arrivage({ lang }: { lang: Lang }) {
  const [onglet, setOnglet] = useState(1), [essai, setEssai] = useState('1 200'), fr = lang === 'fr', q = quantite(essai)
  return <div className={s.arrivage}>
    <figure className={s.classeur}>
      <div className={s.onglets} role="group" aria-label={fr ? 'Onglets du classeur' : 'Workbook sheets'}>{['Infos', 'Stock'].map((o, i) => <button key={o} type="button" aria-pressed={onglet === i} onClick={() => setOnglet(i)}>{o}</button>)}</div>
      {onglet ? <table>
        <tbody>
          <tr className={s.perdu}><th scope="row">1</th><td colSpan={3}>Stock disponible au 08/12/2026</td></tr>
          <tr className={s.perdu}><th scope="row">2</th><td colSpan={3} /></tr>
          <tr><th scope="row">3</th><th scope="col">Code article</th><th scope="col">Désignation</th><th scope="col">Stock dispo</th></tr>
          {LIGNES.map(i => { const l = fournisseur[i]
            return <tr key={i} data-note={i in NOTES || undefined}><th scope="row">{i + 4}</th><td>{l.ref}</td><td>{l.nom}</td><td><span className={s.cel}>{l.qte}{NOTES[i] && <span className={s.note}>{NOTES[i][lang]}</span>}</span></td></tr> })}
        </tbody>
      </table> : <table><tbody>{['Maison Nordique, espace professionnel', 'Fichier de stock envoyé chaque lundi.', '', 'Les quantités sont données à titre indicatif.'].map((t, i) => <tr key={i} className={s.perdu}><th scope="row">{i + 1}</th><td>{t}</td></tr>)}</tbody></table>}
      <figcaption>{fr ? 'Extrait du classeur de démonstration, fournisseur imaginaire. L’outil saute les lignes de titre et choisit l’onglet Stock.' : 'Extract from the demo workbook, imaginary supplier. It is in French, like the real tool: “sur commande” means “on order”.'}</figcaption>
    </figure>
    <div className={s.lire}>
      <label htmlFor="maj-essai">{fr ? 'Écrivez une quantité comme un fournisseur l’écrirait' : 'Write a quantity the way a supplier would'}</label>
      <input id="maj-essai" value={essai} maxLength={18} autoComplete="off" data-long={essai.length > 7 || undefined} onChange={e => setEssai(e.target.value)} />
      <p aria-live="polite" data-bon={q !== null}>{q !== null ? (fr ? `L’outil comprend ${q}.` : `The tool reads ${q}.`) : (fr ? 'L’outil ne devine pas : il met la ligne de côté.' : 'The tool does not guess: it sets the row aside.')}</p>
      <ul>{['6,0', '12.0', 'sur commande', '-3'].map(t => <li key={t}><button type="button" onClick={() => setEssai(t)}>{t}</button></li>)}</ul>
    </div>
  </div>
}
