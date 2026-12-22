/** Calcul du temps rendu par une automatisation. Que des multiplications : chaque étape peut être montrée au visiteur. */
export type EntreeRoi = {
  /** par personne et par semaine */ repetitions: number
  minutes: number
  personnes: number
  /** coût d'une heure de travail, charges comprises */ taux: number
  /** part de la tâche qu'une machine peut faire, 0 à 1 */ part: number
  /** mise en place, payée une fois */ cuivre: number
  /** usage, payé chaque mois */ eau: number
}
/** 52 semaines moins 5 de congés et environ 2 de jours fériés */
export const SEMAINES = 45

export function calculerRoi(e: EntreeRoi) {
  const passees = e.repetitions * e.minutes / 60 * e.personnes, semaine = passees * e.part
  const an = semaine * SEMAINES, mois = an / 12, valeur = an * e.taux, valeurMois = valeur / 12, net = valeurMois - e.eau
  const coutAn = e.cuivre + e.eau * 12
  return {
    passees, semaine, mois, an, valeur, valeurMois, coutAn,
    /** ce qui reste la première année, une fois tout payé */ gainAn1: valeur - coutAn,
    /** gain rapporté à la dépense de la première année ; null si rien n'est dépensé */ roi: coutAn ? (valeur - coutAn) / coutAn : null,
    /** mois au bout desquels la mise en place est remboursée ; null si l'usage coûte plus que le temps rendu */ pointMort: net > 0 ? e.cuivre / net : null,
  }
}
/** Les deux vases communicants : ce qu'on a versé et ce qui est revenu, mois après mois. */
export const vases = (e: EntreeRoi, mois = 24) => { const v = calculerRoi(e).valeurMois; return Array.from({ length: mois + 1 }, (_, m) => ({ mois: m, verse: e.cuivre + e.eau * m, rendu: v * m })) }

/** Tâches courantes, avec une part automatisable prudente. Point de départ à ajuster, pas une mesure. */
export const taches = {
  factures: { nom: { fr: 'Saisir des factures', en: 'Entering invoices' }, repetitions: 15, minutes: 6, part: .7 },
  courriels: { nom: { fr: 'Répondre aux mêmes questions', en: 'Answering the same questions' }, repetitions: 40, minutes: 5, part: .55 },
  rendezvous: { nom: { fr: 'Caler des rendez-vous', en: 'Scheduling appointments' }, repetitions: 20, minutes: 8, part: .8 },
  relances: { nom: { fr: 'Relancer des clients', en: 'Following up with clients' }, repetitions: 12, minutes: 7, part: .75 },
  rapports: { nom: { fr: 'Préparer des rapports', en: 'Preparing reports' }, repetitions: 2, minutes: 90, part: .6 },
  copie: { nom: { fr: 'Recopier d’un logiciel à l’autre', en: 'Copying between two programs' }, repetitions: 30, minutes: 4, part: .85 },
} as const
export type Tache = keyof typeof taches
