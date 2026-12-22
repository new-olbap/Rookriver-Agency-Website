import { distances } from '@/components/legal/gravure'
import { RIVIERE, TOUR } from '@/content/marque'
import { couler, creuser, glisser, hasard, TRAIT, type Goutte, type Relief } from './gouttes'
import { CHIMIE, DEPOT, RELIEF, RENDU, SOMMET, TRAITS } from './shaders'

export type Outil = 'mouiller' | 'polir' | 'graver'
export type Reglages = { annees: number; pluie: number; sel: number }
/** Un geste gardé en mémoire, à l'âge où il a été fait. seg : points du trait, autour du centre du sujet. */
export type Geste = { pas: number; outil: Outil; seg: number[]; graine: number }
type U = number | number[] | Float32Array | WebGLTexture
type Etat = { a: WebGLTexture; b: WebGLTexture; f: WebGLFramebuffer; fa: WebGLFramebuffer }

const PAR_AN = 4, RAYON: Record<Outil, number> = { mouiller: .04, polir: .055, graver: .0078 }, RANG: Record<Outil, number> = { mouiller: 0, polir: 1, graver: 2 }

/** distance signée au bord du monogramme, positive dedans, pour un cadre de côté 1 */
function sigle(n: number) {
  const c = document.createElement('canvas'); c.width = c.height = n
  const x = c.getContext('2d', { willReadFrequently: true })!; x.scale(n / 116, n / 116); x.translate(5, 8); x.fill(new Path2D(TOUR)); x.fill(new Path2D(RIVIERE))
  const d = x.getImageData(0, 0, n, n).data, p = Uint8Array.from({ length: n * n }, (_, i) => d[i * 4 + 3] > 127 ? 1 : 0)
  const dedans = distances(p, n, n), dehors = distances(p.map(v => 1 - v), n, n)
  return Float32Array.from(dedans, (v, i) => (v - dehors[i]) / n)
}

