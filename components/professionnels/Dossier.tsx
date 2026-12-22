'use client'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { dossier as T, metiers, type IdMetier } from '@/content/professionnels'
import { fonctions } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille } from '@/lib/mouvement'
import { choixVide, devisProjet, duree, fourchette, versAdresse } from '@/lib/prix'
import { calculerRoi } from '@/lib/roi'
import { Devanture, dessins } from './Devantures'
import { adresseDe, choixDe, devisDe, useMetier } from './etat'
import { dureeHeures } from './moteur'
import s from './Dossier.module.css'

/** La maison ouverte, annotée comme une planche d'architecte : chaque trait tombe sur ce dont on parle. */
export function Dossier({ lang }: { lang: Lang }) {
  const { metier } = useMetier(), M = metiers[metier], [ouvert, setOuvert] = useState(true)
  useEffect(() => { setOuvert(false); const id = setTimeout(() => setOuvert(true), 350); return () => clearTimeout(id) }, [metier])
  const planche = useRef<HTMLDivElement>(null), traits = useRef<SVGSVGElement>(null)
  // traits de rappel : une horizontale depuis la note, une verticale jusqu'à la chose dessinée
  useEffect(() => {
    const P = planche.current!, d = dessins[metier], cibles = [[60, 286], [d.pion, 432], [352, (d.haut + 262) / 2], [330, 440], [398, 564]]
    const tracer = () => {
      const o = P.getBoundingClientRect(), dessin = P.querySelector('svg[viewBox^="-6"]')!.getBoundingClientRect(), k = dessin.width / 412
      const large = innerWidth > 860
      traits.current!.innerHTML = large ? [...P.querySelectorAll('[data-note]')].map((n, i) => {
        const r = n.getBoundingClientRect(), x = dessin.left - o.left + (cibles[i][0] + 6) * k, y = dessin.top - o.top + (cibles[i][1] - 20) * k
        // ce qui est dans la maison se rejoint par le côté : tout droit, le trait rayerait l’enseigne
        const cote = i === 1 ? (r.right + dessin.left) / 2 : i > 2 ? dessin.right + (r.left - dessin.right) * (i - 2) / 3 : 0
        const coude = cote ? `H${cote - o.left}V${y}H${x}` : `H${x}V${y}`
        return `<path d="M${i < 2 ? r.right - o.left : r.left - o.left} ${r.top - o.top + 1.5}${coude}"/><rect x="${x - 7}" y="${y - 7}" width="14" height="14"/>`
      }).join('') : ''
    }
    const ro = observerTaille(tracer); ro.observe(P)
    return () => ro.disconnect()
  }, [metier, lang])
  const liste = (L: string[]) => <ul>{L.map(x => <li key={x}>{x}</li>)}</ul>
  return (
    <Section theme="chaux" eau className={s.dossier}>
      <div className={s.titre}><Titre taille={1}>{T.titre[lang].replace('{m}', M.pour[lang])}</Titre></div>
      <div ref={planche} className={s.planche}>
        <div className={s.maison}><Devanture id={metier} enseigne={M.enseigne[lang]} ouvert={ouvert} /></div>
        <svg ref={traits} className={s.traits} aria-hidden="true" />
        <div data-note className={`${s.note} ${s.idee}`}><h3>{T.noms.idee[lang]}</h3><p>{M.idee[lang]}</p></div>
        <div data-note className={`${s.note} ${s.parcours}`}><h3>{T.noms.parcours[lang]}</h3><p>{M.parcours[lang]}</p></div>
        <div data-note className={`${s.note} ${s.fonctions}`}><h3>{T.noms.fonctions[lang]}</h3>{liste(M.fonctions[lang])}</div>
        <div data-note className={`${s.note} ${s.ia}`}><h3>{T.noms.ia[lang]}</h3><p>{M.ia[lang]}</p></div>
        <div data-note className={`${s.note} ${s.autos}`}><h3>{T.noms.autos[lang]}</h3>{liste(M.autos[lang])}</div>
      </div>
    </Section>
  )
}

