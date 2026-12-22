/** Version sans serveur, pour GitHub Pages. Seul `npm run pages` pose ces deux variables. */
export const statique = process.env.NEXT_PUBLIC_STATIQUE === 'oui'
/** Dossier où le site est rangé : « /nom-du-dépôt » sur GitHub Pages, rien sur un domaine à lui. */
export const BASE = process.env.NEXT_PUBLIC_BASE ?? ''
