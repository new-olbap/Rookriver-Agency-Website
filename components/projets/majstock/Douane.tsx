'use client'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { CodeBarres, Piece } from './Carton'
import { Depot } from './Depot'
import { estRefuse, gardes, telecharger, useDouane } from './etat'
import { FACE } from './iso'
import { boutique, fournisseur, propre } from './moteur'
import { phrase } from './phrases'
import s from './Douane.module.css'

const verdicts = {
  boutique: { fr: 'En boutique', en: 'Into the shop' }, inchange: { fr: 'Rien à changer', en: 'Nothing to change' },
  cote: { fr: 'Mis de côté', en: 'Set aside' }, inconnu: { fr: 'Retour à l’expéditeur', en: 'Return to sender' },
}

/** L'étiquette du carton est un vrai formulaire, posé sur l'image avec la même matrice que le reste du dépôt. */
function Poste({ lang }: { lang: Lang }) {
  const { lignes, r, refuses, choisi: i, corriger, choisir, basculer } = useDouane(), fr = lang === 'fr'
  const l = lignes[i], t = r.sorts[i], refusee = estRefuse(t, refuses), route = refusee ? 'cote' : t.route, n = lignes.length
  const suite = t.route === 'boutique' && !refusee ? (t.c.alerte ? { fr: 'Très grosse variation : à vérifier avant d’accepter.', en: 'Very large change: check it before you accept.' } : t.c.nature === 'rupture' ? { fr: 'L’article passe à zéro parce que le fournisseur l’a écrit, pas parce qu’il l’a oublié.', en: 'The item goes to zero because the supplier wrote it, not because they left it out.' } : { fr: 'La nouvelle quantité partira dans le fichier d’import.', en: 'The new quantity will go into the import file.' })[lang]
    : t.route === 'cote' && !refusee ? { fr: 'Le stock de la boutique ne bouge pas tant que la ligne n’est pas claire.', en: 'The shop’s stock does not move until the row is clear.' }[lang]
    : t.route === 'inconnu' ? { fr: 'Aucun article de la boutique ne porte cette référence.', en: 'No item in the shop carries this reference.' }[lang] : refusee ? { fr: 'Vous avez décoché cette ligne.', en: 'You unticked this row.' }[lang] : { fr: 'La boutique affiche déjà cette quantité.', en: 'The shop already shows this quantity.' }[lang]
  const jumelle = lignes[i === 3 ? 0 : 3].ref
  const essais: [string, Partial<typeof l>][] = [['sur commande', { qte: 'sur commande' }], ['0', { qte: '0' }], ['1 200', { qte: '1 200' }], ['4,5', { qte: '4,5' }], [fr ? `en double : ${propre(jumelle)}` : `duplicate: ${propre(jumelle)}`, { ref: jumelle }]]
  return <div className={s.poste}>
    <div className={s.gros}>
      <div className={s.origineGros}>
        <Piece nom="carton-haut" />
        <form className={s.fiche} style={{ transform: FACE }} onSubmit={e => e.preventDefault()}>
          <span className={s.exp}>Maison Nordique</span>
          <label className={s.champ}><span>{fr ? 'Référence' : 'Reference'}</span><input value={l.ref} maxLength={18} spellCheck={false} autoComplete="off" onChange={e => corriger(i, { ref: e.target.value })} /></label>
          <label className={`${s.champ} ${s.nombre}`}><span>{fr ? 'Quantité' : 'Quantity'}</span><input value={l.qte} maxLength={16} spellCheck={false} autoComplete="off" data-long={l.qte.length > 6 || undefined} onChange={e => corriger(i, { qte: e.target.value })} /></label>
          <CodeBarres texte={propre(l.ref)} />
        </form>
      </div>
    </div>
    <div className={s.avis}>
      <div className={s.passer}>
        <button type="button" onClick={() => choisir((i + n - 1) % n)} aria-label={fr ? 'Carton précédent' : 'Previous box'}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3 6 10l7 7" /></svg></button>
        <span>{fr ? `Carton ${i + 1} sur ${n}` : `Box ${i + 1} of ${n}`}<br />{l.nom}{l.coloris && `, ${l.coloris.toLowerCase()}`}</span>
        <button type="button" onClick={() => choisir((i + 1) % n)} aria-label={fr ? 'Carton suivant' : 'Next box'}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 3 7 7-7 7" /></svg></button>
      </div>
      <div aria-live="polite" className={s.verdict} data-route={route}>
        <strong key={`${i}${route}`}>{verdicts[route][lang]}</strong>
        <q>{phrase(t, lang, refusee)}</q>
        <p>{suite}</p>
      </div>
      <fieldset className={s.essais}>
        <legend>{fr ? 'Écrivez sur l’étiquette, ou essayez :' : 'Write on the label, or try:'}</legend>
        {essais.map(([t, m]) => <button key={t} type="button" onClick={() => corriger(i, m)}>{t}</button>)}
        {l.ref !== fournisseur[i].ref || l.qte !== fournisseur[i].qte ? <button type="button" className={s.sobre} onClick={() => corriger(i, fournisseur[i])}>{fr ? 'Remettre l’original' : 'Restore the label'}</button>
          : t.route === 'boutique' && <button type="button" className={s.sobre} onClick={() => basculer(t.c.sku)}>{refusee ? (fr ? 'Accepter cette ligne' : 'Accept this row') : (fr ? 'Refuser cette ligne' : 'Decline this row')}</button>}
      </fieldset>
    </div>
  </div>
}

