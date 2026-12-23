'use client'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const paliers = ['performance', 'equilibre', 'cinema'] as const
export type Palier = (typeof paliers)[number]
export const heures = ['aube', 'jour', 'soir', 'nuit'] as const
export type Heure = (typeof heures)[number]

type Prefs = {
  /** choix du visiteur */
  qualite: 'auto' | Palier
  heure: 'auto' | Heure
  mouvement: 'auto' | 'reduit' | 'complet'
  son: boolean
  visites: number
  /** état déduit, non conservé */
  palier: Palier
  palierAuto: Palier
  webgl: boolean
  /** pas de carte graphique : c'est le processeur qui dessine la 3D */
  logiciel: boolean
  reduit: boolean
  pret: boolean
  /** un dialogue couvre la page : les scènes derrière lui s'arrêtent */
  couvert: boolean
  regler: (p: Partial<Prefs>) => void
}

const neuf = { qualite: 'auto', heure: 'auto', mouvement: 'auto', son: false, visites: 0 } as const
const NEUF = JSON.stringify({ state: neuf, version: 0 })

export const usePrefs = create<Prefs>()(
  persist(
    set => ({
      ...neuf,
      palier: 'equilibre', palierAuto: 'equilibre', webgl: true, logiciel: false, reduit: false, pret: false, couvert: false,
      // l'adresse (?qualite=) et le stockage du visiteur peuvent dire n'importe quoi : un mot inconnu vaut « auto »
      // choisir une qualité refait l'estimation de la machine : la 3D qui s'était retirée revient
      regler: p => set(s => { const d = { ...(p.qualite && detecter()), ...p }, n = { ...s, ...d }, qualite = paliers.find(x => x === n.qualite); return { ...d, qualite: qualite ?? 'auto', heure: heures.find(x => x === n.heure) ?? 'auto', palier: qualite ?? n.palierAuto } }),
    }),
    {
      name: 'rr-prefs', partialize: ({ qualite, heure, mouvement, son, visites }) => ({ qualite, heure, mouvement, son, visites }),
      // des réglages d'origine ne s'écrivent pas : sinon la note reviendrait toute seule après « Effacer mes traces »
      storage: createJSONStorage(() => { const l = window.localStorage; return { getItem: k => l.getItem(k), removeItem: k => l.removeItem(k), setItem: (k, v) => v === NEUF ? l.removeItem(k) : l.setItem(k, v) } }),
    },
  ),
)

/** Revient aux réglages d'origine, et efface la note. */
export const oublierPrefs = () => usePrefs.getState().regler(neuf)

/** Estime ce que la machine peut tenir. Le compteur d'images corrige ensuite, voir components/scene/Scene.tsx. */
export function detecter(): { palierAuto: Palier; webgl: boolean; logiciel?: boolean } {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false })
  if (!gl) return { palierAuto: 'performance', webgl: false }
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const tactile = matchMedia('(pointer: coarse)').matches, logiciel = /swiftshader|llvmpipe|software|basic render/i.test(gpu)
  if (logiciel || n.connection?.saveData || (n.deviceMemory ?? 8) <= 2) return { palierAuto: 'performance', webgl: true, logiciel }
  if (tactile || (n.hardwareConcurrency ?? 8) <= 4 || /intel(?!.*arc)|mali|adreno [1-6]\d\d/i.test(gpu)) return { palierAuto: 'equilibre', webgl: true }
  return { palierAuto: 'cinema', webgl: true }
}

/** Compte, avant la 3D, les images venues en moins de 25 ms ; deux secondes au plus. */
let vives = 0
export function chronometrer(t: number, avant = 0, reste = 120) {
  if (t - avant < 25) vives++
  if (reste && vives < 5) requestAnimationFrame(u => chronometrer(u, t, reste - 1))
}
/** Vrai si le navigateur s'en tient à 30 images par seconde, comme un iPhone en économie d'énergie : baisser la définition ne rendrait rien de plus fluide. */
export const bride = () => vives < 5

export function heureLocale(d = new Date()): Heure {
  const h = d.getHours()
  return h < 6 || h >= 21 ? 'nuit' : h < 9 ? 'aube' : h < 17 ? 'jour' : 'soir'
}

/** Le visiteur tient à cette qualité : le site n'y touche plus. « Performance » aide les machines lentes, elle peut encore baisser ou laisser place à une image. */
export const tenue = (q: Prefs['qualite']) => q === 'equilibre' || q === 'cinema'

/** Pour le code hors React (transitions, simulations). */
export const reduit = () => usePrefs.getState().reduit
