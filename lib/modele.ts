import { useGLTF } from '@react-three/drei'

/** Les modèles sont rangés déjà compressés (gzip) : ils voyagent légers chez n'importe quel hébergeur. Un .glb ordinaire se lit aussi. */
const ouvrir: Parameters<typeof useGLTF>[3] = l => {
  if (Object.hasOwn(l, 'parse')) return // le chargeur est partagé par toutes les scènes
  const lire = l.parse.bind(l)
  l.parse = (d, chemin, fini, rate) => {
    if (new Uint8Array(d as ArrayBuffer)[0] !== 0x1f) return lire(d, chemin, fini, rate)
    new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(b => lire(b, chemin, fini, rate)).catch(rate)
  }
}
export const useModele = (url: string) => useGLTF(url, false, true, ouvrir)
export const prechargerModele = (url: string) => useGLTF.preload(url, false, true, ouvrir)
