'use client'
import { usePrefs } from './prefs'

/** Bande sonore entièrement synthétisée : aucun fichier, aucun droit à gérer. Muette tant que le visiteur ne l'a pas demandée. */
type Bruit = 'pierre' | 'goutte' | 'vague' | 'cuivre' | 'reussite' | 'erreur'
let ctx: AudioContext | null = null, sortie: GainNode, riviere: { gain: GainNode; pan: StereoPannerNode } | null = null, souffle: AudioBuffer

function demarrer() {
  if (ctx) return ctx
  ctx = new AudioContext()
  sortie = ctx.createGain(); sortie.gain.value = 0
  const comp = ctx.createDynamicsCompressor(); sortie.connect(comp).connect(ctx.destination)
  souffle = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const d = souffle.getChannelData(0); let b = 0
  for (let i = 0; i < d.length; i++) { b = b * .985 + (Math.random() * 2 - 1) * .12; d[i] = b } // bruit brun : le corps du courant
  // la rivière : deux filtres qui dérivent lentement
  const gain = ctx.createGain(), pan = ctx.createStereoPanner(); gain.gain.value = .5; gain.connect(pan).connect(sortie)
  for (const [f, q, g, v] of [[420, .8, .5, .07], [1500, 1.6, .16, .11], [160, .7, .5, .05]]) {
    const n = ctx.createBufferSource(); n.buffer = souffle; n.loop = true; n.playbackRate.value = .8 + v * 3
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q
    const lfo = ctx.createOscillator(), prof = ctx.createGain(); lfo.frequency.value = v; prof.gain.value = f * .4; lfo.connect(prof).connect(bp.frequency); lfo.start()
    const a = ctx.createGain(); a.gain.value = g; n.connect(bp).connect(a).connect(gain); n.start()
  }
  // la tour : une quinte grave, à peine audible, comme un tuyau d'orgue vide
  for (const [f, g] of [[55, .035], [82.5, .022], [110.3, .012]]) {
    const o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain()
    o.type = 'triangle'; o.frequency.value = f; a.gain.value = g; l.frequency.value = f / 1100; lg.gain.value = g * .6; l.connect(lg).connect(a.gain); l.start(); o.connect(a).connect(sortie); o.start()
  }
  // la rivière suit le pointeur d'une oreille à l'autre, et grossit quand la page défile
  let y = scrollY
  addEventListener('pointermove', e => placer(e.clientX / innerWidth * 1.6 - .8), { passive: true })
  addEventListener('scroll', () => { const v = Math.min(1, Math.abs(scrollY - y) / 90); y = scrollY; debit(.5 + v * .7) }, { passive: true })
  addEventListener('scrollend', () => debit(.5))
  // un onglet caché se tait
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx!.suspend(); else if (usePrefs.getState().son) void ctx!.resume() })
  riviere = { gain, pan }
  return ctx
}
const placer = (x: number) => riviere?.pan.pan.setTargetAtTime(x, ctx!.currentTime, .25)
const debit = (d: number) => riviere?.gain.gain.setTargetAtTime(d, ctx!.currentTime, .3)

export function reglerSon(actif: boolean) {
  if (!actif && !ctx) return
  const c = demarrer(); c.resume()
  sortie.gain.cancelScheduledValues(c.currentTime); sortie.gain.setTargetAtTime(actif ? .55 : 0, c.currentTime, actif ? .8 : .12)
  if (!actif) setTimeout(() => { if (!usePrefs.getState().son) c.suspend() }, 700)
}

export function jouer(b: Bruit, x = 0) {
  if (!usePrefs.getState().son || !ctx || ctx.state !== 'running') return
  const c = ctx, t = c.currentTime, pan = c.createStereoPanner(); pan.pan.value = x; pan.connect(sortie)
  const note = (f0: number, f1: number, dur: number, g: number, type: OscillatorType = 'sine', quand = 0) => {
    const o = c.createOscillator(), a = c.createGain(); o.type = type
    o.frequency.setValueAtTime(f0, t + quand); o.frequency.exponentialRampToValueAtTime(f1, t + quand + dur * .6)
    a.gain.setValueAtTime(0, t + quand); a.gain.linearRampToValueAtTime(g, t + quand + .004); a.gain.exponentialRampToValueAtTime(.0001, t + quand + dur)
    o.connect(a).connect(pan); o.start(t + quand); o.stop(t + quand + dur)
  }
  const bruit = (f: number, dur: number, g: number, q = 1) => {
    const n = c.createBufferSource(), bp = c.createBiquadFilter(), a = c.createGain(); n.buffer = souffle; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur); n.connect(bp).connect(a).connect(pan); n.start(t, Math.random() * 3); n.stop(t + dur)
  }
  if (b === 'pierre') { bruit(900, .06, 1.6, 2); note(190, 120, .07, .12, 'triangle') }
  if (b === 'goutte') note(520 + Math.random() * 260, 1500, .13, .16)
  if (b === 'vague') bruit(520, .9, 1.2, .5)
  if (b === 'cuivre') { const f = 330 + Math.random() * 60; note(f, f * .995, 1.6, .06); note(f * 2.76, f * 2.75, 1.1, .03); note(f * 5.4, f * 5.38, .6, .016) }
  if (b === 'reussite') [392, 494, 587, 784].forEach((f, i) => note(f, f, .8, .07, 'sine', i * .09))
  if (b === 'erreur') { note(196, 165, .35, .1, 'triangle'); note(147, 131, .5, .08, 'triangle', .12) }
}
