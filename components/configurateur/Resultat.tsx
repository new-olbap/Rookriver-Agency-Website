'use client'
import { useRef, useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { Titre } from '@/components/Titre'
import { metaux, P, questions, R } from '@/content/configurateur'
import { href } from '@/content/routes'
import { styles } from '@/content/sites'
import { delais, directions, fonctions, mention, provisoire, valide, type IdFonction } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { aDesPages, chiffrer, duree, fourchette, type Choix } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { BASE } from '@/lib/statique'
import { adresseTour, brief, hypotheses, mini, nomComplet, pages as enPages, nomStyle, prixLigne, resumer, styleConseille, suggerer, visuel, type Conseil, type Tour } from './calcul'
import { Demande } from './Demande'
import { Exemple } from './Questions'
import s from './Resultat.module.css'

type Props = { lang: Lang; tour: Tour; garde: boolean; aller: (i: number) => void; nommer: (n: string) => void; repondre: (i: number, p: Partial<Choix>, reportes?: IdFonction[]) => void }
export function Resultat({ lang, tour, garde, aller, nommer, repondre }: Props) {
  const { choix } = tour, d = chiffrer(choix), [dit, setDit] = useState(''), [aLaMain, setALaMain] = useState(''), [ajoute, setAjoute] = useState(''), attente = useRef<HTMLElement>(null), idees = useRef<HTMLElement>(null)
  if (!choix.projets.length) return (
    <div className={s.vide}><Titre niveau={2} taille={1} id="question" sortie={false}>{R.vide[lang]}</Titre><p className="chapo">{R.videTexte[lang]}</p><Bouton grand onClick={() => aller(1)}>{R.videBouton[lang]}</Bouton></div>
  )
  const lien = () => location.origin + BASE + href(lang, 'configurateur') + '?' + adresseTour(tour), mentions = [mention[lang], ...(valide ? [] : [provisoire[lang]])], texte = () => brief(tour, lang, lien(), mentions)
  const ecrirePresse = async (x: string, ok: string) => { setALaMain(''); try { await navigator.clipboard.writeText(x); setDit(ok) } catch { setDit(R.copieKo[lang]); setALaMain(x) } }
  const pdf = async () => {
    setDit(R.pdfCours[lang])
    try {
      const { dessinerDevis } = await import('@/lib/devis-pdf')
      const [berge, texte, gras] = await Promise.all(['berge', 'literata', 'literata-gras'].map(async f => { const r = await fetch(`/fonts/pdf/${f}.ttf`); if (!r.ok) throw new Error(f); return r.arrayBuffer() }))
      const octets = await dessinerDevis({ tour, lang, lien: lien(), date: new Date(), polices: { berge, texte, gras } })
      const url = URL.createObjectURL(new Blob([octets as BlobPart], { type: 'application/pdf' })), a = document.createElement('a')
      a.href = url; a.download = P.titreFichier[lang] + '.pdf'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); setDit(R.pdfFait[lang])
    } catch (e) { console.error('PDF', e); setDit(R.pdfKo[lang]) }
  }
  const partager = async () => {
    const url = lien()
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { return await navigator.share({ title: 'Rook & River', url }) } catch (e) { if ((e as Error).name === 'AbortError') return } }
    ecrirePresse(url, R.lienCopie[lang])
  }
  // le bouton touché change de liste : le foyer le suit
  const ranger = (f: IdFonction, fonctions: IdFonction[], reportes?: IdFonction[]) => { repondre(3, { fonctions }, reportes); requestAnimationFrame(() => (attente.current?.querySelector<HTMLElement>(`[data-f=${f}]`) ?? attente.current)?.focus()) }
  const conseils = suggerer(tour), style = tour.fait[2] ? choix.direction : styleConseille(choix), nom = (d: typeof style) => lang === 'fr' ? nomStyle(d, lang) : directions[d].nom.en
  const ajouter = (c: Conseil) => { repondre(c.etape, c.ajout); jouer('pierre'); setAjoute(R.ajoute[lang].replace('{prix}', fourchette(chiffrer({ ...choix, ...c.ajout }).cuivre, lang))); idees.current?.focus({ preventScroll: true }) }
  // au-dessus du budget, ce qui est seulement utile peut attendre aussi
  const serre = choix.budget != null && d.cuivre[0] > choix.budget, enMoins = aDesPages(choix) && choix.pages > 1
  const tard = choix.fonctions.filter(f => (fonctions[f].rang === 3 || (serre && fonctions[f].rang === 2)) && d.lignes.some(l => l.id === f && l.cuivre[1] > 0) && d.lignes.some(l => l.id === f && !l.compris)), prix = (f: IdFonction, c: Choix) => { const l = chiffrer(c).lignes.findLast(x => x.id === f); return l && fourchette(l.cuivre, lang) }

  return (
    <div className={s.resultat}>
      <header className={s.tete}>
        <Titre niveau={2} taille={1} id="question" sortie={false}>{questions[6].titre[lang]}</Titre>
        <p className={s.resume}>{resumer(choix, d, lang)}</p>
      </header>

      <dl className={s.sommes}>
        <div className={s.cuivre}><dt>{R.uneFois[lang]}</dt><dd>{fourchette(d.cuivre, lang)}</dd></div>
        {d.eau[1] > 0 && <div className={s.eau}><dt>{R.chaqueMois[lang]}</dt><dd>{fourchette(d.eau, lang)}</dd></div>}
        <div className={s.duree}><dt>{R.travail[lang]}, {mini(delais[choix.delai].nom[lang])}</dt><dd>{duree(d.semaines, lang)}</dd></div>
      </dl>
      <p className={`petit ${s.mention}`}>{mentions.join(' ')}</p>

      <div className={s.nommer}>
        <p className={s.enseigne} aria-live="polite">{nomComplet(tour.nom || (lang === 'fr' ? 'vous' : 'you'))}</p>
        <label><span>{R.nom[lang]}</span><input value={tour.nom} maxLength={80} autoComplete="name" onChange={e => nommer(e.target.value)} /></label>
        <p className="petit">{R.nomAide[lang]}</p>
      </div>

      <div className={s.emporter}>
        <Titre niveau={3} taille={3}>{R.emporter[lang]}</Titre>
        <div className={s.outils}>
          <button onClick={pdf}><Icone nom="telecharger" />{R.pdf[lang]}</button><button onClick={() => ecrirePresse(texte(), R.copie[lang])}><Icone nom="copier" />{R.copier[lang]}</button><button onClick={partager}><Icone nom="jointe" />{R.lien[lang]}</button><button onClick={() => aller(5)}><Icone nom="reglages" />{R.modifier[lang]}</button>
        </div>
        <p role="status" className={s.dit}>{dit || (garde ? R.garde : R.gardeKo)[lang]}</p>
        {aLaMain && <textarea readOnly rows={8} value={aLaMain} aria-label={R.copier[lang]} onFocus={e => e.target.select()} />}
      </div>

      <section>
        <Titre niveau={3} taille={3}>{R.detail[lang]}</Titre>
        <table>
          <thead><tr><th scope="col">{R.colService[lang]}</th><th scope="col">{R.colFois[lang]}</th><th scope="col">{R.colMois[lang]}</th></tr></thead>
          <tbody>{[...d.lignes].reverse().map((l, i) => <tr key={i}><th scope="row">{l.nom[lang]}</th><td data-l={R.colFois[lang]}>{l.compris ? R.compris[lang] : l.cuivre[1] > 0 ? fourchette(l.cuivre, lang) : ''}</td><td data-l={R.colMois[lang]}>{l.eau[1] > 0 ? fourchette(l.eau, lang) : ''}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row">{R.total[lang]}</th><td data-l={R.colFois[lang]}>{fourchette(d.cuivre, lang)}</td><td data-l={R.colMois[lang]}>{d.eau[1] > 0 ? fourchette(d.eau, lang) : ''}</td></tr></tfoot>
        </table>
      </section>

      {visuel(choix) && <section className={s.allure}>
        <Exemple lang={lang} style={style} />
        <div>
          <Titre niveau={3} taille={3}>{R.allure[lang]}</Titre>
          <p>{tour.fait[2] ? R.style[lang].replace('{s}', nom(style)).replace('{m}', metaux[style].nom[lang]) : R.allureConseil[lang].replace('{s}', mini(nom(style)))} {style !== 'surmesure' && styles[style].effet[lang]}</p>
          <p className={s.outils}>{!tour.fait[2] && <button onClick={e => { (e.currentTarget.nextElementSibling as HTMLElement).focus(); repondre(2, { direction: style }); jouer('pierre') }}><Icone nom="coche" />{R.prendre[lang]}</button>}<button onClick={() => aller(2)}><Icone nom="reglages" />{R.autres[lang]}</button></p>
        </div>
      </section>}

      {(conseils.length > 0 || choix.budget != null) && <section ref={idees} tabIndex={-1} className={s.conseils} aria-labelledby="conseils">
        <Titre niveau={3} taille={3} id="conseils">{R.conseils[lang]}</Titre>
        {conseils.length ? <>
          <ul>{conseils.map(c => <li key={c.id}><p><strong>{c.ligne.nom[lang]}</strong> {R.raisons[c.raison][lang]}</p><p className={s.combien}>{prixLigne(c.ligne, lang).split(', ').map(x => <span key={x}>{x}</span>)}</p><button onClick={() => ajouter(c)}><Icone nom="plus" />{R.ajouter[lang]}<span className="vh"> {c.ligne.nom[lang]}</span></button></li>)}</ul>
          <p className="petit">{R.conseilsNote[lang]}</p>
        </> : <p>{R.conseilsBudget[lang]}</p>}
        <p role="status" className={s.ajoute}>{ajoute}</p>
      </section>}

      <div className={s.duo}>
        <section><Titre niveau={3} taille={3}>{R.dedans[lang]}</Titre><ul className={s.dedans}>{R.dedansListe[lang].map(x => <li key={x}><Icone nom="coche" taille="1.2em" />{x}</li>)}</ul><p className="petit">{R.dedansNote[lang]}</p></section>
        <section ref={attente} tabIndex={-1}><Titre niveau={3} taille={3}>{R.plusTard[lang]}</Titre>
          {enMoins || tard.length + tour.reportes.length ? <ul className={s.tard}>
            {enMoins && <li><span>{enPages(choix.pages, lang)}<small>{R.uneSeule[lang].replace('{prix}', fourchette(chiffrer({ ...choix, pages: 1 }).cuivre, lang))}</small></span><button onClick={() => { repondre(3, { pages: choix.pages - 1 }); if (choix.pages === 2) attente.current?.focus() }}>{R.pageEnMoins[lang]}</button></li>}
            {tour.reportes.map(f => <li key={f}><span>{fonctions[f].nom[lang]}<small>{R.misDeCote[lang]}</small></span><button data-f={f} onClick={() => ranger(f, [...choix.fonctions, f])}>{R.remettre[lang]}<span className="vh"> {fonctions[f].nom[lang]}</span></button></li>)}
            {tard.map(f => <li key={f}><span>{fonctions[f].nom[lang]}<small>{prix(f, choix)}</small></span><button data-f={f} onClick={() => ranger(f, choix.fonctions.filter(x => x !== f), [f])}>{R.repousser[lang]}<span className="vh"> {fonctions[f].nom[lang]}</span></button></li>)}
          </ul> : <p>{R.plusTardVide[lang]}</p>}
        </section>
      </div>

      <section className={s.supposes}><Titre niveau={3} taille={3}>{R.hypotheses[lang]}</Titre><ul>{hypotheses(tour, lang).map(x => <li key={x}>{x}</li>)}</ul></section>
      <section className={s.suite}><Titre niveau={3} taille={3}>{R.suite[lang]}</Titre><ol>{R.suiteListe[lang].map(x => <li key={x}>{x}</li>)}</ol></section>
      <Demande {...{ lang, tour, nommer, pdf }} estimation={texte} copier={x => ecrirePresse(x, R.copie[lang])} dit={dit} resume={resumer(choix, d, lang)} />
    </div>
  )
}
