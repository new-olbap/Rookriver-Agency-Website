import type { ReactNode } from 'react'
import type { L, Lang } from '@/lib/i18n'
import type { Mode, Objet } from './journee'
import { objets } from './textes'
import s from './document.module.css'

/** Ce qu'Inès écrit une fois. Tout le reste s'en déduit. */
export type Souci = 'roue' | 'freins' | 'pneu'
export type Fiche = { nom: string; velo: string; souci: Souci; jour: string }
export const soucis: Record<Souci, { nom: L; travail: L; piece: L; prix: number }> = {
  roue: { nom: { fr: 'Roue arrière voilée', en: 'Buckled back wheel' }, travail: { fr: 'Dévoiler la roue, changer 3 rayons', en: 'True the wheel, replace 3 spokes' }, piece: { fr: '3 rayons de 292 mm', en: '3 spokes, 292 mm' }, prix: 38 },
  freins: { nom: { fr: 'Freins qui grincent', en: 'Squealing brakes' }, travail: { fr: 'Changer les 4 patins, régler les freins', en: 'Fit 4 brake pads, adjust the brakes' }, piece: { fr: '4 patins de 70 mm', en: '4 brake pads, 70 mm' }, prix: 32 },
  pneu: { nom: { fr: 'Pneu avant à plat', en: 'Flat front tyre' }, travail: { fr: 'Changer la chambre à air avant', en: 'Replace the front inner tube' }, piece: { fr: '1 chambre à air 700 × 35', en: '1 inner tube, 700 × 35' }, prix: 16 },
}
export const exemple: Record<Lang, Fiche> = {
  fr: { nom: 'Camille Roussel', velo: 'Vélo de ville bleu', souci: 'roue', jour: 'ce soir' },
  en: { nom: 'Camille Roussel', velo: 'Blue city bike', souci: 'roue', jour: 'tonight' },
}
export const mots = {
  fr: { nom: 'Nom', velo: 'Vélo', souci: 'Problème', jour: 'Pour', travail: 'À faire', prix: 'Prix', piece: 'Pièce', dest: 'Pour', message: 'Message', paye: 'Payé', tel: 'Appeler' },
  en: { nom: 'Name', velo: 'Bike', souci: 'Problem', jour: 'For', travail: 'To do', prix: 'Price', piece: 'Part', dest: 'For', message: 'Message', paye: 'Paid', tel: 'Call' },
}
export const SUITE = ['devis', 'commande', 'rappel', 'facture'] as const
export const prix = (n: number, lang: Lang) => lang === 'fr' ? `${n} €` : `€${n}`

/** Les lignes d'un document : [intitulé, valeur]. Un document ne contient que des mots de la fiche, ou ce que la réparation implique. */
export function lignes(o: Objet, f: Fiche, lang: Lang): [string, string][] {
  const m = mots[lang], q = soucis[f.souci], prenom = f.nom.trim().split(' ')[0] || '…', nom = f.nom.trim() || '…'
  switch (o) {
    case 'demande': return [[m.nom, nom], [m.velo, f.velo], [m.souci, q.nom[lang]], [m.jour, f.jour || '…']]
    case 'devis': return [[m.nom, nom], [m.travail, q.travail[lang]], [m.prix, prix(q.prix, lang)]]
    case 'commande': return [[m.piece, q.piece[lang]], [m.dest, f.velo.trim() ? `${nom}, ${f.velo.trim().replace(/^\p{Lu}(?=\p{Ll})/u, x => x.toLowerCase())}` : nom]]
    case 'rappel': return [[m.message, lang === 'fr' ? `Bonjour ${prenom}, votre vélo est prêt. Vous pouvez passer ${f.jour || '…'}.` : `Hello ${prenom}, your bike is ready. You can pick it up ${f.jour || '…'}.`]]
    case 'facture': return [[m.nom, nom], [m.travail, q.travail[lang]], [m.paye, prix(q.prix, lang)]]
  }
}
/** Avant : à force de recopier, les mots s'abîment. */
const barre = (faux: string, vrai: string) => <><s>{faux}</s> {vrai}</>
const abimes: Partial<Record<Objet, (l: [string, string][], lang: Lang) => [string, ReactNode][]>> = {
  devis: l => [[l[0][0], 'Camille Rousel'], ...l.slice(1)],
  commande: (l, lang) => [[l[0][0], lang === 'fr' ? <>3 rayons {barre('229', '292')} mm</> : <>3 spokes, {barre('229', '292')} mm</>], [l[1][0], 'C. Rousel']],
  rappel: (_, lang) => [[mots[lang].tel, <>06 39 98 {barre('41', '14')} 27</>], [mots[lang].nom, 'Mme Roussel']],
  facture: l => [[l[0][0], 'Camille Rousset'], ...l.slice(1)],
}
const usure: Record<Objet, number> = { demande: 0, devis: .3, commande: .55, rappel: .75, facture: 1 }

export function Document({ lang, mode, objet, fermer }: { lang: Lang; mode: Mode; objet: Objet; fermer: () => void }) {
  const o = objets.find(x => x.id === objet)!, l = lignes(objet, exemple[lang], lang), u = usure[objet]
  return (
    <section className={s.panneau} data-mode={mode} aria-label={o.nom[lang]} aria-live="polite">
      <div key={objet + mode} className={s.feuille} data-neuf={objet === 'demande' || undefined} style={mode === 'avant' ? { fontVariationSettings: `'INFM' ${u * 100}, 'BNCE' ${u * 60}` } : undefined}>
        <h3>{o.nom[lang]}</h3>
        <dl>{(mode === 'avant' ? abimes[objet]?.(l, lang) ?? l : l).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <p>{o.dit[mode][lang]}</p>
      <button className={s.fermer} onClick={fermer} aria-label={lang === 'fr' ? 'Fermer' : 'Close'}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
    </section>
  )
}
