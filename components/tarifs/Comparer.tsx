'use client'
import { Fragment, useRef, useState, type ReactNode } from 'react'
import { Icone } from '@/components/Icone'
import { Titre } from '@/components/Titre'
import { directions, fonctions, mention, offres, projets, provisoire, valide, type IdFonction, type IdOffre } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { L, Lang } from '@/lib/i18n'
import { chiffrer, duree, fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { versBassin } from './Ecluses'
import { useBassin } from './etat'
import { depart } from './pile'
import s from './Comparer.module.css'

const C = T.comparer, IDS = Object.keys(offres) as IdOffre[], PRIX = IDS.filter(o => offres[o].exemple)
const groupes = [
  { nom: C.groupes.options, f: ['seo', 'reservation', 'paiement', 'cms', 'multilingue', 'comptes', 'tableau', 'animations', 'troisd'] },
  { nom: C.groupes.auto, f: ['automatisation'] }, { nom: C.groupes.ia, f: ['ia'] }, { nom: C.groupes.maintenance, f: ['maintenance'] },
] as { nom: L; f: IdFonction[] }[]

/** Un vrai tableau. Au téléphone, deux colonnes sur quatre, et celle de droite change au doigt. */
export function Comparer({ lang }: { lang: Lang }) {
  const [ajouts, setAjouts] = useState<Partial<Record<IdOffre, IdFonction[]>>>({}), [vue, setVue] = useState<IdOffre | null>(null), [diff, setDiff] = useState(false), [deux, setDeux] = useState<[IdOffre, IdOffre]>(['essentiel', 'signature']), [dit, setDit] = useState('')
  const depuis = useRef([0, 0]), verser = useBassin(b => b.verser)
  const choix = (o: IdOffre) => { const c = depart(o); return { ...c, fonctions: [...c.fonctions, ...(ajouts[o] ?? [])] } }
  const devis = Object.fromEntries(PRIX.map(o => [o, chiffrer(choix(o))]))
  const place = (o: IdOffre) => o === deux[0] ? 'a' : o === deux[1] ? 'b' : undefined
  const changer = (cote: 0 | 1, o: IdOffre) => setDeux(d => d[1 - cote] === o ? [d[1], d[0]] : cote ? [d[0], o] : [o, d[1]])
  const tourner = (sens: number) => { const L = IDS.filter(o => o !== deux[0]); changer(1, L[(L.indexOf(deux[1]) + sens + L.length) % L.length]); jouer('goutte') }
  const ajouter = (o: IdOffre, f: IdFonction) => {
    const l = ajouts[o] ?? [], n = l.includes(f) ? l.filter(x => x !== f) : [...l, f], c = depart(o), d = chiffrer({ ...c, fonctions: [...c.fonctions, ...n] })
    setAjouts({ ...ajouts, [o]: n }); setDit(C.dit[lang].replace('{o}', offres[o].nom[lang]).replace('{x}', `${fourchette(d.cuivre, lang)} ${T.uneFois[lang]}, ${fourchette(d.eau, lang)} ${T.parMois[lang]}`)); jouer(l.includes(f) ? 'goutte' : 'cuivre')
  }
  const cle = (o: IdOffre) => ({ 'data-place': place(o), 'data-vue': vue === o || undefined })
  /** `valeurs` sert à savoir si la ligne diffère ; la colonne « Sur mesure » n'entre pas dans la comparaison. */
  const ligne = (k: string, nom: string, valeurs: string[], cellule: (o: IdOffre, i: number) => ReactNode, libre: string = C.libre[lang], aide?: string) => { const cache = diff && valeurs.every(v => v === valeurs[0]); return <Fragment key={k}>
    <tr hidden={cache}>
      <th scope="row">{nom}{aide && <small className={s.aide}>{aide}</small>}</th>
      {IDS.map((o, i) => <td key={o} {...cle(o)}>{offres[o].exemple ? cellule(o, i) : <span className={s.libre}>{libre}</span>}</td>)}
    </tr>
    {/* au téléphone, la première colonne est trop étroite : l'explication passe dessous, sur toute la largeur */}
    {aide && <tr className={s.dessous} hidden={cache}><td colSpan={5}>{aide}</td></tr>}
  </Fragment> }
  const simple = (k: string, nom: string, f: (o: IdOffre) => string, libre?: string) => ligne(k, nom, PRIX.map(f), o => f(o), libre)
  const etat = (o: IdOffre, f: IdFonction) => (depart(o).fonctions.includes(f) ? 'compris' : ajouts[o]?.includes(f) ? 'ajoute' : '')
  const titre = (nom: string, lignes: ReactNode, cache: boolean) => <tbody hidden={cache}><tr className={s.groupe}><th colSpan={5} scope="rowgroup">{nom}</th></tr>{lignes}</tbody>

  return (
    <section data-theme="chaux" className={s.comparer} aria-labelledby="comparer-titre">
      <div className={s.haut}>
        <Titre taille={2} id="comparer-titre">{C.titre[lang]}</Titre>
        <p>{C.texte[lang]}</p>
      </div>
      <div className={s.reglages}>
        <label className={s.bascule}><input type="checkbox" checked={diff} onChange={e => setDiff(e.target.checked)} />{C.differences[lang]}</label>
        <div className={s.paire}>
          {([0, 1] as const).map(k => <select key={k} aria-label={(k ? C.droite : C.gauche)[lang]} value={deux[k]} onChange={e => changer(k, e.target.value as IdOffre)}>{IDS.map(o => <option key={o} value={o}>{offres[o].nom[lang]}</option>)}</select>)}
          <p className="petit">{C.balayer[lang]}</p>
        </div>
      </div>
      <p className="vh" aria-live="polite">{dit}</p>
      <table className={s.table} onTouchStart={e => { depuis.current = [e.touches[0].clientX, e.touches[0].clientY] }} onTouchEnd={e => { const x = e.changedTouches[0].clientX - depuis.current[0], y = e.changedTouches[0].clientY - depuis.current[1]; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 2) tourner(-Math.sign(x)) }}>
        <caption className="vh">{C.legende[lang]}. {mention[lang]}</caption>
        <colgroup>{[0, 1, 2, 3, 4].map(i => <col key={i} />)}</colgroup>
        <thead><tr><th scope="col"><span className="vh">{C.ligne[lang]}</span></th>
          {IDS.map(o => <th key={o} scope="col" {...cle(o)}>
            <button aria-pressed={vue === o} aria-label={C.surligner[lang].replace('{x}', offres[o].nom[lang])} onClick={() => setVue(vue === o ? null : o)}>{offres[o].nom[lang]}</button>
            <span className={s.prix}>{devis[o] ? <>{fourchette(devis[o].cuivre, lang)}<small>{fourchette(devis[o].eau, lang)} {T.parMois[lang]}</small></> : C.prixDevis[lang]}</span>
          </th>)}
        </tr></thead>
        {titre(C.groupes.creation[lang], <>
          {simple('projet', C.projet[lang], o => depart(o).projets.map(p => projets[p].nom[lang]).join(', '))}
          {simple('pages', C.pages[lang], o => String(depart(o).pages))}
          {simple('style', C.style[lang], o => directions[depart(o).direction].nom[lang])}
          {simple('duree', C.duree[lang], o => duree(devis[o].semaines, lang), C.prixDevis[lang])}
        </>, false)}
        {groupes.map(g => <Fragment key={g.nom.fr}>{titre(g.nom[lang], g.f.map(f => ligne(f, fonctions[f].nom[lang], PRIX.map(o => etat(o, f)), o => {
          const e = etat(o, f)
          return e === 'compris' ? <span className={s.compris}><Icone nom="coche" taille="1.2em" />{C.compris[lang]}</span>
            : <label className={s.ajout} data-oui={e || undefined}><input type="checkbox" checked={!!e} onChange={() => ajouter(o, f)} /><span aria-hidden="true">{(e ? C.ajoute : C.ajouter)[lang]}</span><span className="vh">{fonctions[f].nom[lang]}, {offres[o].nom[lang]}</span></label>
        }, C.libre[lang], fonctions[f].aide[lang])), diff && g.f.every(f => PRIX.every(o => etat(o, f) === etat(PRIX[0], f))))}</Fragment>)}
        {titre(C.groupes.recurrent[lang], simple('mois', C.mois[lang], o => fourchette(devis[o].eau, lang), C.prixDevis[lang]), diff && PRIX.every(o => devis[o].eau.join() === devis[PRIX[0]].eau.join()))}
        <tfoot><tr><td />{IDS.map(o => <td key={o} {...cle(o)}>{offres[o].exemple && <button className={s.verser} onClick={() => { verser(choix(o)); versBassin(); jouer('vague') }}>{C.verser[lang]}<span className="vh"> {offres[o].nom[lang]}</span></button>}</td>)}</tr></tfoot>
      </table>
      <p className={`petit ${s.mention}`}>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
    </section>
  )
}
