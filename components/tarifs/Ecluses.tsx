'use client'
import { useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { LigneEau } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { defilerVers } from '@/components/Vie'
import { directions, fonctions, mention, offres, provisoire, reglages, valide, type IdFonction, type IdOffre } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { Lang } from '@/lib/i18n'
import { chiffrer, devisOffre, duree, euros, fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { useBassin } from './etat'
import { depart } from './pile'
import s from './Ecluses.module.css'

const E = T.ecluses, IDS = Object.keys(offres) as IdOffre[]
const FOND = devisOffre('immersion')!.cuivre[1]
/** Le clavier et le lecteur d'écran suivent : le foyer va au bassin, pas seulement l'image. */
export const versBassin = () => { document.getElementById('bassin')!.focus({ preventScroll: true }); defilerVers('#bassin') }

/** Une seule coupe : la même eau au-dessus de quatre fonds, à l'échelle des prix. Un fil à plomb descend jusqu'à l'offre choisie. */
export function Ecluses({ lang }: { lang: Lang }) {
  const [actif, setActif] = useState<IdOffre>('signature'), depuis = useRef(0)
  const verser = useBassin(b => b.verser), n = IDS.indexOf(actif)
  const aller = (i: number) => { if (IDS[i]) { setActif(IDS[i]); jouer('goutte') } }
  return (
    <section id="offres" data-theme="nuit" className={s.offres} aria-labelledby="offres-titre">
      <div className={s.haut}>
        <Titre taille={1} id="offres-titre">{E.titre[lang]}</Titre>
        <p className="chapo">{E.texte[lang]}</p>
      </div>
      <div className={s.coupe} style={{ '--n': n, '--prof': actif === 'surmesure' ? 1.16 : devisOffre(actif)!.cuivre[1] / FOND } as CSSProperties}>
        <span className={s.surface}><LigneEau calme /></span>
        <div className={s.bassins} role="group" aria-label={E.groupe[lang]}>
          {IDS.map(id => { const d = devisOffre(id); return (
            <button key={id} className={s.puits} aria-pressed={actif === id} aria-controls={`offre-${id}`} onClick={() => aller(IDS.indexOf(id))} style={{ '--h': d ? d.cuivre[1] / FOND : 1.16, '--b': d ? d.cuivre[0] / FOND : 0 } as CSSProperties} data-sans={!d || undefined}>
              <span className={s.nom}>{offres[id].nom[lang]}</span>
              <span className={s.eau}>{d && <i aria-hidden="true" />}</span>
              <span className={s.fond}>{d ? euros(d.cuivre[1], lang) : E.sansFond[lang]}</span>
            </button>) })}
        </div>
        <span className={s.plomb} aria-hidden="true"><i /></span>
      </div>
      <div className={s.fiches} onTouchStart={e => { depuis.current = e.touches[0].clientX }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - depuis.current; if (Math.abs(d) > 60) aller(n - Math.sign(d)) }}>
        {IDS.map(id => {
          const o = offres[id].exemple, choix = depart(id), d = o ? devisOffre(id)! : chiffrer(choix)
          const dehors = o && (Object.keys(fonctions) as IdFonction[]).filter(f => !(o.fonctions as IdFonction[]).includes(f))
          return (
            <article key={id} id={`offre-${id}`} className={s.fiche} data-actif={actif === id || undefined}>
              <h3>{offres[id].pour[lang]}</h3>
              <p className={s.qui}>{E.qui[id][lang]}</p>
              {o ? <>
                <p className={s.prix}><strong>{fourchette(d.cuivre, lang)}</strong> {T.uneFois[lang]}</p>
                <dl>
                  <div><dt>{E.dedans[lang]}</dt><dd>{[E.page[lang].replace('{x}', String(o.pages)), E.style[lang].replace('{x}', directions[o.direction].nom[lang].toLowerCase()), ...o.fonctions.map(f => fonctions[f as IdFonction].nom[lang].toLowerCase().replace('3d', '3D').replace('seo', 'SEO')), E.base[lang]].join(', ')}.</dd></div>
                  <div><dt>{E.dehors[lang]}</dt><dd>{dehors!.map(f => fonctions[f].nom[lang].toLowerCase().replace(/\bia\b/, 'IA').replace(/\bai\b/, 'AI').replace('3d', '3D').replace('seo', 'SEO')).join(', ')}.</dd></div>
                  <div><dt>{E.duree[lang]}</dt><dd>{duree(d.semaines, lang)} {T.travail[lang]}</dd></div>
                  <div><dt>{E.mois[lang]}</dt><dd>{fourchette(d.eau, lang)} {T.parMois[lang]}</dd></div>
                </dl>
              </> : <>
                <p>{E.calcul[lang].replace('{k}', new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'percent' }).format(reglages.ensemble))}</p>
                <p className={s.exemple}>{E.exemple[lang]} <strong>{fourchette(d.cuivre, lang)}</strong> {T.uneFois[lang]}, {fourchette(d.eau, lang)} {T.parMois[lang]}, {duree(d.semaines, lang)} {T.travail[lang]}.</p>
              </>}
              <Bouton onClick={() => { verser(choix); versBassin(); jouer('vague') }}>{(o ? E.verser : E.verserExemple)[lang]}</Bouton>
            </article>)
        })}
        <p className={`petit ${s.mention}`}>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
      </div>
    </section>
  )
}