function Registre({ lang }: { lang: Lang }) {
  const e = useDouane(), { lignes, r, refuses, choisi, corriger, choisir, basculer } = e, fr = lang === 'fr'
  const n = gardes(e).length, urgents = r.changements.filter(c => c.nature).length
  return <div className={s.registre}>
    <div className={s.tete}>
      <h3>{fr ? 'Le registre' : 'The register'}</h3>
      <p>{fr ? `${r.changements.length} mises à jour, ${r.inchanges} inchangés, ${r.exclus.length} exclus, ${r.absents.length} absents, ${r.inconnus.length} inconnus. Les mêmes cartons, en lignes : tout s’y corrige aussi.` : `${r.changements.length} updates, ${r.inchanges} unchanged, ${r.exclus.length} excluded, ${r.absents.length} missing, ${r.inconnus.length} unknown. The same boxes, as rows: you can correct everything here too.`}</p>
      <label className={s.case}><input type="checkbox" checked={e.urgents} onChange={x => e.seulementUrgents(x.target.checked)} /><span>{fr ? `Seulement les ruptures et les retours en stock (${urgents})` : `Only items sold out or back in stock (${urgents})`}</span></label>
    </div>
    <div className={s.tableau} tabIndex={0} role="region" aria-label={fr ? 'Registre des lignes, à faire défiler' : 'Register of rows, scrollable'} data-lenis-prevent="">
      <table>
        <thead><tr><th scope="col">{fr ? 'Appliquer' : 'Apply'}</th><th scope="col">{fr ? 'Référence' : 'Reference'}</th><th scope="col">{fr ? 'Produit' : 'Product'}</th><th scope="col">{fr ? 'Quantité' : 'Quantity'}</th><th scope="col">{fr ? 'Décision' : 'Decision'}</th></tr></thead>
        <tbody>
          {lignes.map((l, i) => { const t = r.sorts[i], refusee = estRefuse(t, refuses)
            return <tr key={i} data-choisi={choisi === i || undefined} data-route={refusee ? 'cote' : t.route}>
              <td>{t.route === 'boutique' && <label className={s.coche}><input type="checkbox" checked={!refusee} onChange={() => basculer(t.c.sku)} /><span className="vh">{fr ? 'Appliquer' : 'Apply'} {t.c.sku}</span></label>}</td>
              <td><input aria-label={fr ? `Référence, ligne ${i + 2}` : `Reference, row ${i + 2}`} value={l.ref} maxLength={18} spellCheck={false} onFocus={() => choisir(i)} onChange={x => corriger(i, { ref: x.target.value })} /></td>
              <td>{l.nom}{l.coloris && `, ${l.coloris.toLowerCase()}`}</td>
              <td><input aria-label={fr ? `Quantité, ligne ${i + 2}` : `Quantity, row ${i + 2}`} value={l.qte} maxLength={16} spellCheck={false} onFocus={() => choisir(i)} onChange={x => corriger(i, { qte: x.target.value })} /></td>
              <td>{phrase(t, lang, refusee)}</td>
            </tr> })}
          {r.absents.map(sku => { const a = boutique.find(b => b.sku === sku)!
            return <tr key={sku} data-route="absent"><td /><td>{sku}</td><td>{a.titre}</td><td>{a.stock}</td><td>{fr ? 'Absent du fichier fournisseur : stock laissé tel quel' : 'Missing from the supplier’s file: stock left as it is'}</td></tr> })}
        </tbody>
      </table>
    </div>
    <div className={s.pied}>
      <button type="button" className={s.sortir} disabled={!n} onClick={telecharger}>{fr ? `Télécharger le fichier pour Shopify (${n})` : `Download the file for Shopify (${n})`}</button>
      <p aria-live="polite">{e.parti ? (fr ? 'Fichier téléchargé : inventaire_a_importer.csv.' : 'File downloaded: inventaire_a_importer.csv.') : fr ? 'Un vrai fichier CSV, avec les 23 colonnes de l’export.' : 'A real CSV file, with the export’s 23 columns.'}{lang === 'en' && ' Product names stay in French, as in the demo files.'}</p>
      <button type="button" className={s.zero} onClick={e.remettre}>{fr ? 'Tout remettre comme au départ' : 'Reset everything'}</button>
    </div>
  </div>
}

export function Douane({ lang }: { lang: Lang }) {
  const fr = lang === 'fr'
  return <>
    <div className={s.titre}>
      <h2>{fr ? 'Corrigez une étiquette, le carton change de route' : 'Correct a label and the box changes route'}</h2>
      <p>{fr ? 'Vingt et une lignes du fichier, vingt et un cartons. Prenez-en un, écrivez dessus.' : 'Twenty-one rows in the file, twenty-one boxes. Pick one up and write on it.'}<small>{ui.marqueReelLong[lang]}</small></p>
    </div>
    <div className={s.douane}><Depot lang={lang} /><Poste lang={lang} /></div>
    <Registre lang={lang} />
    <p className={s.vrai}>{fr ? 'Cette page n’est pas l’outil : c’est sa démonstration. Elle applique les mêmes règles à un fichier d’exemple déjà chargé. Dans le vrai, vous déposez votre propre fichier Excel ou CSV et l’export de votre boutique, vous vérifiez l’onglet et les colonnes, et vous repartez aussi avec un rapport Excel.' : 'This page is not the tool: it is a demonstration of it. It applies the same rules to a sample file that is already loaded. In the real one, you drop in your own Excel or CSV file and your shop’s export, check the sheet and the columns, and also leave with an Excel report.'}</p>
  </>
}
