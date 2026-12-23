'use client'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Lien } from '@/components/Lien'
import { calcul as T } from '@/content/automatisations'
import type { Lang } from '@/lib/i18n'
import { borner, melanger, suivre, useImage } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { usePrefs } from '@/lib/prefs'
import { euros, type F } from '@/lib/prix'
import { SEMAINES, taches, type Tache } from '@/lib/roi'
import { DUREE, heures, plafond, supposer, type Hypothese, type Saisie } from './heures'
import { useMesure } from './mesure'
import s from './Calcul.module.css'

const HYP: Hypothese[] = ['prudente', 'moyenne', 'ambitieuse'], BORNES = { repetitions: [1, 500], minutes: [1, 600], personnes: [1, 200], taux: [5, 300], part: [5, 95] } as const

/** Nombre glissé dans la phrase. On peut taper librement ; seule une valeur possible est comptée. */
function Nombre({ v, nom, champ, lang, changer }: { v: number; nom: string; lang: Lang; champ: keyof typeof BORNES; changer: (v: number) => void }) {
  const [texte, setTexte] = useState<string | null>(null), [min, max] = BORNES[champ], [entre, et] = lang === 'fr' ? ['entre', 'et'] : ['between', 'and'], t = texte ?? String(v), faux = texte != null && !(+texte.replace(',', '.') >= min && +texte.replace(',', '.') <= max)
  return <span className={s.nombre}><input inputMode="decimal" role="spinbutton" aria-label={nom} aria-valuenow={v} aria-valuemin={min} aria-valuemax={max} aria-invalid={faux} value={t} size={Math.max(2, t.length)} style={{ width: `${Math.max(2, t.length) + .4}ch` }} maxLength={5} onFocus={e => e.target.select()} onBlur={() => setTexte(null)}
    onChange={e => { const x = e.target.value, n = +x.replace(',', '.'); setTexte(x); if (n >= min && n <= max) changer(n) }} onKeyDown={e => { const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); setTexte(null); changer(borner(Math.round(v) + d * (champ === 'part' ? 5 : 1), min, max)) } }} />{faux && <em role="alert">{entre} {min} {et} {max}</em>}</span>
}

const VX = [70, 370], VL = 180, HAUT = 26, BAS = 396 // les deux vases ont la même largeur : à hauteur égale, somme égale

