import { lentille, viser } from './calcul'

/** Le calcul à l'envers se fait hors du fil principal : la page ne se fige jamais. */
addEventListener('message', (e: MessageEvent<Float64Array>) => { const h = lentille(viser(e.data)); (self as unknown as Worker).postMessage(h, [h.buffer]) })
