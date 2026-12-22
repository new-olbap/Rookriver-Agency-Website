export const langues = ['fr', 'en'] as const
export type Lang = (typeof langues)[number]
/** Une valeur dans les deux langues. */
export type L<T = string> = Record<Lang, T>
/** Le deux-points, précédé d'une espace insécable en français. */
export const deux = (l: Lang) => l === 'fr' ? '\u00a0: ' : ': '
export const estLangue = (x: string): x is Lang => langues.includes(x as Lang)
