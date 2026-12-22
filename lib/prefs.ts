'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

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
  creatif: boolean
  visites: number
  /** état déduit, non conservé */
  palier: Palier
  palierAuto: Palier
  webgl: boolean
  reduit: boolean
  pret: boolean
  regler: (p: Partial<Prefs>) => void
}

export const usePrefs = create<Prefs>()(
  persist(
    set => ({
      qualite: 'auto', heure: 'auto', mouvement: 'auto', son: false, creatif: false, visites: 0,
      palier: 'equilibre', palierAuto: 'equilibre', webgl: true, reduit: false, pret: false,
      regler: p => set(s => { const n = { ...s, ...p }; return { ...p, palier: n.qualite === 'auto' ? n.palierAuto : n.qualite } }),
    }),
    { name: 'rr-prefs', partialize: ({ qualite, heure, mouvement, son, creatif, visites }) => ({ qualite, heure, mouvement, son, creatif, visites }) },
  ),
)

/** Estime ce que la machine peut tenir. Le compteur d'images corrige ensuite, voir components/scene/Scene.tsx. */
export function detecter(): { palierAuto: Palier; webgl: boolean } {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false })
  if (!gl) return { palierAuto: 'performance', webgl: false }
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const tactile = matchMedia('(pointer: coarse)').matches
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu) || n.connection?.saveData || (n.deviceMemory ?? 8) <= 2) return { palierAuto: 'performance', webgl: true }
  if (tactile || (n.hardwareConcurrency ?? 8) <= 4 || /intel(?!.*arc)|mali|adreno [1-6]\d\d/i.test(gpu)) return { palierAuto: 'equilibre', webgl: true }
  return { palierAuto: 'cinema', webgl: true }
}

export function heureLocale(d = new Date()): Heure {
  const h = d.getHours()
  return h < 6 || h >= 21 ? 'nuit' : h < 9 ? 'aube' : h < 17 ? 'jour' : 'soir'
}

/** Pour le code hors React (transitions, simulations). */
export const reduit = () => usePrefs.getState().reduit
