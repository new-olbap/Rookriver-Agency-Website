'use client'
import type { Lang } from '@/lib/i18n'
import { gardes, telecharger, useDouane } from './etat'
import { alertes, natures, raison } from './phrases'
import s from './Ecran.module.css'

/** Extrait de l'écran réel reconstruit en HTML : mêmes blocs, mêmes mots, mêmes couleurs. Il partage l'état de la douane. */
export function Ecran({ lang, id }: { lang: Lang; id: string }) {
  const e = useDouane(), { r, refuses } = e, fr = lang === 'fr', n = gardes(e).length
  const nbAlertes = r.changements.filter(c => c.alerte).length, nbUrgents = r.changements.filter(c => c.nature).length
  return <div className={s.outil}><div className={s.dans}>
    <h3>{fr ? 'Mettre à jour le stock' : 'Update stock'}</h3>
    <p className={s.gris}>{fr ? 'Vos fichiers restent sur votre ordinateur : rien n’est envoyé.' : 'Your files stay on your computer: nothing is sent.'}</p>
    <div className={s.depots}>
      <div><b>{fr ? '1. Fichier du fournisseur' : '1. Supplier’s file'}</b><span className={s.gris}>{fr ? 'Excel (.xlsx) ou CSV, tel qu’il arrive' : 'Excel (.xlsx) or CSV, just as it arrives'}</span><span className={s.ok}>fournisseur_maison_nordique.xlsx</span></div>
      <div><b>{fr ? '2. Export d’inventaire Shopify' : '2. Shopify inventory export'}</b><span className={s.gris}>{fr ? 'Produits › Inventaire › Exporter' : 'Products › Inventory › Export'}</span><span className={s.ok}>export_shopify_boutique_demo.csv</span></div>
    </div>
    <dl className={s.compte}>{([[fr ? 'Mises à jour' : 'Updates', r.changements.length], [fr ? 'Inchangés' : 'Unchanged', r.inchanges], [fr ? 'Exclus' : 'Excluded', r.exclus.length], [fr ? 'Absents chez le fournisseur' : 'Missing at the supplier', r.absents.length]] as const).map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
    <h4>{fr ? 'Changements proposés' : 'Proposed changes'}</h4>
    {nbAlertes > 0 && <p className={s.alerte}>{fr ? `${nbAlertes} changement(s) très important(s) : vérifiez qu’il ne s’agit pas d’une erreur du fournisseur.` : `${nbAlertes} very large change(s): check that it is not a supplier’s mistake.`}</p>}
    <label className={s.filtre}><input type="checkbox" checked={e.urgents} onChange={x => e.seulementUrgents(x.target.checked)} />{fr ? `Seulement les ruptures et les retours en stock (${nbUrgents})` : `Only items sold out or back in stock (${nbUrgents})`}</label>
    <div className={s.table} tabIndex={0} role="region" aria-label={(fr ? 'Changements proposés' : 'Proposed changes') + (id === 'mobile' ? (fr ? ', sur téléphone' : ', on a phone') : '')}><table>
      <thead><tr>{(fr ? ['Appliquer', 'Référence', 'Produit', 'Changement', 'Type', 'Alerte'] : ['Apply', 'Reference', 'Product', 'Change', 'Type', 'Alert']).map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
      <tbody>{r.changements.map(c => <tr key={c.sku} data-non={refuses.has(c.sku) || undefined}>
        <td><label className={s.coche}><input type="checkbox" id={`${id}-${c.sku}`} checked={!refuses.has(c.sku)} onChange={() => e.basculer(c.sku)} /><span className="vh">{fr ? 'Appliquer' : 'Apply'} {c.sku}</span></label></td>
        <td>{c.sku}</td><td>{c.produit}</td><td><b>{c.actuel} → {c.nouveau}</b></td><td data-type={c.nature}>{natures[lang][c.nature]}</td><td className={s.ambre}>{alertes[lang][c.alerte]}</td>
      </tr>)}</tbody>
    </table></div>
    {r.exclus.length > 0 && <><h4>{fr ? 'Lignes mises de côté' : 'Rows set aside'}</h4><ul>{r.exclus.map(x => <li key={x.reference}>{!fr && x.raison.genre === 'vide' ? `(row ${x.raison.ligne})` : x.reference} <span className={s.gris}>{raison(x.raison, lang)}</span></li>)}</ul></>}
    {r.absents.length > 0 && <><h4>{fr ? 'Absentes du fichier fournisseur (stock laissé tel quel)' : 'Missing from the supplier’s file (stock left as it is)'}</h4><p className={s.gris}>{r.absents.join(', ')}</p></>}
    <button type="button" className={s.noir} disabled={!n} onClick={telecharger}>{fr ? `Télécharger le fichier pour Shopify (${n})` : `Download the file for Shopify (${n})`}</button>
  </div></div>
}
