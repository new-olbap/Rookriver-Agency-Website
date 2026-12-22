import { Color, Vector2, Vector3 } from 'three'
import type { Etat } from './etat'

/** Donne à l'état ses couleurs et ses vecteurs de départ, une seule fois. À appeler avant de monter la tour. */
export function habiller(e: Etat) {
  if (e.lueur) return e
  const u = e.u
  u.uNu.value = new Color().setRGB(.95, .56, .437); u.uBrun.value = new Color().setRGB(.36, .135, .085)
  u.uHaut.value = new Color('#8fc3b1'); u.uHorizon.value = new Color('#cfe3da'); u.uProfond.value = new Color('#0e3a33'); u.uLettres.value = new Color('#081714'); u.uFeu.value = new Color('#ffe9d2')
  u.uSoleil.value = new Vector3(-.6, .5, .6).normalize(); u.uRes.value = new Vector2(1, 1); e.lueur = new Color('#ff9a45')
  return e
}