/** Rend null si la carte graphique ne sait pas écrire dans des textures à virgule. */
export function creer(canvas: HTMLCanvasElement, o: { cote: number; parImage: number; telephone: boolean; titre: number; entete: number; approche: number; gestes: Geste[]; fond: number[] }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'))) return null
  const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, min = Math.min(W, H), ecran = [W / min, H / min], dim = ecran.map(v => v * 1.07)

  // composition : la tôle est posée entre la navigation et le titre (ordinateur), ou sous le titre (téléphone)
  const px = (y: number) => dim[1] / 2 - ecran[1] / 2 + y / min
  const titre = Math.min(o.titre, H * .5)
  const bas = o.telephone ? -9 : px(titre), haut = px(H - (o.telephone ? titre : o.entete))
  const libre = o.telephone ? W : W - 380, hTole = H - titre - (o.telephone ? 34 : o.entete + 26)
  const marque = Math.min(hTole, libre * .8) / min * 1.12
  const centre = [dim[0] / 2 + (libre / 2 - W / 2) / min, o.telephone ? px((H - titre) / 2) : px((titre + 16 + H - o.entete) / 2)]

  // une fois le titre parti, l'appareil s'approche : la tôle prend sa place sans que son bord de référence bouge
  const vise = Math.min(1.55, Math.max(1, o.telephone ? (H - o.approche) / (H - titre) : (H - o.entete - o.approche) / (H - o.entete - titre)))
  const cam = [centre[0] - dim[0] / 2, o.telephone ? -ecran[1] / 2 : haut - dim[1] / 2, 1]

  const progs: WebGLProgram[] = [], textures: WebGLTexture[] = [], tampons: WebGLFramebuffer[] = []
  const programme = (v: string, f: string) => {
    const p = gl.createProgram()!; progs.push(p)
    for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s) ?? 'shader'); gl.attachShader(p, s); gl.deleteShader(s) }
    gl.linkProgram(p)
    const loc = new Map<string, WebGLUniformLocation | null>()
    return (u: Record<string, U>) => {
      gl.useProgram(p); let n = 0
      for (const [k, x] of Object.entries(u)) {
        if (!loc.has(k)) loc.set(k, gl.getUniformLocation(p, k))
        const l = loc.get(k)!
        if (typeof x === 'number') gl.uniform1f(l, x)
        else if (x instanceof Float32Array) gl.uniform4fv(l, x)
        else if (Array.isArray(x)) { if (x.length === 2) gl.uniform2fv(l, x); else if (x.length === 3) gl.uniform3fv(l, x); else gl.uniform4fv(l, x) }
        else { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, n++) }
      }
    }
  }
  const texture = (interne: number, l: number, h: number, format: number = gl.RGBA, type: number = gl.HALF_FLOAT, donnees: ArrayBufferView | null = null) => {
    const t = gl.createTexture()!; textures.push(t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, interne, l, h, 0, format, type, donnees)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const tampon = (...t: WebGLTexture[]) => {
    const f = gl.createFramebuffer()!; tampons.push(f); gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f
  }
  const l = Math.round(dim[0] >= dim[1] ? o.cote : o.cote * dim[0] / dim[1]), h = Math.round(dim[0] >= dim[1] ? o.cote * dim[1] / dim[0] : o.cote), tx = [1 / l, 1 / h]
  const etat = (): Etat => { const a = texture(gl.RGBA16F, l, h), b = texture(gl.RGBA16F, l, h); return { a, b, f: tampon(a, b), fa: tampon(a) } }

  const pRelief = programme(SOMMET, RELIEF), pChimie = programme(SOMMET, CHIMIE), pDepot = programme(TRAITS, DEPOT), pRendu = programme(SOMMET, RENDU)
  const vide = gl.createVertexArray(), tole = [bas, haut, ...centre]
  const passe = (f: WebGLFramebuffer | null, w: number, y: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, y); gl.bindVertexArray(vide); gl.drawArrays(gl.TRIANGLES, 0, 3) }

  // relief : une fois pour la carte graphique, une fois plus petit pour les gouttes
  const uRelief = { uDim: dim, uPlaque: tole, uMarque: marque, uSigle: texture(gl.R16F, 320, 320, gl.RED, gl.FLOAT, sigle(320)) }
  const relief = texture(gl.RGBA16F, l, h), rl = l >> 1, rh = h >> 1, fRelief = tampon(relief), fPetit = tampon(texture(gl.RGBA8, rl, rh, gl.RGBA, gl.UNSIGNED_BYTE))
  pRelief({ ...uRelief, uPas: [dim[0] / l, dim[1] / h], uPaquet: 0 }); passe(fRelief, l, h)
  const lu = new Uint8Array(rl * rh * 4)
  pRelief({ ...uRelief, uPas: [dim[0] / rl, dim[1] / rh], uPaquet: 1 }); passe(fPetit, rl, rh)
  gl.readPixels(0, 0, rl, rh, gl.RGBA, gl.UNSIGNED_BYTE, lu)
  const neuf = Float32Array.from({ length: rl * rh }, (_, i) => ((lu[i * 4] + lu[i * 4 + 1] / 255) / 255 - .3) / 20)
  const R: Relief = { h: neuf.slice(), l: rl, ht: rh, dx: dim[0] / rl, dy: dim[1] / rh }

  let cur = etat(), autre = etat(), montre: Etat | null = null
  const cles = new Map<number, Etat>(), reserve: Etat[] = []
  let reg: Reglages = { annees: 0, pluie: 0, sel: 0 }, pas = 0, cible = 0, cache = false, refaire = false, graine = 7, attente = 0
  let gouttes: Goutte[] = [], pluieDue = 0, traits: number[] = []
  let file: { outil: Outil; force: number; segs: number[] }[] = []
  const gestes = o.gestes

  const tamponTraits = gl.createBuffer(), vaoTraits = gl.createVertexArray()
  gl.bindVertexArray(vaoTraits); gl.bindBuffer(gl.ARRAY_BUFFER, tamponTraits)
  for (const [i, n, d] of [[0, 4, 0], [1, 3, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, TRAIT * 4, d); gl.vertexAttribDivisor(i, 1) }

  /** pose dans l'état courant l'eau des traits en attente */
  const deposer = () => {
    if (!traits.length) return
    pDepot({ uDim: dim }); gl.bindFramebuffer(gl.FRAMEBUFFER, cur.fa); gl.viewport(0, 0, l, h); gl.bindVertexArray(vaoTraits)
    gl.bindBuffer(gl.ARRAY_BUFFER, tamponTraits); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(traits), gl.STREAM_DRAW)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, traits.length / TRAIT); gl.disable(gl.BLEND); traits = []
  }
  const segs = new Float32Array(32)
  const chimie = (dAn: number, dSec: number, g?: { outil: Outil; force: number; segs: number[] }) => {
    if (g) segs.set(g.segs)
    pChimie({ uA: cur.a, uB: cur.b, uR: relief, uTx: tx, uDim: dim, uPlaque: tole, uDt: dAn, uDs: dSec, uPluie: reg.pluie, uSel: reg.sel, uAn: pas / PAR_AN, uG: g ? [RANG[g.outil], RAYON[g.outil], g.force, g.segs.length / 4] : [0, 1, 0, 0], uS: segs })
    passe(autre.f, l, h);[cur, autre] = [autre, cur]
  }
  const copier = (de: Etat, vers: Etat) => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, de.f); gl.activeTexture(gl.TEXTURE0)
    for (const [i, t] of [vers.a, vers.b].entries()) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, l, h) }
  }
  const versTole = (s: number[]) => s.map((v, i) => v + centre[i % 2])
  /** l'eau d'un geste repart en gouttes ; même graine, mêmes gouttes */
  const naitre = (s: number[], g: number, compte: number) => {
    const r = hasard(g), n = 1 + Math.floor(Math.hypot(s[2] - s[0], s[3] - s[1]) * 70 + r())
    return Array.from({ length: n }, (): Goutte => { const t = r(), a = r() * 6.28, d = Math.sqrt(r()) * RAYON.mouiller; return { x: s[0] + (s[2] - s[0]) * t + Math.cos(a) * d, y: s[1] + (s[3] - s[1]) * t + Math.sin(a) * d, vx: 0, vy: 0, m: .3 + r() * .8, compte } })
  }
  const morceaux = (g: Geste, a: number, f: (s: number[], i: number) => void) => { for (let i = a; i + 3 < g.seg.length; i += 2) f(versTole(g.seg.slice(i, i + 4)), i) }
  const refaireGeste = (g: Geste) => {
    let lot: number[] = []; const vider = () => { if (lot.length) chimie(0, 0, { outil: g.outil, force: 1, segs: lot }); lot = [] }
    morceaux(g, 0, (s, i) => { lot.push(...s); if (lot.length === 32) vider(); if (g.outil === 'mouiller') naitre(s, g.graine + i, 1).forEach(x => couler(x, R, traits)) })
    vider(); deposer()
  }
  const graverRelief = (g: Geste) => { if (g.outil === 'graver') morceaux(g, 0, s => creuser(R, s, RAYON.graver * 1.6, RAYON.graver * .6)) }
  const rejouer = (de: (g: Geste) => boolean) => gestes.filter(de).forEach(g => { graverRelief(g); refaireGeste(g) })

  /** un quart d'année : la pluie tombée, puis la chimie */
  const vieillir = () => {
    const r = hasard(graine + pas * 7919), n = Math.round(reg.pluie * 26)
    for (let i = 0; i < n; i++) couler({ x: r() * dim[0], y: bas > 0 ? bas + (haut - bas) * Math.sqrt(r()) : Math.min(haut, r() * dim[1]), vx: 0, vy: 0, m: .3 + r() * r() * .95, compte: .16 }, R, traits)
    // l'ourlet rassemble l'eau et la lâche toujours aux mêmes endroits : le mur se tache là
    if (bas > 0) for (let i = 0; i < n * .7; i++) { const k = hasard(graine + Math.floor(r() ** 1.5 * 19) * 31), x = k() * dim[0], fort = k(); couler({ x: x + (r() - .5) * .05 * k(), y: bas - .004, vx: 0, vy: 0, m: .16 + r() * r() * fort * .8, compte: 0 }, R, traits) }
    deposer(); chimie(1 / PAR_AN, 0); pas++
    if (pas % (10 * PAR_AN) === 0 && !cles.has(pas)) { const k = reserve.pop() ?? etat(); copier(cur, k); cles.set(pas, k) }
    rejouer(g => g.pas === pas)
  }
  const oublier = (apres: number) => { for (const [k, e] of cles) if (k > apres) { reserve.push(e); cles.delete(k) } }
  /** revient au dernier état gardé avant cet âge, avec les gestes déjà faits à ce moment */
  const restaurer = (p: number) => {
    const k = Math.max(0, ...[...cles.keys()].filter(x => x <= p))
    if (k) copier(cles.get(k)!, cur)
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, cur.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
    pas = k; gouttes = []; file = []; traits = []; R.h.set(neuf); gestes.filter(g => g.pas < k).forEach(graverRelief); rejouer(g => g.pas === k)
  }
  const cacher = () => { if (cache) return; montre ??= etat(); copier(cur, montre); cache = true }

  const avancerAns = (dt: number) => {
    if (refaire && !cache) { refaire = false; cacher(); oublier(0); restaurer(0) }
    if (cible < pas) { cacher(); restaurer(cible) }
    if ((attente -= dt) > 0 && !cache) return
    if (cible > pas && gouttes.some(g => g.compte)) { gouttes.forEach(g => couler(g, R, traits)); gouttes = []; deposer() }
    const reste = cible - pas, n = cache ? o.parImage : Math.min(o.parImage, Math.ceil(reste * Math.min(dt, .2) * 2.6))
    for (let i = 0; i < n && pas < cible; i++) vieillir()
    if (pas === cible) cache = false
  }

  /** l'eau d'aujourd'hui, en temps réel */
  const couleEau = (dt: number) => {
    pluieDue += dt * reg.pluie * reg.pluie * 60 * dim[0]
    for (; pluieDue > 1; pluieDue--) if (gouttes.length < 160) gouttes.push({ x: Math.random() * dim[0], y: bas > 0 ? bas + .02 + Math.random() * (haut - bas - .02) : Math.random() * haut, vx: 0, vy: 0, m: .25 + Math.random() ** 2 * .9, compte: 0 })
    gouttes = gouttes.filter(g => glisser(g, R, Math.min(dt, .034), traits)); deposer()
    const g = file[0]
    if (g) { const lot = g.segs.splice(0, 32); chimie(0, dt, { ...g, segs: lot }); if (!g.segs.length) file.shift() } else chimie(0, dt)
  }

  const lum = [-.75, .5, .62], vue = [0, 0]
  const dessiner = () => {
    const e = cache && montre ? montre : cur
    pRendu({ uA: e.a, uB: e.b, uR: relief, uTx: tx, uDim: dim, uPlaque: tole, uEcran: ecran, uVue: vue, uLum: lum, uFond: o.fond, uCam: cam, uAn: pas / PAR_AN }); passe(null, canvas.width, canvas.height)
  }

  return {
    ratio: W / H, cam, vise, lum, vue, dessiner,
    tailler(dpr: number) { const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), y = Math.max(1, Math.round(canvas.clientHeight * dpr)); if (canvas.width !== w || canvas.height !== y) { canvas.width = w; canvas.height = y } },
    regler(r: Reglages) { if (r.pluie !== reg.pluie || r.sel !== reg.sel) refaire = pas > 0; reg = r; cible = Math.round(r.annees * PAR_AN) },
    /** point du cadre (pixels) vers la tôle, compté depuis le centre du sujet */
    viser(x: number, y: number) { const s = [(x - W / 2) / min, (H / 2 - y) / min], k = 1 / (1 - vue[0] * s[0] - vue[1] * s[1]); return s.map((v, i) => (v * k - cam[i]) / cam[2] + cam[i] + dim[i] / 2 - centre[i]) },
    commencer(outil: Outil, p: number[]) { oublier(pas); gestes.push({ pas, outil, seg: [...p], graine: (Math.random() * 1e9) | 0 }); if (gestes.length > 400) gestes.shift() }, // shortcut: 400 gestes gardés, à compresser si quelqu'un grave un roman
    /** prolonge le geste en cours jusqu'à p */
    prolonger(p: number[]) {
      const g = gestes.at(-1); if (!g) return
      const i = g.seg.length - 2, d = Math.hypot(p[0] - g.seg[i], p[1] - g.seg[i + 1]); if (d < (g.outil === 'graver' ? .004 : .012)) return
      g.seg.push(...p); const s = versTole(g.seg.slice(i)), f = file.at(-1)
      if (g.outil === 'graver') creuser(R, s, RAYON.graver * 1.6, RAYON.graver * .6)
      if (g.outil === 'mouiller') gouttes.push(...naitre(s, g.graine + i, 1))
      if (f?.outil === g.outil && f.force === 1) f.segs.push(...s); else file.push({ outil: g.outil, force: 1, segs: s })
    },
    /** la main qui passe sans appuyer : un peu d'eau, sans mémoire */
    effleurer(a: number[], b: number[]) { const s = versTole([...a, ...b]); if (file.length < 3) file.push({ outil: 'mouiller', force: .3, segs: s }); if (Math.random() < .5 && gouttes.length < 160) gouttes.push(naitre(s, Math.random() * 1e9, 0)[0]) },
    neuve() { gestes.length = 0; graine = (Math.random() * 1e9) | 0; oublier(0); restaurer(0); refaire = cache = false; attente = .7 },
    tourner(dt: number) { avancerAns(dt); if (!cache) couleEau(dt) },
    /** calcule tout d'un trait, pour l'image fixe */
    finir() { attente = 0; do { avancerAns(1) } while (pas !== cible || refaire); while (file.length || gouttes.some(g => g.compte)) couleEau(.03) },
    image() {
      const [w, y] = [canvas.width, canvas.height], k = Math.max(2400, w) / w; canvas.width = Math.round(w * k); canvas.height = Math.round(y * k); dessiner()
      return new Promise<Blob | null>(f => { canvas.toBlob(f, 'image/png'); canvas.width = w; canvas.height = y; dessiner() })
    },
    detruire() {
      textures.forEach(t => gl.deleteTexture(t)); tampons.forEach(t => gl.deleteFramebuffer(t)); progs.forEach(t => gl.deleteProgram(t)); gl.deleteBuffer(tamponTraits); gl.deleteVertexArray(vaoTraits); gl.deleteVertexArray(vide)
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
export type Moteur = NonNullable<ReturnType<typeof creer>>
