/** Toute adresse inconnue arrive ici par proxy.ts, avec le code 404. Une seule page par langue, construite d'avance. */
export const generateStaticParams = () => [{ reste: ['introuvable'] }]
export { default, generateMetadata } from '../not-found'
