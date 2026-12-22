'use client'
import dynamic from 'next/dynamic'

/** Next précharge les styles de la page introuvable sur toutes les autres. Chargée à part, elle ne pèse que lorsqu'on s'y perd. */
export const CourDifferee = dynamic(() => import('./Cour').then(m => m.Cour))
