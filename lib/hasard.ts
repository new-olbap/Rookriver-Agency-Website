/** Suite pseudo-aléatoire : la même graine donne toujours la même suite, donc la même rive ou la même cour à chaque visite. */
export const hasard = (g: number) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
