/** La note tenue : une fondamentale et deux partiels faibles, derrière un filtre doux. */
export function creerVoix() {
  const c = new AudioContext(), sortie = c.createGain(), filtre = c.createBiquadFilter(); sortie.gain.value = 0; filtre.type = 'lowpass'; filtre.frequency.value = 2600; filtre.connect(sortie).connect(c.destination)
  const os = [[1, 1], [2.002, .16], [3.01, .05]].map(([r, g]) => { const o = c.createOscillator(), a = c.createGain(); a.gain.value = g; o.connect(a).connect(filtre); o.start(); return { o, r } })
  let neuf = true
  return {
    jouer(hz: number, force: number) {
      c.resume(); os.forEach(({ o, r }) => neuf ? o.frequency.setValueAtTime(hz * r, c.currentTime) : o.frequency.setTargetAtTime(hz * r, c.currentTime, .02)); neuf = false
      // l'oreille entend plus fort les aigus : on les adoucit
      sortie.gain.setTargetAtTime(.075 * force * Math.min(1, Math.sqrt(420 / hz)), c.currentTime, .18)
    },
    taire() { sortie.gain.setTargetAtTime(0, c.currentTime, .06) },
    fermer() { sortie.gain.setTargetAtTime(0, c.currentTime, .09); setTimeout(() => c.close(), 600) },
  }
}
export type Voix = ReturnType<typeof creerVoix>
