'use client'
import { useSearchParams } from 'next/navigation'
import { useMemo, useState, type ReactNode } from 'react'
import { projets } from '@/content/particuliers'
import { courte, type IdFonction } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { chiffrer } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { Argent } from './Argent'
import { choixDe, lireAdresse, type Vise } from './calcul'
import { Etabli } from './Etabli'
import { Fabrique } from './Fabrique'
import { Fiche } from './Fiche'
import { Fin } from './Fin'

/** Ce que le visiteur règle pour payer moins ; repart de zéro quand il change de projet. */
export type Leviers = { pages: number; souple: boolean; tard: IdFonction[]; prets: number[] }
export type Commun = { vise: Vise; lang: Lang; dit: string }
const auDepart = (v: Vise): Leviers => ({ pages: choixDe(v).pages, souple: false, tard: [], prets: [] })

type Props = { lang: Lang; dit: string; children: ReactNode }
/** Sans serveur, c'est le navigateur qui lit l'adresse. */
export function ParticuliersLus(p: Props) { return <Particuliers {...p} depart={lireAdresse(Object.fromEntries(useSearchParams()))} /> }

/** Toute la page dépend d'un seul choix : la tour prise sur la table. `children` : les questions, rendues par le serveur. */
export function Particuliers({ depart, lang, dit, children }: Props & { depart: Vise }) {
  const [vise, setVise] = useState(depart)
  const [l, setL] = useState(() => auDepart(depart))
  const choisir = (v: Vise) => {
    if (v.projet === vise.projet && v.cas === vise.cas) return
    jouer('pierre')
    setVise(v); setL(a => ({ ...auDepart(v), prets: v.projet === vise.projet ? a.prets : [] }))
    const u = new URL(location.href); u.search = ''; u.searchParams.set('projet', v.projet)
    if (v.cas !== projets[v.projet].cas[0].id) u.searchParams.set('cas', v.cas)
    history.replaceState(history.state, '', u)
  }
  const regler = (p: Partial<Leviers>) => setL(a => ({ ...a, ...p }))
  const { choix, avant, devis } = useMemo(() => {
    const c = choixDe(vise), choix = { ...c, pages: l.pages, delai: l.souple ? 'souple' as const : 'normal' as const, fonctions: c.fonctions.filter(f => !l.tard.includes(f)) }
    return { choix, avant: chiffrer(c), devis: chiffrer(choix) }
  }, [vise, l])
  const commun = { vise, lang, dit: courte[lang] } // la mention entière est dite une fois, avec le premier prix
  return <>
    <Etabli {...commun} dit={dit} choisir={choisir} devis={avant} />
    <Fabrique {...commun} choisir={choisir} />
    <Fiche {...commun} choix={choix} devis={devis} prets={l.prets} regler={regler} />
    <Argent {...commun} choix={choix} avant={avant} devis={devis} leviers={l} regler={regler} />
    {children}
    <Fin {...commun} />
  </>
}
