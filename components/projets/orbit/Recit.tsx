'use client'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, useProgression, useReduit } from '@/lib/mouvement'
import { CAUSES, IDS, mesurer, MOIS, SEUIL } from './calcul'
import { insecable, Systeme } from './Systeme'
import { ecart, fiches, majuscule, nombre, nomsMois, question } from './textes'
import s from './Recit.module.css'

const ANNEE = MOIS.map((_, m) => mesurer('ventes', m)), MARS = ANNEE[2]
const v = (o: Record<`--${string}`, number>) => o as CSSProperties

/** Le parti pris, démontré : les douze mêmes chiffres quittent leurs cases et se rangent par distance à la question. */
function Cases({ lang }: { lang: Lang }) {
  const racine = useRef<HTMLElement>(null), fr = lang === 'fr', reduit = useReduit()
  useProgression(racine, p => racine.current!.style.setProperty('--t', String(reduit ? 1 : lisser(.18, .8, p))), 'collant')
  return (
    <section ref={racine} className={s.cases} data-theme="chaux">
      <div className={s.fige}>
        <div className={s.avant}><h2>{fr ? 'Douze chiffres, douze cases. Lequel compte\u00a0?' : 'Twelve numbers, twelve boxes. Which one matters?'}</h2><p>{fr ? 'Un tableau de bord donne la même place à tout. Mars a baissé de 29\u00a0%, et c’est à vous de trouver pourquoi.' : 'A dashboard gives everything the same room. March fell by 29%, and finding out why is left to you.'}</p></div>
        <div className={s.apres}><p className={s.titre}>{fr ? 'Les mêmes, rangés selon ce qu’ils expliquent.' : 'The same twelve, sorted by what they explain.'}</p><p>{fr ? 'La question passe devant. Chaque chiffre se place à la distance de son lien avec elle\u00a0: tout près s’il explique, loin s’il n’a rien à voir.' : 'The question goes first. Each number sits as far from it as its link is weak: close if it explains, far if it has nothing to do with it.'}</p></div>
        <div className={s.champ}>
          <i className={s.axe} /><i className={s.limite} />
          <span className={s.repere} style={v({ '--d': 0 })}>{fr ? 'lien total' : 'full link'}</span>
          <span className={`${s.repere} ${s.hasard}`} style={v({ '--d': 1 - SEUIL })}>{fr ? 'au-delà, peut-être le hasard' : 'beyond this, maybe chance'}</span>
          <span className={s.repere} style={v({ '--d': 1 })}>{fr ? 'aucun lien' : 'no link'}</span>
          <strong className={s.boule}>{insecable(question(MARS[0], 2, lang))}</strong>
          <ul>{IDS.map((id, i) => { const rang = MARS.findIndex(m => m.id === id), m = MARS[rang], f = Math.abs(m.r); return (
            <li key={id} data-sujet={!rang || undefined} style={v({ '--i': i, '--c': i % 4, '--l': i >> 2, '--cm': i % 3, '--lm': Math.floor(i / 3), '--rang': rang - 1, '--d': 1 - f, '--f': f })}>
              <b>{ecart(m, lang)}</b><span>{fiches[id].bref[lang]}</span>
            </li>) })}</ul>
        </div>
      </div>
    </section>
  )
}

/** Un mois vu de loin. L'angle d'un indicateur ne change jamais : on compare les mois d'un coup d'œil. */
const Mois = ({ m }: { m: number }) => (
  <svg viewBox="-62 -62 124 124" aria-hidden="true">
    <circle r="58" className={s.rond} /><circle r={22 + 36 * (1 - SEUIL)} className={s.pointille} />
    <circle r="13" className={s.rouge} />
    {ANNEE[m].slice(1).map((x, i) => { const a = IDS.indexOf(x.id) * Math.PI / 6 - Math.PI / 2, r = 22 + 36 * (1 - Math.abs(x.r)); return <circle key={x.id} cx={(r * Math.cos(a)).toFixed(1)} cy={(r * Math.sin(a)).toFixed(1)} r={(2.4 + 2.4 * Math.sqrt(Math.min(4, x.ampleur))).toFixed(1)} className={!i && Math.abs(x.r) >= SEUIL ? s.fort : s.faible} /> })}
  </svg>)

