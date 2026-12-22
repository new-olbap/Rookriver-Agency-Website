import { create } from 'zustand'
/** Ce que le visiteur a trouvé avec le calculateur, repris à la fin de la page. */
export const useMesure = create<{ an: number; avis: string; touche: boolean }>(() => ({ an: 0, avis: '', touche: false }))
