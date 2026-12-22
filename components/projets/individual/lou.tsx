'use client'
import { createContext, use, type MouseEvent, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import s from './Phrase.module.css'

/** Ordre d'ouverture : ce qu'un recruteur cherche d'abord, les digressions ensuite. Une parenthèse emboîtée vient toujours après la sienne. */
export const ORDRE = ['stage', 'code', 'camping', 'nantes', 'cartes', 'langues', 'bus', 'utiles', 'bancs', 'six', 'presses', 'mots', 'python', 'fleches', 'gens', 'ans', 'lou']
export const RECRUTEUR = ORDRE.slice(0, 5)
const PARENT: Record<string, string> = { bus: 'cartes', bancs: 'cartes', mots: 'cartes', six: 'camping', python: 'code', fleches: 'nantes', gens: 'utiles' }
export const avecParent = (id: string) => (PARENT[id] ? [PARENT[id], id] : [id])
export const sans = (ouverts: string[], id: string) => ouverts.filter(x => x !== id && PARENT[x] !== id)

export type Vue = 'libre' | 'recruteur' | 'temps'
export type Etat = {
  lang: Lang; ouverts: string[]; vue: Vue
  changer: (ouverts: string[], vue?: Vue) => void
  /** chaque affichage de la phrase relève ses mots avant le changement, puis les fait couler après */
  inscrire: (avant: () => () => void) => () => void
}
export const Lou = createContext<Etat>(null!)
export const Ici = createContext<{ uid: string; fige?: boolean; suivre?: (e: MouseEvent, id: string) => void }>({ uid: '' })

/** Une parenthèse. Fermée : « mot (…) ». Ouverte, son texte s'écrit dans la phrase. Le bouton est le mot lui-même. */
export function P({ id, mot, n = 1, l, children }: { id: string; mot: string; n?: 1 | 2; /** repère de la vue recruteur */ l?: string; children: ReactNode }) {
  const { ouverts, changer } = use(Lou), { uid, fige } = use(Ici)
  const o = ouverts.includes(id), [g, d] = n === 1 ? '()' : '[]'
  if (fige) return <>{mot}{o && <> <b className={s.fort}>{g}</b>{children}<b className={s.fort}>{d}</b></>}</>
  // U+2060 : ni la virgule ni la parenthèse fermante ne passent seules à la ligne
  return <>
    <button type="button" className={`${s.mot} ${s.fort}`} aria-expanded={o} aria-controls={uid + id} onClick={() => changer(o ? sans(ouverts, id) : [...ouverts, id])}>
      {l ? <R l={l}>{mot}</R> : mot}{!o && <span className={s.signe} aria-hidden="true">{'\u00a0'}<i data-k={id + g}>{g}</i>…<i data-k={id + d}>{d}</i></span>}
    </button>{'\u2060'}
    <span id={uid + id} data-frag={id} data-ferme={o ? undefined : ''} className={s.frag}> <i className={s.fort} data-k={id + g}>{g}</i>{children}{'\u2060'}<i className={s.fort} data-k={id + d}>{d}</i></span>
  </>
}

/** Une idée liée à une autre : id « bus.a » mène à « bus.b ». C'est un vrai lien ; le trait d'encre va jusqu'où il mène. */
export function E({ id, children }: { id: string; children: ReactNode }) {
  const { uid, fige, suivre } = use(Ici)
  if (fige) return <span data-lien={id}>{children}</span>
  const autre = id.slice(0, -1) + (id.endsWith('a') ? 'b' : 'a')
  return <a className={s.idee} href={`#${uid}${autre}`} id={uid + id} data-lien={id} onClick={e => suivre?.(e, autre)}>{children}</a>
}

/** Ce qu'un recruteur cherche : surligné et annoté dans la marge en vue « 30 secondes ». */
export const R = ({ l, children }: { l: string; children: ReactNode }) => <mark className={s.repere} data-repere={l}>{children}</mark>

export const phrases: Record<Lang, ReactNode> = {
  fr: <>
    Je m’appelle <P id="lou" mot="Lou">je n’existe pas : un studio m’a inventée pour écrire cette page</P>, j’ai vingt-trois <P id="ans" mot="ans">et pas de photo ici : elle n’aurait rien dit de mes cartes</P>, <R l="études">j’étudie la cartographie</R> à <P id="nantes" mot="Nantes">deuxième année de master ; mon mémoire demande pourquoi on se perd dans <E id="hopital.a">les hôpitaux</E>, et si les <P n={2} id="fleches" mot="flèches">elles parlent aux services, jamais aux visiteurs</P> y sont pour quelque chose</P>, je dessine des <P id="cartes" mot="cartes">celle du <P n={2} id="bus" mot="bus de nuit"><E id="bus.a">l’horaire</E> tient sur un ticket plié en quatre et se lit sous un lampadaire ; la première version était belle, un chauffeur me l’a rendue</P>, celle des <P n={2} id="bancs" mot="bancs à l’ombre">deux étés <E id="pieds.a">à pied</E>, <E id="photos.a">deux cent quatorze bancs</E>, une teinte par heure d’ombre ; ma <E id="table.a">grand-mère</E> s’en sert pour de vrai</P>, celle des <P n={2} id="mots" mot="mots de ma famille">quarante et un, de Braga à Saint-Nazaire, posés là où quelqu’un les a dits pour la première fois ; il en reste un que personne ne sait placer</P></P> pour des gens <P id="presses" mot="pressés">un voyageur, une infirmière, vous</P>, je les <P id="code" mot="code"><R l="outils">HTML, CSS, SVG</R>, assez de JavaScript pour faire couler cette phrase, et un peu de <P n={2} id="python" mot="Python">les bancs ont d’abord été <E id="photos.b">deux cent quatorze photos</E> mal nommées</P></P>, j’ai tenu le <E id="guichet.a">guichet</E> d’un <P id="camping" mot="camping"><R l="expérience">trois étés</R>, quarante questions à l’heure, toujours les six <P n={2} id="six" mot="mêmes">la piscine, le pain, le wifi, le bruit, la météo et <E id="bus.b">le dernier bus</E></P></P>, je parle trois <P id="langues" mot="langues">français à l’école, portugais <E id="table.b">à table</E>, anglais <E id="guichet.b">au guichet</E></P>, et je cherche un <P id="stage" mot="stage" l="cherche"><R l="quand">six mois, de mars à août</R>, <R l="où">à Nantes, à Rennes ou à distance</R> ; on m’écrit à <R l="écrire">lou@individual.example</R></P> dans une équipe qui fabrique des choses <P id="utiles" mot="utiles"><E id="hopital.b">un hôpital</E>, un musée, une mairie, un journal : la taille m’est égale, pourvu qu’on me laisse aller voir les <P n={2} id="gens" mot="gens">une carte se dessine d’abord <E id="pieds.b">avec les pieds</E></P></P></>,
  en: <>
    My name is <P id="lou" mot="Lou">I don’t exist: a studio made me up to write this page</P>, I’m <P id="ans" mot="twenty-three">and there’s no photo here: it would tell you nothing about my maps</P>, <R l="studies">I study cartography</R> in <P id="nantes" mot="Nantes">second year of a master’s; my thesis asks why people get lost in <E id="hopital.a">hospitals</E>, and how much of it is down to the <P n={2} id="fleches" mot="arrows">they talk to departments, never to visitors</P></P>, I draw <P id="cartes" mot="maps">one of the <P n={2} id="bus" mot="night bus"><E id="bus.a">the timetable</E> fits on a ticket folded in four and reads under a street lamp; the first version was beautiful, and a driver handed it back to me</P>, one of <P n={2} id="bancs" mot="benches in the shade">two summers <E id="pieds.a">on foot</E>, <E id="photos.a">two hundred and fourteen benches</E>, one tint per hour of shade; my <E id="table.a">grandmother</E> actually uses it</P>, one of my <P n={2} id="mots" mot="family’s words">forty-one of them, from Braga to Saint-Nazaire, each pinned where somebody first said it; there is one left that nobody can place</P></P> for people in a <P id="presses" mot="hurry">a traveller, a nurse, you</P>, I code them <P id="code" mot="myself"><R l="tools">HTML, CSS, SVG</R>, enough JavaScript to make this sentence flow, and a little <P n={2} id="python" mot="Python">the benches started out as <E id="photos.b">two hundred and fourteen photos</E> with terrible names</P></P>, I ran the <E id="guichet.a">front desk</E> of a <P id="camping" mot="campsite"><R l="experience">three summers</R>, forty questions an hour, always the same <P n={2} id="six" mot="six">the pool, the bread, the wifi, the noise, the weather and <E id="bus.b">the last bus</E></P></P>, I speak three <P id="langues" mot="languages">French at school, Portuguese <E id="table.b">at dinner</E>, English <E id="guichet.b">at the front desk</E></P>, and I’m looking for an <P id="stage" mot="internship" l="wants"><R l="when">six months, March to August</R>, <R l="where">in Nantes, Rennes or remotely</R>; write to me at <R l="contact">lou@individual.example</R></P> with a team that makes things people <P id="utiles" mot="need"><E id="hopital.b">a hospital</E>, a museum, a town hall, a newspaper: I don’t mind the size, as long as I can go and meet the <P n={2} id="gens" mot="people">a map is drawn <E id="pieds.b">on foot</E> first</P></P></>,
}