type Hyp = { repetitions: number; minutes: number; part: number }
function Temps({ m, lang }: { m: IdMetier; lang: Lang }) {
  const t = metiers[m].temps, id = useId(), [h, setH] = useState<Hyp>({ repetitions: t.repetitions, minutes: t.minutes, part: t.part * 100 }), P = T.temps.phrase[lang]
  const r = calculerRoi({ repetitions: h.repetitions, minutes: h.minutes, part: h.part / 100, personnes: 1, taux: 0, cuivre: 0, eau: 0 })
  const champ = (k: keyof Hyp, max: number, nom: string) => <input id={id + k} aria-label={nom} inputMode="numeric" value={h[k]} size={3} onFocus={e => e.target.select()} onChange={e => setH({ ...h, [k]: borner(parseInt(e.target.value.replace(/\D/g, '')) || 0, 0, max) })}
    onKeyDown={e => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); setH({ ...h, [k]: borner(h[k] + d * (k === 'part' ? 5 : 1), 0, max) }) } }} />
  return (
    <div className={s.temps} data-theme="vert">
      <div className={s.niveau} style={{ height: `${borner(8 + r.semaine * 9, 4, 86)}%` }} />
      <h2>{T.temps.titre[lang]}</h2>
      <p className={s.phrase}>{P[0]}{t.geste[lang]}{P[1]}{champ('repetitions', 500, T.temps.fois[lang])}{P[2]}{champ('minutes', 240, T.temps.minutes[lang])}{P[3]}{champ('part', 100, T.temps.part[lang])}{P[4]}</p>
      <p className={s.gros} aria-live="polite"><span style={{ '--n': dureeHeures(r.semaine, lang).length } as CSSProperties}>{dureeHeures(r.semaine, lang)}</span> {T.temps.semaine[lang]}</p>
      <p className={s.detail}>{T.temps.an[lang].replace('{h}', String(Math.round(r.an)))} {T.temps.note[lang]}</p>
      <Lien vers="automatisations" suite="#calcul" className={s.lien}>{T.temps.lien[lang]}</Lien>
    </div>
  )
}
/** Deux colonnes d'eau et de cuivre : le temps qui revient, l'argent qui part. */
export function Comptes({ lang, dit }: { lang: Lang; dit: string }) {
  const { metier } = useMetier(), c = choixDe(metier), d = devisDe(metier), n = c.pages, a = devisProjet('automatisation')
  return (
    <section id="prix" className={s.comptes}>
      <Temps key={metier} m={metier} lang={lang} />
      <div className={s.prix} data-theme="cuivre">
        <h2>{T.prix.titre[lang]}</h2>
        <p className={s.somme}><span>{fourchette(d.cuivre, lang)}</span> {T.prix.une[lang]}</p>
        <p className={s.mois}><span>{fourchette(d.eau, lang)}</span> {T.prix.mois[lang]}</p>
        <p>{T.prix[metier === 'ecommerce' ? 'boutique' : 'compte'][lang].replace('{p}', T.prix.pages[lang][n > 1 ? 1 : 0].replace('{n}', String(n)))}{c.fonctions.map(f => fonctions[f].nom[lang].toLocaleLowerCase(lang).replace(/\bseo\b/, 'SEO')).join(', ')}. {T.prix.duree[lang].replace('{d}', duree(d.semaines, lang))}</p>
        <Bouton vers="configurateur" suite={adresseDe(metier)} grand>{T.prix.bouton[lang].replace('{m}', metiers[metier].pour[lang])}</Bouton>
        {metier !== 'ecommerce' && <p>{T.prix.seule[lang].replace('{a}', fourchette(a.cuivre, lang)).replace('{b}', fourchette(a.eau, lang))} <Lien vers="configurateur" suite={'?' + versAdresse({ ...choixVide, projets: ['automatisation'] })}>{T.prix.chiffrer[lang]}</Lien></p>}
        <p className="petit">{dit}</p>
      </div>
    </section>
  )
}