function Annee({ lang }: { lang: Lang }) {
  const fr = lang === 'fr'
  return (
    <section className={s.annee} data-theme="chaux">
      <header><h2>{fr ? 'Douze mois, douze réponses' : 'Twelve months, twelve answers'}</h2>
        <p>{fr ? 'Ces données sont inventées, et nous avons caché une cause dans chaque mois. L’outil ne la connaît pas\u00a0: il la cherche, semaine par semaine. Il la met en tête dix fois sur douze, et quand le lien est trop faible, il le dit. Ouvrez un mois pour vérifier.' : 'This data is made up, and we hid one cause in every month. The tool does not know it: it goes looking, week by week. It ranks the right one first ten times out of twelve, and says so when a link is too weak. Open a month to check.'}</p></header>
      <ol>{ANNEE.map((M, m) => { const [le, p] = M, net = Math.abs(p.r) >= SEUIL, c = CAUSES[m]; return (
        <li key={m}><button onClick={() => dispatchEvent(new CustomEvent('orbit:mois', { detail: m }))}>
          <Mois m={m} />
          <strong>{majuscule(nomsMois[lang][m])}</strong>
          <span>{fr ? 'Ventes' : 'Sales'} {ecart(le, lang)}</span>
          <span className={s.reponse}>{net ? `${fiches[p.id].nom[lang]}, ${nombre(p.r, lang, 2)}` : fr ? `Rien de net. Au plus près\u00a0: ${fiches[p.id].bref.fr.toLowerCase()}` : `Nothing clear. Closest: ${fiches[p.id].bref.en.toLowerCase()}`}</span>
          {c !== p.id && <span className={s.rate}>{fr ? 'Cause cachée\u00a0: ' : 'Hidden cause: '}{fiches[c].bref[lang].toLowerCase()}</span>}
        </button></li>) })}</ol>
      <p className={s.note}>{fr ? 'Au centre, les ventes du mois. En noir, le chiffre qui les explique le mieux, avec sa corrélation. Un indicateur garde le même angle toute l’année.' : 'Sales sit in the centre. In black, the number that explains them best, with its correlation. Each measure keeps the same angle all year.'}</p>
    </section>
  )
}

function Caractere({ lang }: { lang: Lang }) {
  const [mois, setMois] = useState(2), fr = lang === 'fr', M = ANNEE[mois]
  return (
    <section className={s.caractere} data-theme="chaux">
      <div className={s.mots}><h2>{fr ? 'Gras s’il explique, large s’il a bougé' : 'Bold if it explains, wide if it moved'}</h2>
        <p>{fr ? 'On sent ce qui compte avant de lire. La graisse suit la corrélation, la chasse suit l’ampleur du mouvement. Les deux réglages vivent dans une seule police, la Zalando Sans, et un seul fichier.' : 'You sense what matters before you read it. Weight follows correlation, width follows how far the number moved. Both live in a single typeface, Zalando Sans, and a single file.'}</p></div>
      <ul className={s.mur}>{IDS.map(id => { const m = M.find(x => x.id === id)!; return <li key={id} data-sujet={id === 'ventes' || undefined} style={v({ '--f': Math.abs(m.r), '--w': borner(m.ampleur / 3) })}><b>{ecart(m, lang)}</b> <span>{fiches[id].bref[lang]}</span></li> })}</ul>
      <label className={s.reglette}><span>{fr ? 'Changer de mois' : 'Change month'}</span><input type="range" min={0} max={11} value={mois} onChange={e => setMois(+e.target.value)} aria-valuetext={nomsMois[lang][mois]} /><output>{majuscule(nomsMois[lang][mois])}</output></label>
    </section>
  )
}

const Rouge = ({ lang }: { lang: Lang }) => {
  const fr = lang === 'fr'
  return (
    <section className={s.vermillon} data-theme="chaux">
      {[0, 1].map(i => <img key={i} className={`par ${s['goutte' + i]}`} style={v({ '--p': [.12, -.1][i] })} src={`/img/projets/orbit/gouttes-${i}.webp`} alt="" width={[700, 420][i]} height={[860, 516][i]} loading="lazy" />)}
      <h2>{fr ? 'Le vermillon, c’est du mercure' : 'Vermilion is mercury'}</h2>
      <div className={s.deux}>
        <p>{fr ? 'Broyez du mercure avec du soufre\u00a0: il devient rouge vermillon. Les chiffres sont donc en mercure, et celui qu’on interroge change de matière. C’est la seule couleur de l’outil, et elle n’a qu’un sens\u00a0: la question.' : 'Grind mercury with sulphur and it turns vermilion. So the numbers are mercury, and the one you question changes substance. It is the only colour in the tool, and it means one thing: the question.'}</p>
        <p>{fr ? 'Dans l’outil, une goutte ne bouge que si son calcul change. Elle prend l’arc le plus court, sa traînée montre d’où elle vient, puis elle s’arrête. Quand tout est posé, la page cesse de dessiner.' : 'In the tool, a drop moves only when its result changes. It takes the shortest arc, its trail shows where it came from, then it stops. Once everything has settled, the page stops drawing.'}</p>
      </div>
    </section>
  )
}