export function Calcul({ lang, devis, mention, lien }: { lang: Lang; devis: { cuivre: F; eau: F }; mention: string; lien: string }) {
  const fr = lang === 'fr', [tache, setTache] = useState<Tache>('copie'), [e, setE] = useState<Saisie>({ ...pick(taches.copie), personnes: 1, taux: 25 }), [h, setH] = useState<Hypothese>('moyenne'), [mois, setMois] = useState(DUREE)
  const cas = HYP.map(x => supposer(e, x, devis)), { r, e: q, points, avis } = cas[HYP.indexOf(h)], y = plafond(Math.max(points[DUREE].verse, points[DUREE].rendu)), reduit = usePrefs(p => p.reduit)
  const changer = (d: Partial<Saisie>) => { setE({ ...e, ...d }); vivant.current.auto = false; useMesure.setState({ touche: true }) }
  useEffect(() => { useMesure.setState({ an: r.an, avis }) }, [r.an, avis])

  // les liquides cherchent leur niveau ; un changement fait des vagues, comme quand on verse
  const figure = useRef<SVGSVGElement>(null), vivant = useRef({ n: [0, 0], but: [0, 0], ondes: [] as Onde[], auto: true, m: 0 })
  useEffect(() => { vivant.current.ondes = [0, 1].map(() => new Onde(40, .22, .975, .006)) }, [])
  const total = (m: number) => [q.cuivre + q.eau * m, r.valeurMois * m]
  useImage(figure, (_, dt) => {
    const k = vivant.current; let vu = ''; if (!k.ondes.length) return false
    if (k.auto) { k.m = reduit ? DUREE : Math.min(DUREE, k.m + dt * 6); const m = Math.round(k.m); if (m !== mois) setMois(m); if (m === DUREE) k.auto = false } // une seule fois, à l'arrivée
    total(mois).forEach((v, i) => {
      const but = v / y; if (Math.abs(but - k.but[i]) > .001) { k.ondes[i].toucher(.5, borner((but - k.but[i]) * 60, -5, 5), .22); k.but[i] = but }
      k.n[i] = reduit ? but : suivre(k.n[i], but, 5, dt); if (!reduit) k.ondes[i].pas()
      const o = k.ondes[i], Y = melanger(BAS, HAUT, k.n[i]); let d = `M${VX[i]} ${BAS}`
      for (let j = 0; j < o.n; j++) d += `L${(VX[i] + VL * j / (o.n - 1)).toFixed(1)} ${Math.min(BAS, Y - o.h[j]).toFixed(1)}`
      figure.current!.querySelector(`[data-l="${i}"]`)!.setAttribute('d', d + `L${VX[i] + VL} ${BAS}Z`); vu += d
    })
    return vu
  })
  // niveau envoyé par le serveur : sans JavaScript, les vases ne sont pas vides
  const [depart] = useState(() => total(DUREE).map((v, i) => `M${VX[i]} ${BAS}V${melanger(BAS, HAUT, v / y).toFixed(1)}h${VL}V${BAS}Z`))
  const [verse, rendu] = total(mois), pm = r.pointMort, X = (m: number) => m / DUREE * 1000, Y = (v: number) => 200 - v / y * 200
  const ligne = (c: 'verse' | 'rendu') => points.map((p, i) => `${i ? 'L' : 'M'}${X(p.mois).toFixed(1)} ${Y(p[c]).toFixed(1)}`).join('')
  const n = (v: number, d = 0) => new Intl.NumberFormat(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: d }).format(v), pc = (v: number) => `${n(v * 100)}${fr ? '\u00a0' : ''}%`, enMois = (v: number) => `${n(Math.ceil(v))} ${fr ? 'mois' : v > 1 ? 'months' : 'month'}`
  const verdict = avis === 'oui' ? (fr ? `À ce rythme, vous rentrez dans vos frais au bout de ${enMois(pm!)}. Après, seul l’usage mensuel reste à payer.` : `At this rate, you break even after ${enMois(pm!)}. After that, only the monthly running cost remains.`)
    : avis === 'lent' ? (fr ? `Il faut ${enMois(pm!)} pour rentrer dans vos frais. C’est long. Cela se défend si la tâche vous pèse ou si elle va grossir, pas pour l’argent seul.` : `It takes ${enMois(pm!)} to break even. That is slow. It makes sense if the task weighs on you or is set to grow, not for the money alone.`)
    : fr ? `Attendez. ${avis === 'jamais' ? 'L’usage mensuel coûterait plus que le temps rendu.' : `Il faudrait plus de ${DUREE / 12} ans pour rentrer dans vos frais.`} Gardez cette tâche à la main, ou cherchez-en une qui revient plus souvent.` : `Wait. ${avis === 'jamais' ? 'The monthly running cost would be higher than the time returned.' : `It would take more than ${DUREE / 12} years to break even.`} Keep doing this one by hand, or look for a task that comes up more often.`
  const L = T.lignes, comptes: [string, string, ReactNode][] = [
    [L.semaine[lang], heures(r.semaine, lang), fr ? `${n(e.repetitions)} fois × ${n(e.minutes)} minutes × ${n(e.personnes)} ${e.personnes > 1 ? 'personnes' : 'personne'} = ${heures(r.passees, lang)} passées. La machine en fait ${pc(q.part)}\u00a0: ${heures(r.semaine, lang)}.` : `${n(e.repetitions)} times × ${n(e.minutes)} minutes × ${n(e.personnes)} ${e.personnes > 1 ? 'people' : 'person'} = ${heures(r.passees, lang)} spent. The machine does ${pc(q.part)} of it: ${heures(r.semaine, lang)}.`],
    [L.mois[lang], heures(r.mois, lang), fr ? `Le total de l’année divisé par 12.` : 'The yearly total divided by 12.'],
    [L.an[lang], heures(r.an, lang), fr ? `${heures(r.semaine, lang)} × ${SEMAINES} semaines travaillées. On retire cinq semaines de congés et les jours fériés.` : `${heures(r.semaine, lang)} × ${SEMAINES} working weeks. Five weeks of leave and public holidays are taken out.`],
    [L.valeur[lang], euros(r.valeur, lang), fr ? `${heures(r.an, lang)} × ${euros(e.taux, lang)} de l’heure. Ce n’est de l’argent que si ce temps sert à autre chose.` : `${heures(r.an, lang)} × ${euros(e.taux, lang)} an hour. It is only money if the time goes to something else.`],
    [L.cout[lang], euros(r.coutAn, lang), fr ? `${euros(q.cuivre, lang)} de mise en place + 12 × ${euros(q.eau, lang)} d’usage et d’hébergement.` : `${euros(q.cuivre, lang)} for setup + 12 × ${euros(q.eau, lang)} for running and hosting.`],
    [L.roi[lang], euros(r.gainAn1, lang), fr ? `${euros(r.valeur, lang)} rendus − ${euros(r.coutAn, lang)} versés, soit ${pc(r.roi ?? 0)} de la dépense.` : `${euros(r.valeur, lang)} returned − ${euros(r.coutAn, lang)} paid, or ${pc(r.roi ?? 0)} of what was spent.`],
    [L.mort[lang], pm == null ? (fr ? 'jamais' : 'never') : enMois(pm), pm == null ? (fr ? `Le temps rendu vaut ${euros(r.valeurMois, lang)} par mois, l’usage en coûte ${euros(q.eau, lang)}.` : `The time returned is worth ${euros(r.valeurMois, lang)} a month, running it costs ${euros(q.eau, lang)}.`) : fr ? `${euros(q.cuivre, lang)} de mise en place ÷ (${euros(r.valeurMois, lang)} rendus − ${euros(q.eau, lang)} d’usage) chaque mois.` : `${euros(q.cuivre, lang)} for setup ÷ (${euros(r.valeurMois, lang)} returned − ${euros(q.eau, lang)} running cost) each month.`],
  ]
  const P = T.phrase[lang], champ = (c: keyof typeof BORNES) => <Nombre lang={lang} champ={c} nom={T.champs[c][lang]} v={c === 'part' ? Math.round(e.part * 100) : e[c]} changer={v => changer({ [c]: c === 'part' ? v / 100 : v })} />
  // à côté d'un champ la ligne peut toujours se couper, même devant une espace insécable : l'unité voyage avec lui
  const avecUnite = (c: keyof typeof BORNES, suite: string, blanc: string) => { const [unite, ...reste] = suite.split(' '); return <><span className={s.colle}>{champ(c)}{blanc}{unite}</span> {reste.join(' ')}</> }
  const verbe = T.verbes[tache][lang], coupe = verbe.lastIndexOf(' ') + 1
  return (
    <div className={s.calcul}>
      <p className={s.phrase}>{P[0]} <span className={s.choix}><select aria-label={T.champs.tache[lang]} value={tache} onChange={x => { const t = x.target.value as Tache; setTache(t); changer(pick(taches[t])) }}>{(Object.keys(taches) as Tache[]).map(t => <option key={t} value={t}>{T.verbes[t][lang]}</option>)}</select><span aria-hidden="true">{verbe.slice(0, coupe)}<span className={s.fin}>{verbe.slice(coupe)}</span></span></span>{P[1]} {champ('repetitions')} {P[2]} {champ('minutes')} {P[3]} {champ('personnes')} {P[4]} {avecUnite('taux', P[5], '\u00a0')} {avecUnite('part', P[6], fr ? '\u00a0' : '')}</p>

      <figure className={s.vases}>
        <figcaption className="vh">{T.figure[lang]}</figcaption>
        <svg ref={figure} viewBox="0 0 620 470" aria-hidden="true">
          <defs><linearGradient id="v-cuivre" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#dc8152" /><stop offset="1" stopColor="#a34f25" /></linearGradient><linearGradient id="v-eau" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#46c0a5" /><stop offset="1" stopColor="#1d7a66" /></linearGradient><linearGradient id="v-tuyau"><stop stopColor="#a34f25" /><stop offset="1" stopColor="#1d7a66" /></linearGradient></defs>
          {[0, .25, .5, .75, 1].map(u => <g key={u} className={s.grad}><path d={`M250 ${melanger(BAS, HAUT, u)}H262M358 ${melanger(BAS, HAUT, u)}H370`} /><text x="310" y={melanger(BAS, HAUT, u) + 5}>{euros(y * u, lang)}</text></g>)}
          <path className={s.tuyau} d={`M${VX[0] + 60} ${BAS - 1}V436H${VX[1] + 120}V${BAS - 1}H${VX[1] + 96}V414H${VX[0] + 84}V${BAS - 1}Z`} />
          <path data-l="0" d={depart[0]} fill="url(#v-cuivre)" /><path data-l="1" d={depart[1]} fill="url(#v-eau)" />
          <path className={s.verre} d={`M${VX[0] - 12} 4H${VX[0]}V${BAS}H${VX[0] + 60}V436H${VX[1] + 120}V${BAS}H${VX[1] + VL}V24C${VX[1] + VL} 10 ${VX[1] + VL + 6} 4 ${VX[1] + VL + 18} 4M${VX[1] - 18} 4C${VX[1] - 6} 4 ${VX[1]} 10 ${VX[1]} 24V${BAS}H${VX[1] + 96}V414H${VX[0] + 84}V${BAS}H${VX[0] + VL}V4H${VX[0] + VL + 12}`} />
          {pm != null && pm <= DUREE && <path className={s.niveau} d={`M${VX[0] - 40} ${melanger(BAS, HAUT, (q.cuivre + q.eau * pm) / y)}H${VX[1] + VL + 40}`} />}
        </svg>
        <div className={s.pieds}><p><b data-c="0" />{T.verse[lang]}<strong>{euros(verse, lang)}</strong><span>{T.verseAide[lang]}</span></p><p><b data-c="1" />{T.rendu[lang]}<strong>{euros(rendu, lang)}</strong><span>{T.renduAide[lang]}</span></p></div>
        <div className={s.temps}>
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path className={s.axe} d="M0 200H1000" /><path className={s.lv} d={ligne('verse')} /><path className={s.lr} d={ligne('rendu')} /><path className={s.fil} d={`M${X(mois)} 0V200`} /></svg>
          {pm != null && pm <= DUREE && <span className={s.point} style={{ left: `${pm / DUREE * 100}%`, top: `calc((100% - 2rem) * ${(Y(q.cuivre + q.eau * pm) / 200).toFixed(4)})` }} data-droite={pm > 15 || undefined}><i /><b>{T.equilibre[lang]}</b></span>}
          <input type="range" min={0} max={DUREE} value={mois} aria-label={T.glisser[lang]} aria-valuetext={`${T.mois[lang]} ${mois}. ${T.verse[lang]} ${euros(verse, lang)}, ${T.rendu[lang].toLowerCase()} ${euros(rendu, lang)}`} data-curseur={T.mois[lang]} onChange={x => { vivant.current.auto = false; setMois(+x.target.value) }} />
          <p aria-hidden="true"><span>{mois > 2 && 0}</span><b style={{ '--m': mois / DUREE } as CSSProperties}>{T.mois[lang]}{'\u00a0'}{mois}</b><span>{mois < 18 && `${DUREE}\u00a0${fr ? 'mois' : 'months'}`}</span></p>
        </div>
      </figure>

      <div className={s.bilan}>
        <p className={s.heros} style={{ '--c': heures(r.an, lang).length } as CSSProperties}><strong>{heures(r.an, lang)}</strong> {T.parAn[lang]}</p>
        <p className={s.verdict} role="status" data-avis={avis}>{verdict}</p>
      </div>

      <fieldset className={s.hyp}><legend>{T.hypotheses[lang]}</legend>{HYP.map((x, i) => <label key={x}><input type="radio" name="hypothese" checked={h === x} onChange={() => { setH(x); vivant.current.auto = false }} /><span><b>{T.noms[x][lang]}</b><em>{cas[i].r.pointMort == null ? (fr ? 'jamais remboursée' : 'never pays back') : `${fr ? 'équilibre à' : 'breaks even at'} ${enMois(cas[i].r.pointMort!)}`}</em><small>{T.detail[x][lang]}</small></span></label>)}</fieldset>

      <div className={s.registre}>
        <p>{T.explique[lang]}</p>
        {comptes.map(([nom, v, pourquoi]) => <details key={nom}><summary><span>{nom}</span><strong>{v}</strong></summary><p>{pourquoi}</p></details>)}
        <details className={s.table}><summary><span>{T.tableau[lang]}</span></summary><div tabIndex={0} role="region" aria-label={T.tableau[lang]}><table><thead><tr><th scope="col">{T.mois[lang]}</th><th scope="col">{T.verse[lang]}</th><th scope="col">{T.rendu[lang]}</th></tr></thead><tbody>{points.map(p => <tr key={p.mois}><th scope="row">{p.mois}</th><td>{euros(p.verse, lang)}</td><td>{euros(p.rendu, lang)}</td></tr>)}</tbody></table></div></details>
        <p className={s.promesse}>{T.promesse[lang]}</p><p className={s.promesse}>{mention} <Lien vers="tarifs">{lien}</Lien></p>
      </div>
    </div>
  )
}
function pick({ repetitions, minutes, part }: { repetitions: number; minutes: number; part: number }) { return { repetitions, minutes, part } }
