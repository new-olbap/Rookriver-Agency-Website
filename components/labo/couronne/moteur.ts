import { plein } from '../../../lib/gl.ts'
import { FINITION, SCENE } from './nuanceur.ts'
import { MAX_POINTES, POINTS_ONDE, PORTEE, decrire, onde, type Liquide, type Regime } from './physique.ts'

export type Impact = { x: number; z: number; t: number; graine: number }
/** panneau : largeur couverte à droite, en pixels CSS ; pas et rebonds : le budget par pixel */
export type Vue = { regime: Regime; liquide: Liquide; impacts: Impact[]; tour: number; plongee: number; panneau: number; pas: number; rebonds: number; couleurs: { fond: number[]; halo: number[]; accent: number[] } }

const TAN = .176, rad = Math.PI / 180
export const lineaire = (hex: string) => [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })

/** Cadrage : la couronne à son plus haut remplit la place laissée par le titre et le panneau, quelle que soit la goutte. */
export function cadrer(v: Vue, w: number, h: number) {
  const r = v.regime, large = (r.levre(r.tMax) * 100 + .35) * 1.12, sujet = 2.6 * (large / 2.6) ** .85, etroit = w < h
  // l'en-tête et le titre prennent 350 px : sur un écran bas, la couronne se fait plus petite au lieu de passer dessous
  const demi = Math.max(sujet * (v.panneau ? Math.max(1.02, .62 * h / (h - 350)) : 1.02), sujet * 1.0 / ((w - v.panneau) / h)), el = v.plongee * rad
  return { demi, dist: demi / TAN, vise: r.hMax * 45, el, dx: -v.panneau / h, dy: etroit ? -.2 : v.panneau ? 150 / h : .16, bord: sujet * 3.5 }
}
/** Point de l'eau sous le pointeur, dans le repère du bassin ; rien si l'on vise à côté. */
export function viser(v: Vue, w: number, h: number, px: number, py: number) {
  const c = cadrer(v, w, h), x = ((px * 2 - w) / h - c.dx) * TAN, y = ((h - py * 2) / h - c.dy) * TAN, s = Math.sin(c.el), k = Math.cos(c.el), dy = y * k - s
  if (dy > -.01) return null
  const l = (c.vise + c.dist * s) / -dy, X = x * l, Z = c.dist * k + (-y * s - k) * l, a = v.tour * rad, q = { x: Math.cos(a) * X - Math.sin(a) * Z, z: Math.sin(a) * X + Math.cos(a) * Z }
  return Math.max(Math.abs(q.x), Math.abs(q.z)) < c.bord * .93 ? q : null
}
/** la goutte entre par le haut de l'image */
export const depart = (v: Vue, w: number, h: number) => -(cadrer(v, w, h).demi * .95) / 100 / v.regime.U

export function creerMoteur(toile: HTMLCanvasElement) {
  const scene = plein(toile, SCENE, { alpha: true })
  if (!scene) return null
  const fini = plein(toile, FINITION, { alpha: true })!, { gl } = scene
  const tex = (filtre: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre === gl.LINEAR_MIPMAP_LINEAR ? gl.LINEAR : filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t }
  const ondes = tex(gl.LINEAR), doigts = tex(gl.NEAREST), image = tex(gl.LINEAR_MIPMAP_LINEAR)
  const aO = new Float32Array(POINTS_ONDE * 12), aD = new Float32Array(MAX_POINTES * 48), u = new Float32Array(72)
  let grain = 0

  function tracer(v: Vue, w: number, h: number, tuiles: number) {
    const c = cadrer(v, w, h), a = v.tour * rad, cs = Math.cos(a), sn = Math.sin(a), W = toile.width, H = toile.height
    v.impacts.forEach((p, i) => {
      decrire(v.regime, p.t, p.graine, u, i * 24, aD, i * MAX_POINTES * 16); onde(v.regime, p.t, aO, i * POINTS_ONDE * 4)
      u[i * 24] = cs * p.x + sn * p.z; u[i * 24 + 1] = -sn * p.x + cs * p.z
    })
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.bindTexture(gl.TEXTURE_2D, ondes); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, POINTS_ONDE, 3, 0, gl.RGBA, gl.FLOAT, aO)
    gl.bindTexture(gl.TEXTURE_2D, doigts); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4 * MAX_POINTES, 3, 0, gl.RGBA, gl.FLOAT, aD)
    const uni = {
      uTaille: [W, H], uDecal: [c.dx, c.dy], uTour: [cs, sn], uAzimut: a, uCam: [c.vise, c.el, c.dist, TAN], uNb: v.impacts.length, uPas: v.pas, uRebonds: v.rebonds,
      uLiquide: ['eau', 'lait', 'encre', 'cuivre'].indexOf(v.liquide), uBord: c.bord, uPortee: PORTEE * v.regime.D * 100, uConge: Math.min(.5, .9 * v.regime.D * 100), uI: u,
      uFond: v.couleurs.fond, uHalo: v.couleurs.halo, uAccent: v.couleurs.accent, uOndes: ondes, uDoigts: doigts,
    }
    // en tuiles, une grande image ne bloque pas la carte graphique d'un seul tenant
    gl.enable(gl.SCISSOR_TEST)
    for (let j = 0; j < tuiles; j++) for (let i = 0; i < tuiles; i++) { const x = Math.floor(W * i / tuiles), y = Math.floor(H * j / tuiles); gl.scissor(x, y, Math.floor(W * (i + 1) / tuiles) - x, Math.floor(H * (j + 1) / tuiles) - y); scene!.dessiner(uni); if (tuiles > 1) gl.flush() }
    gl.disable(gl.SCISSOR_TEST)
    gl.bindTexture(gl.TEXTURE_2D, image); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 0, 0, W, H, 0); gl.generateMipmap(gl.TEXTURE_2D)
    fini.dessiner({ uImage: image, uTaille: [W, H], uGrain: grain = (grain + .37) % 7 })
  }
  return {
    gl,
    dessiner(v: Vue, definition: number) { scene.tailler(definition); tracer(v, toile.clientWidth, toile.clientHeight, 1) },
    /** rend en grand puis lit la toile dans la même tâche : rien ne clignote, rien ne dépend de preserveDrawingBuffer */
    image(v: Vue, definition: number) {
      const w = toile.clientWidth, h = toile.clientHeight, k = Math.min(Math.max(2400 / w, 2), Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 4096) / Math.max(w, h))
      toile.width = Math.round(w * k); toile.height = Math.round(h * k); tracer({ ...v, pas: 140, rebonds: 7 }, w, h, 6)
      const p = new Promise<Blob | null>(ok => toile.toBlob(ok, 'image/png'))
      this.dessiner(v, definition)
      return p
    },
    detruire() { for (const t of [ondes, doigts, image]) gl.deleteTexture(t); scene.detruire() },
  }
}
export type Moteur = NonNullable<ReturnType<typeof creerMoteur>>