function Poche({ lang, famille }: { lang: Lang; famille: string }) {
  const fr = lang === 'fr'
  return (
    <section className={s.poche} data-theme="chaux">
      <div className={s.mots}>
        <h2>{fr ? 'Sur téléphone, la question vient sous le pouce' : 'On a phone, the question sits under your thumb'}</h2>
        <p>{fr ? 'Le grand cercle ne tient pas dans une poche. Il en reste la moitié haute\u00a0: la question descend, les chiffres tombent vers elle.' : 'The full circle does not fit in a pocket. The upper half stays: the question moves down and the numbers fall towards it.'}</p>
        <p>{fr ? 'Les noms raccourcissent. Les liens trop faibles gardent leur goutte mais perdent leur valeur, qui reste dans le tableau.' : 'Names get shorter. Weak links keep their drop but lose their figure, which stays in the table.'}</p>
        <p className={s.grand}>{fr ? 'Ce téléphone fonctionne. C’est le même outil que plus haut, dans 390 pixels.' : 'This phone works. It is the same tool as above, in 390 pixels.'}</p>
        <p className={s.petit}>{fr ? 'Vous l’avez en main\u00a0: c’est la version que vous venez d’utiliser.' : 'You are holding it: this is the version you just used.'}</p>
        <button className={`${s.bouton} ${s.petit}`} onClick={() => dispatchEvent(new CustomEvent('orbit:mois', { detail: 5 }))}>{fr ? 'Reprendre l’outil en juin' : 'Go back to the tool, in June'}</button>
      </div>
      <div className={`par ${s.telephone}`} style={v({ '--p': .06 })}><Systeme lang={lang} famille={famille} mini /></div>
    </section>
  )
}

function Capot({ lang }: { lang: Lang }) {
  const fr = lang === 'fr', L: [string, ReactNode][] = fr ? [
    ['Le calcul', 'Une corrélation de Pearson sur neuf semaines\u00a0: celle du milieu du mois, quatre avant, quatre après. Sous 0,67, un lien aussi fort arrive par hasard plus d’une fois sur vingt. C’est le cercle en pointillé.'],
    ['Ses limites', 'Neuf points, onze indicateurs comparés à la fois\u00a0: de fausses pistes passent. En juillet, la température devance les ruptures de stock, la vraie cause. Un produit réel demanderait plus d’historique et un seuil plus sévère.'],
    ['Le mercure', 'Un seul programme graphique WebGL2 écrit pour cette page, sans bibliothèque 3D. Sans lui, les gouttes sont dessinées en CSS et l’outil reste entier.'],
    ['Les données', 'Douze indicateurs, 70 semaines, une boutique de vélos qui n’existe pas. Tout se télécharge en CSV depuis le tableau.'],
    ['Le clavier', 'Tab passe d’une goutte à l’autre, Entrée la met au centre, les flèches changent de mois. Le tableau donne chaque valeur. En mouvement réduit, tout se pose sans trajet.'],
    ['Le poids', 'Propre à cette page, une fois compressé\u00a0: 22 ko de code, 6 ko de styles, 61 ko de police et 111 ko d’images. Le socle commun du site vient en plus.'],
  ] : [
    ['The maths', 'A Pearson correlation over nine weeks: the middle of the month, four before, four after. Below 0.67, a link that strong turns up by chance more than one time in twenty. That is the dashed circle.'],
    ['Its limits', 'Nine points, eleven measures compared at once: false leads get through. In July, temperature beats stock-outs, the real cause. A real product would need more history and a stricter threshold.'],
    ['The mercury', 'One WebGL2 graphics program written for this page, with no 3D library. Without it, the drops are drawn in CSS and the tool still does everything.'],
    ['The data', 'Twelve measures, 70 weeks, a bicycle shop that does not exist. Download it all as CSV from the table.'],
    ['The keyboard', 'Tab moves from drop to drop, Enter puts one in the centre, arrow keys change the month. The table gives every value. With reduced motion, everything lands without travelling.'],
    ['The weight', 'For this page alone, once compressed: 22 KB of code, 6 KB of styles, 61 KB of font and 111 KB of images. The site’s shared code comes on top.'],
  ]
  return (
    <section className={s.capot} data-theme="chaux">
      <h2>{fr ? 'Sous le capot' : 'Under the hood'}</h2>
      <dl>{L.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </section>
  )
}

export const Recit = ({ lang, famille }: { lang: Lang; famille: string }) => <div className={s.recit}>
  <Cases lang={lang} /><Annee lang={lang} /><Caractere lang={lang} /><Rouge lang={lang} /><Poche lang={lang} famille={famille} /><Capot lang={lang} />
</div>
