import type { L } from '@/lib/i18n'
export type Laque = { id: string; nom: L; a: string; b: string }
export const laques: Laque[] = [
  { id: 'sel', nom: { fr: 'Sel', en: 'Salt' }, a: '#efe9e4', b: '#d8230a' },
]
export type Config = { laque: Laque; jantes: 'lune' | 'turbine' | 'bras' }
