'use client'
import { useRef, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { pointeur, progression, suivre, useImage, useReduit } from '@/lib/mouvement'
import { suite } from './dessin'
import { articuler, Personne, reveiller, type Corps } from './gens'
import { FERME, OUVRE, place, recopies, vannes } from './journee'
import { Papier } from './papiers'
import { tx } from './textes'
import s from './raisons.module.css'

const T = {
  fr: { question: 'Comment montrer l’automatisation à quelqu’un qui n’a jamais entendu le mot ?', reponse: 'Une information ne se voit pas. Un papier que l’on porte dans un escalier, si. Et tout le monde sait à quoi sert un tuyau. Nous avons donc remplacé le schéma par un bâtiment : les gens marchent, ou bien l’eau coule.',
    escalier: 'L’escalier fait la démonstration', pourquoi: ['Dans la journée d’avant, Inès et Sami passent sept fois dans l’escalier à cause d’un papier. Dans celle d’après, jamais.', 'Le mouvement suit la même règle. Les gens ont un pas, une charge, un temps de trajet. L’eau n’attend qu’aux vannes. Rien ne bouge pour décorer.'], avecPapiers: 'Avec des papiers', avecEau: 'Avec de l’eau',
    main: 'La main fatigue', mainTexte: 'La Shantell Sans est l’écriture des gens. À chaque copie, les lettres perdent l’aplomb et les mots perdent des morceaux.', eau: 'L’eau ne relit pas de travers', eauTexte: 'L’Afacad Flux est l’écriture de l’eau. Ses lettres penchent dans le sens du courant : ici, votre pointeur ou votre défilement.',
    copies: ['3 rayons de 292 mm', '3 rayons de 292 mm', '3 rayons de 292mm', '3 rayon de 292 mm', '3 rayon 292 mm', '3 rayon 229 mm', '3 rayon 229 m', '3 rayon 22 9'],
    rouge: 'Le rouge, c’est quelqu’un', rougeTexte: 'Tout l’atelier est bleu. Le rouge minium ne marque que le travail des mains : une recopie avant, une vanne ouverte après. Voici les deux journées réduites à leurs couleurs, de 8 h à 18 h.' },
  en: { question: 'How do you show automation to somebody who has never heard the word?', reponse: 'You can’t see information. You can see a sheet of paper being carried up a flight of stairs. And everybody knows what a pipe is for. So we swapped the diagram for a building: either people walk, or water runs.',
    escalier: 'The stairs make the case', pourquoi: ['In the day before, Inès and Sami take the stairs seven times because of a piece of paper. In the day after, never.', 'Movement follows the same rule. People have a stride, a load, a time to get there. Water only waits at the valves. Nothing moves for decoration.'], avecPapiers: 'With paper', avecEau: 'With water',
    main: 'Hands get tired', mainTexte: 'Shantell Sans is how people write. With every copy the letters lose their footing and the words lose bits of themselves.', eau: 'Water doesn’t misread', eauTexte: 'Afacad Flux is how water writes. Its letters lean with the current: here, your pointer or your scrolling.',
    copies: ['3 spokes, 292 mm', '3 spokes, 292 mm', '3 spokes 292mm', '3 spoke, 292 mm', '3 spoke 292 mm', '3 spoke 229 mm', '3 spoke 229 m', '3 spoke 22 9'],
    rouge: 'Red means somebody', rougeTexte: 'The whole workshop is blue. Red lead marks only the work of hands: something copied out before, a valve opened after. Here are the two days boiled down to their colours, from 8 am to 6 pm.' },
}

/* Chronophotographie : dix instants du même trajet, posés par le moteur de la coupe. */
const TRAJET: Parameters<typeof place>[0] = [[0, 1400, 0, 'repos', -1], [1, 60, 1, 'repos', -1]], DUREE = 1484 / 2600, POSES = 11
const E = 'var(--encre)', W = 'var(--papier)'

function Escalier({ lang }: { lang: Lang }) {
  const F = T[lang], svg = useRef<SVGSVGElement>(null), corps = useRef<Corps[]>([]), reduit = useReduit()
  useImage(svg, t => {
    const R = svg.current!
    if (!corps.current.length) corps.current = [...R.querySelectorAll<SVGGElement>('[data-gens]')].map(reveiller)
    const pas = reduit ? 0 : progression(R) * 2.4, papiers = R.querySelectorAll('[data-papier]')
    corps.current.forEach((b, i) => {
      if (i === POSES) return articuler(b, 'ines', { x: 470, y: 850, sens: -1, geste: 'parler', d: 0, allure: 0, pente: 0 }, reduit ? 0 : t, .016)
      const u = (i + pas % 1) / POSES, p = place(TRAJET, 1 - DUREE * (1 - u))
      b.v = []; articuler(b, 'ines', p, 0, .016)
      b.el.style.opacity = (.16 + .84 * u ** 2).toFixed(2)
      papiers[i].setAttribute('transform', `translate(${(b.main[0] - 10).toFixed(1)} ${(b.main[1] - 12).toFixed(1)}) rotate(-8)`); (papiers[i] as SVGElement).style.opacity = b.el.style.opacity
    })
  })
  return (
    <svg ref={svg} viewBox="-60 230 1600 660" className={s.escalier} fill="none" stroke={E} strokeWidth={1.1} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M-60 510H742V546H-60Z" fill={E} stroke="none" />
      <path d={'M985 850' + suite(14, i => `v-24.3h${i < 13 ? -15.6 : -40}`)} strokeWidth={2.8} /><path d="M1003 850L766 482" transform="translate(-6 30)" strokeWidth={13} stroke={E} /><path d="M1003 850L766 482" transform="translate(-6 30)" strokeWidth={8} stroke="var(--eau-5)" /><path d="M-60 850H1540V900H-60Z" fill={E} stroke="none" />
      <path d={'M989 748L766 402H700' + suite(8, i => `M${989 - i * 31.8} ${748 - i * 49.4}v96`)} strokeWidth={2} />
      <path d="M408 546V850" stroke={E} strokeWidth={30} strokeLinecap="butt" /><path d="M408 546V850" stroke="var(--eau-5)" strokeWidth={24} strokeLinecap="butt" /><path d="M402 546V850" stroke="var(--eau-3)" strokeWidth={4} className={s.courant} />
      <path d="M396 740H420V758H396ZM388 560h40v14h-40z" fill={W} strokeWidth={2.2} />
      <path d="M300 762h124v88H308z" fill="var(--eau-4)" strokeWidth={2.8} /><path d="M290 750h144v14H290z" fill={W} strokeWidth={2.8} /><path d={suite(7, i => `M${322 + i * 15} 768V846`)} />
      {Array.from({ length: POSES }, (_, i) => <g key={i}><Personne qui="ines" /><g data-papier=""><Papier type="commande" /></g></g>)}
      <Personne qui="ines" />
      <text x={-20} y={300} className={s.mot} fill={E} stroke="none">{F.avecPapiers}</text><text x={-20} y={604} className={s.mot} fill={E} stroke="none">{F.avecEau}</text>
    </svg>
  )
}

const Journee = ({ nom, blocs }: { nom: string; blocs: [number, number][] }) => <div className={s.journee}><b>{nom}</b><div>{blocs.map(([a, b]) => <i key={a} style={{ left: `${(a - OUVRE) / (FERME - OUVRE) * 100}%`, width: `${(b - a) / (FERME - OUVRE) * 100}%` }} />)}</div></div>

export default function Raisons({ lang }: { lang: Lang }) {
  const F = T[lang], courant = useRef<HTMLParagraphElement>(null), k = useRef({ y: 0, a: 9 }), reduit = useReduit()
  useImage(courant, (t, dt) => {
    if (reduit) return
    const v = (scrollY - k.current.y) / dt; k.current.y = scrollY
    const but = Math.abs(v) > 40 ? Math.sign(v) * 14 : pointeur.actif ? pointeur.nx * 14 : 9 + 5 * Math.sin(t)
    k.current.a = suivre(k.current.a, but, 3.5, dt); courant.current!.style.fontVariationSettings = `'slnt' ${(-k.current.a).toFixed(2)}` // négatif : penché vers l’avant
  })
  return (
    <div className={s.raisons}>
      <header className={s.question}><h2>{F.question}</h2><p>{F.reponse}</p></header>
      <div className={s.scene}><div className={s.marches}><h3>{F.escalier}</h3>{F.pourquoi.map(p => <p key={p}>{p}</p>)}</div><Escalier lang={lang} /></div>
      <div className={s.lettres}>
        <div className={s.main} aria-hidden="true">{F.copies.map((c, i) => <p key={i} style={{ fontVariationSettings: `'INFM' ${i * 14}, 'BNCE' ${i * 8.5}`, '--n': i } as CSSProperties}>{c}</p>)}</div>
        <div className={s.dire}><h3>{F.main}</h3><p>{F.mainTexte}</p></div>
        <p ref={courant} className={s.eau} aria-hidden="true">{F.copies[0]}</p>
        <div className={s.dire}><h3>{F.eau}</h3><p>{F.eauTexte}</p></div>
      </div>
      <div className={s.rouge}><div><h3>{F.rouge}</h3><p>{F.rougeTexte}</p></div><div className={s.journees} aria-hidden="true"><Journee nom={tx[lang].avant} blocs={recopies} /><Journee nom={tx[lang].apres} blocs={vannes} /></div></div>
    </div>
  )
}
