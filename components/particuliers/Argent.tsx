'use client'
import { argent as T, projets } from '@/content/particuliers'
import { fonctions } from '@/content/tarifs'
import { Titre } from '@/components/Titre'
import { aDesPages, chiffrer, duree, euros, fourchette, type Choix, type Devis } from '@/lib/prix'
import { choixDe } from './calcul'
import type { Commun, Leviers } from './Particuliers'
import s from './Argent.module.css'

const milieu = (d: Devis) => (d.cuivre[0] + d.cuivre[1]) / 2

/** Le prix en grand, et la tour dont il est fait : chaque bloc a la hauteur de ce qu'il coûte. */
export function Argent({ vise, lang, dit, choix, avant, devis, leviers: l, regler }: Commun & { choix: Choix; avant: Devis; devis: Devis; leviers: Leviers; regler: (p: Partial<Leviers>) => void }) {
  const c = choixDe(vise), feuilles = aDesPages(c), max = Math.max(6, c.pages), nPrets = projets[vise.projet].preparer[lang].length
  const seul = milieu(chiffrer({ ...choix, pages: 1, fonctions: [] })), page = feuilles ? milieu(chiffrer({ ...choix, pages: 2, fonctions: [] })) - seul : 0
  const blocs = [
    { id: 'base', nom: feuilles ? T.premiere[lang] : T.base[lang], v: seul, la: true },
    ...(feuilles ? Array.from({ length: max - 1 }, (_, i) => ({ id: `p${i}`, nom: T.suivantes[lang].replace('{n}', String(i + 2)), v: page, la: i + 2 <= l.pages })) : []),
    ...c.fonctions.map(f => ({ id: f, nom: fonctions[f].nom[lang], v: milieu({ ...devis, cuivre: chiffrer({ ...choix, fonctions: [f] }).cuivre }) - milieu(chiffrer({ ...choix, fonctions: [] })), la: !l.tard.includes(f) })),
  ]
  const echelle = 24 / Math.max(milieu(avant), 900) // en rem
  const change = devis.cuivre[1] !== avant.cuivre[1] || devis.cuivre[0] !== avant.cuivre[0], auPlus = (!feuilles || l.pages === 1) && l.souple && c.fonctions.every(f => l.tard.includes(f))
  const part = l.prets.length / nPrets, un = T.nPages[lang]
  return (
    <section data-theme="cuivre" className={s.argent} id="argent">
      <div className="grille">
        <Titre niveau={2} taille={1} className={s.titre}>{T.titre[lang]}</Titre>
        <p className={`chapo ${s.texte}`}>{T.texte[lang]}</p>
      </div>
      <div className={s.somme}>
        <p key={`${vise.projet}/${vise.cas}`} className="vh" aria-live="polite">{T.total[lang]} : {fourchette(devis.cuivre, lang)}, {duree(devis.semaines, lang)}</p>
        <p className={s.geant} aria-hidden="true" style={{ '--n': devis.cuivre.map(x => euros(x, lang)).join('').length } as React.CSSProperties}><span>{euros(devis.cuivre[0], lang)}</span><i /><span>{euros(devis.cuivre[1], lang)}</span></p>
        <div className={s.jauge} style={{ '--part': 50 - part * 42 } as React.CSSProperties}>
          <b aria-hidden="true" />
          <span>{T.bas[lang]}</span><span>{T.haut[lang]}</span>
        </div>
        <p className="vh">{T.repere[lang].replace('{ou}', T.ou[lang][part > .5 ? 1 : 0])}</p>
        <p className={s.etat}><span>{!change ? T.egal[lang] : auPlus ? T.plancher[lang] : T.avant[lang].replace('{prix}', fourchette(avant.cuivre, lang))}</span> <span className="petit">{dit}</span></p>
      </div>
      <div className="grille">
        <div className={s.leviers}>
          <div className={s.levier}>
            <h3 id="lev-pages">{T.pages[lang]}</h3>
            {feuilles ? <>
              <p>{T.pagesAide[lang]}</p>
              <div className={s.pages}>
                <button type="button" aria-label={T.moins[lang]} aria-disabled={l.pages <= 1} onClick={() => regler({ pages: Math.max(1, l.pages - 1) })}>−</button>
                <input type="range" min={1} max={max} value={l.pages} onChange={e => regler({ pages: +e.target.value })} aria-labelledby="lev-pages" aria-valuetext={`${l.pages} ${un[+(l.pages > 1)]}`} style={{ '--v': (l.pages - 1) / (max - 1) } as React.CSSProperties} />
                <button type="button" aria-label={T.plus[lang]} aria-disabled={l.pages >= max} onClick={() => regler({ pages: Math.min(max, l.pages + 1) })}>+</button>
                <output>{l.pages} {un[+(l.pages > 1)]}</output>
              </div>
            </> : <p>{T.pagesSans[lang]}</p>}
          </div>
          <Bascule nom={T.prets[lang]} aide={T.pretsAide[lang]} oui={part === 1} changer={o => regler({ prets: o ? Array.from({ length: nPrets }, (_, i) => i) : [] })} />
          <Bascule nom={T.souple[lang]} aide={T.soupleAide[lang]} oui={l.souple} changer={o => regler({ souple: o })} />
          {c.fonctions.map(f => <Bascule key={f} nom={T.attendre[lang].replace('{nom}', fonctions[f].nom[lang])} aide={fonctions[f].aide[lang]} oui={l.tard.includes(f)} changer={o => regler({ tard: o ? [...l.tard, f] : l.tard.filter(x => x !== f) })} />)}
        </div>
        <figure className={s.tour}>
          <div className={s.pile}>
            <span className={s.creneaux} aria-hidden="true"><i /><i /><i /></span>
            {[...blocs].reverse().map(b => <div key={b.id} data-la={b.la || undefined} data-base={b.id === 'base' || undefined} style={{ '--h': `${Math.max(2.1, b.v * echelle)}rem` } as React.CSSProperties} aria-hidden={!b.la}><span>{b.nom}</span></div>)}
          </div>
          <figcaption>{T.tour[lang]}</figcaption>
        </figure>
      </div>
    </section>
  )
}

function Bascule({ nom, aide, oui, changer }: { nom: string; aide: string; oui: boolean; changer: (o: boolean) => void }) {
  return (
    <label className={`${s.levier} ${s.bascule}`}>
      <span className={s.nom}>{nom}</span><span>{aide}</span>
      <input type="checkbox" role="switch" checked={oui} onChange={e => changer(e.target.checked)} />
    </label>
  )
}
