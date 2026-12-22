import type { CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import s from './capot.module.css'

/** Poids transférés, en ko (1 ko = 1 000 octets) : voir SOURCES.md pour la méthode. */
const POIDS = { code: 46, afacad: 67, shantell: 35.4, capture: 58 }
const nb = (n: number, lang: Lang) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1 })
const T = {
  fr: { titre: 'Sous le plancher', chapo: 'La page n’utilise ni vidéo, ni 3D. L’atelier est un dessin vectoriel tracé par du code. Il reste net sur n’importe quel écran.',
    faits: [
      ['L’heure commande tout', 'La journée est une liste d’horaires : qui est où, avec quoi en main. À chaque image, le programme demande où en est tout le monde à 11 h 40. C’est pour cela que l’on peut revenir en arrière.'],
      ['La profondeur tient en deux nombres', 'Bougez le pointeur : le point de fuite se déplace et chaque plan glisse selon sa distance. Le navigateur ne recalcule aucun contour.'],
      ['Tout se fait au clavier', 'Le volant, l’interrupteur, l’heure, les vannes et les nombres sont de vrais boutons et de vrais champs. Si vous avez demandé moins de mouvement, chaque geste montre directement son résultat.'],
      ['Ce que cette page ne fait pas', 'Aucun devis ne part. L’atelier, ses gens et ses chiffres sont inventés. Pour un vrai atelier, il faudrait relier sa messagerie, son agenda et son logiciel de factures, puis choisir avec lui où placer les vannes.'],
    ], poids: 'Ce que pèse le projet', ko: 'ko', noms: { code: 'Dessin, journée et commandes', afacad: 'Police de l’eau', shantell: 'Police de la main', capture: 'Capture du téléphone' }, note: 'Code minifié et compressé (gzip), sans compter ce que le reste du site charge déjà. Polices et image telles qu’elles sont envoyées.' },
  en: { titre: 'Under the floorboards', chapo: 'There is no video and no 3D on this page. The workshop is a vector drawing made by code, so it stays sharp on any screen.',
    faits: [
      ['The clock runs everything', 'The day is a timetable: who is where, holding what. For every frame, the program asks where everyone is at 11:40. That is why you can wind it backwards.'],
      ['Depth comes down to two numbers', 'Move your pointer and the vanishing point moves with it. Each layer slides according to its distance. The browser never redraws an outline.'],
      ['It all works from the keyboard', 'The wheel, the switch, the clock, the valves and the numbers are real buttons and real fields. If you have asked for less motion, each action goes straight to its result.'],
      ['What this page doesn’t do', 'No quote is ever sent. The workshop, its people and its numbers are made up. A real one would mean connecting its email, calendar and invoicing software, then deciding with its people where the valves go.'],
    ], poids: 'What the project weighs', ko: 'kB', noms: { code: 'Drawing, day and controls', afacad: 'The water’s typeface', shantell: 'The hand’s typeface', capture: 'Phone capture' }, note: 'Code minified and compressed (gzip), not counting what the rest of the site already loads. Fonts and image as sent.' },
}

export default function Capot({ lang }: { lang: Lang }) {
  const F = T[lang], max = Math.max(...Object.values(POIDS)), total = Object.values(POIDS).reduce((a, b) => a + b)
  return (
    <div className={s.capot}>
      <div className={s.haut}><header><h2>{F.titre}</h2><p>{F.chapo}</p></header>
      <dl className={s.faits}>{F.faits.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
      <div className={s.poids}>
        <h3>{F.poids}{lang === 'fr' ? ' : ' : ': '}{nb(total, lang)} {F.ko}</h3>
        <dl>{(Object.keys(POIDS) as (keyof typeof POIDS)[]).map(k => <div key={k} style={{ '--l': POIDS[k] / max } as CSSProperties}><dt>{F.noms[k]}</dt><dd>{nb(POIDS[k], lang)} {F.ko}</dd></div>)}</dl>
        <p>{F.note}</p>
      </div>
    </div>
  )
}
