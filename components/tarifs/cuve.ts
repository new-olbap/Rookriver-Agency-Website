import type { Lang } from '@/lib/i18n'
import { borner, suivre } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { euros, type F } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { lumiere, mur, sculpter, toile } from './matiere'
import { AIR, COLS, echelle, REPOS, retomber, type Id, type Pose } from './pile'

/** Un bloc à l'écran : il rejoint sa place par la gravité, l'eau le freine. `y` en euros comme la pile, les vitesses en pixels. */
type Corps = { cle: string; but: Pose; x: number; y: number; vy: number; a: number; va: number; etat: 'tombe' | 'pose' | 'tenu' | 'sort'; attente: number; mouille: boolean; img: HTMLCanvasElement | null; il: number; ih: number }
type Grain = { x: number; y: number; vx: number; vy: number; r: number; bulle: boolean; vie: number }
type Tenu = { cle: string; id: Id; x: number; y: number; dx: number; dy: number }
const G = 2300

/** Le bassin en coupe. Le niveau n'est pas une jauge : c'est la somme des volumes réellement sous l'eau, à chaque image. */
export class Cuve {
  private corps: Corps[] = []
  private grains: Grain[] = []
  private onde = new Onde(110, .24, .984, .005)
  private x: CanvasRenderingContext2D
  private calque = toile(1, 1)
  private decor = toile(1, 1)
  private g = { L: 0, H: 0, dpr: 1, x0: 0, x1: 0, haut: 0, fond: 0, droite: 0 }
  private ech = 12000
  private niveau = 0
  private vn = 0
  private debit = 0
  private marques: F = [0, 0]
  private devis = { cuivre: [0, 0] as F, eau: [0, 0] as F }
  private corrige = 1
  private tenu: Tenu | null = null
  private pile: Pose[] = []
  private police = ['sans-serif', 'serif']
  constructor(private c: HTMLCanvasElement, private cavite: HTMLElement, private lang: Lang) { this.x = c.getContext('2d')! }

  mesurer(dprMax: number) {
    const r = this.c.getBoundingClientRect(), k = this.cavite.getBoundingClientRect(), dpr = Math.min(dprMax, devicePixelRatio), g = this.g
    if (!r.width) return
    Object.assign(g, { L: r.width, H: r.height, dpr, x0: k.left - r.left, x1: k.right - r.left, haut: k.top - r.top, fond: k.bottom - r.top, droite: parseFloat(getComputedStyle(this.cavite).getPropertyValue('--mur')) || 26 })
    for (const t of [this.c, this.calque, this.decor]) { t.width = r.width * dpr; t.height = r.height * dpr }
    const s = getComputedStyle(this.c); this.police = [s.getPropertyValue('--affiche'), s.getPropertyValue('--texte')]
    for (const b of this.corps) b.img = null
    this.batir()
  }
  /** Les murs ne bougent pas : on les peint une fois. */
  private batir() {
    const { L, H, dpr, x0, x1, haut, fond, droite } = this.g, d = this.decor.getContext('2d')!
    d.setTransform(dpr, 0, 0, dpr, 0, 0); d.clearRect(0, 0, L, H)
    const f = d.createLinearGradient(0, haut, 0, fond); f.addColorStop(0, 'rgb(8 40 33 / 0)'); f.addColorStop(1, 'rgb(8 40 33 / .34)'); d.fillStyle = f; d.fillRect(x0, haut, x1 - x0, fond - haut)
    const assise = Math.max(26, (fond - haut) / 11)
    d.globalAlpha = .34; mur(d, x0, haut, x1 - x0, fond - haut, assise * 1.5); d.globalAlpha = 1
    // le titre passe derrière : le mur du fond s'efface autour de lui
    const gomme = d.createLinearGradient(0, haut, 0, haut + (fond - haut) * .5); gomme.addColorStop(0, '#000'); gomme.addColorStop(.42, 'rgb(0 0 0 / .85)'); gomme.addColorStop(1, 'rgb(0 0 0 / 0)')
    d.globalCompositeOperation = 'destination-out'; d.fillStyle = gomme; d.fillRect(x0, haut, x1 - x0, (fond - haut) * .5); d.globalCompositeOperation = 'source-over'
    mur(d, 0, haut, x0, fond - haut, assise, -assise * .6); mur(d, x1, haut, droite, fond - haut, assise, -assise * .5); mur(d, 0, fond, L, H - fond, assise, assise * .3)
    const ombre = (a: number, b: number, w: number) => { const o = d.createLinearGradient(a, 0, a + w, 0); o.addColorStop(0, 'rgb(8 23 20 / .34)'); o.addColorStop(1, 'rgb(8 23 20 / 0)'); d.fillStyle = o; d.fillRect(Math.min(a, a + w), haut, Math.abs(w), b - haut) }
    ombre(x0, fond, 22); ombre(x1, fond, -22); ombre(x0, fond, -10); ombre(x1, fond, 7)
    d.fillStyle = 'rgb(8 23 20 / .5)'; d.fillRect(x0 - 1.5, haut, 1.5, fond - haut); d.fillRect(x1, haut, 1.5, fond - haut); d.fillRect(x0 - 1.5, fond, x1 - x0 + 3, 2)
    d.fillStyle = '#f4f8f6'; d.fillRect(0, haut - 5, x0 + 4, 5); d.fillRect(x1 - 4, haut - 5, droite + 8, 5); d.fillStyle = 'rgb(8 23 20 / .28)'; d.fillRect(0, haut, x0 + 4, 3); d.fillRect(x1 - 4, haut, droite + 8, 3)
  }

  private get k() { return (this.g.fond - this.g.haut) / (this.ech * (1 + REPOS + AIR)) }
  private get zero() { return this.g.fond - (this.g.fond - this.g.haut) * REPOS / (1 + REPOS + AIR) }
  private get surface() { return this.zero - this.niveau * this.k }
  private largeur(p: Pose) { return p.l * (this.g.x1 - this.g.x0) / COLS }
  private xDe(p: Pose) { return this.g.x0 + p.col * (this.g.x1 - this.g.x0) / COLS }

  ranger(pile: Pose[], devis: { cuivre: F; eau: F }, vague: number) {
    this.pile = pile; this.devis = devis
    const somme = pile.reduce((s, p) => s + p.prix[1], 0); this.corrige = somme ? devis.cuivre[1] / somme : 1
    const cles = new Map(pile.map(p => [`${p.id}@${vague}`, p])); let rang = 0
    for (const b of this.corps) { const p = cles.get(b.cle); if (p) { this.viser(b, p); cles.delete(b.cle) } else if (b.etat !== 'sort') { b.etat = 'sort'; b.vy = 0 } }
    const sortants = this.corps.some(b => b.etat === 'sort')
    for (const [cle, p] of [...cles].sort((a, b) => a[1].y - b[1].y)) this.corps.push(this.naitre(cle, p, (sortants && cles.size > 1 ? .45 : 0) + .13 * rang++))
  }
  private naitre(cle: string, p: Pose, attente: number): Corps { return { cle, but: p, x: this.xDe(p), y: -1, vy: 0, a: (Math.random() - .5) * .14, va: 0, etat: 'tombe', attente, mouille: false, img: null, il: 0, ih: 0 } }
  private viser(b: Corps, p: Pose) { b.but = p; if (b.etat !== 'tenu') { if (b.y > p.y + 1) b.etat = 'tombe'; else b.etat = 'pose' } }

  /** Geste : tant que le doigt est dans le bassin, le bloc le suit et déplace déjà l'eau. */
  tenir(id: Id, p: Pose, vague: number, dx: number, dy: number) {
    const cle = `${id}@${vague}`; let b = this.corps.find(c => c.cle === cle && c.etat !== 'sort')
    if (!b) { b = this.naitre(cle, p, 0); this.corps.push(b) }
    b.etat = 'tenu'; b.vy = 0; this.tenu = { cle, id, x: -1e4, y: 0, dx, dy }
    const reste = retomber(this.pile.filter(q => q.id !== id)); for (const c of this.corps) { const q = reste.find(r => c.cle === `${r.id}@${vague}`); if (q) this.viser(c, q) }
    return this.image1(b)
  }
  taille(p: Pose) { return [this.largeur(p), p.h * this.k] }
  deplacer(cx: number, cy: number) {
    const r = this.c.getBoundingClientRect(), t = this.tenu; if (!t) return false
    t.x = cx - r.left; t.y = cy - r.top
    return this.dedans
  }
  get dedans() { const t = this.tenu, g = this.g; return !!t && t.x > g.x0 - 6 && t.x < g.x1 + 6 && t.y > -30 && t.y < g.fond + 10 }
  /** Colonne où le bloc est lâché, ou null s'il l'est hors du bassin. */
  lacher() {
    const t = this.tenu, dedans = this.dedans, b = t && this.corps.find(c => c.cle === t.cle && c.etat === 'tenu'); this.tenu = null
    if (!b) return null
    b.etat = dedans ? 'tombe' : 'sort'; if (!dedans) this.corps = this.corps.filter(c => c !== b)
    return dedans ? Math.round((b.x - this.g.x0) / (this.g.x1 - this.g.x0) * COLS) : null
  }

  private image1(b: Corps) {
    const [l, h] = this.taille(b.but)
    if (!b.img || (Math.abs(b.il - l) + Math.abs(b.ih - h) > 1.5 && Math.abs(this.ech - echelle(this.devis.cuivre[1])) < 60)) { b.img = sculpter(b.but, l - 3, h - 2, this.g.dpr, this.lang, this.police[0], this.police[1]); b.il = l; b.ih = h }
    return b.img
  }

  /** Avance d'un pas. `fixe` : pas de mouvement, chaque chose est déjà à sa place. */
  image(t: number, dt: number, fixe = false) {
    const { g, x } = this; if (!g.L) return
    this.ech = fixe ? echelle(this.devis.cuivre[1]) : suivre(this.ech, echelle(this.devis.cuivre[1]), 3.2, dt)
    const k = this.k, W = g.x1 - g.x0
    let volume = 0
    for (const b of this.corps) {
      if (b.y < 0) { b.y = (g.fond + 40) / k; b.x = this.xDe(b.but) } // il attend au-dessus de l'écran
      const h = b.but.h * k, l = this.largeur(b.but), cible = this.xDe(b.but), avant = g.fond - b.y * k
      if (b.etat === 'tenu') {
        const m = this.tenu!, ax = borner(m.x - m.dx, g.x0, g.x1 - l), ay = Math.min(g.fond, m.y - m.dy + h)
        if (this.dedans) { const px = b.x, vite = fixe ? 1 : 1 - Math.exp(-22 * dt); b.x += (ax - b.x) * vite; b.y += ((g.fond - ay) / k - b.y) * vite; b.a = suivre(b.a, borner((b.x - px) * -.012, -.12, .12), 9, dt) } else { b.x = ax; b.y = (g.fond + h + 60) / k }
      } else if (fixe) { b.x = cible; b.y = b.but.y; b.a = 0; b.vy = 0; if (b.etat !== 'sort') b.etat = 'pose' }
      else if (b.etat === 'sort') { b.vy -= (b.mouille ? 3000 : 5200) * dt; b.y -= b.vy * dt / k; b.a *= .9 }
      else if (b.attente > 0) b.attente -= dt
      else if (b.etat === 'pose') { b.x = suivre(b.x, cible, 12, dt); b.y = suivre(b.y, b.but.y, 9, dt); b.a = suivre(b.a, 0, 22, dt) }
      else {
        const eau = borner((avant - this.surface) / h)
        b.vy += (G * (1 - eau * .62) - b.vy * eau * 2.7) * dt; b.x = suivre(b.x, cible, 7, dt); b.va += (-b.a * 60 - b.va * 7 + (eau > 0 && eau < 1 ? (Math.random() - .5) * 16 : 0)) * dt; b.a += b.va * dt
        b.y -= b.vy * dt / k
        if (b.y <= b.but.y) { // la pierre s'arrête net
          b.y = b.but.y; b.etat = 'pose'; const n = b.x + l / 2; jouer(b.but.id[0] === 'p' ? 'cuivre' : 'pierre', n / g.L * 2 - 1); this.onde.toucher((n - g.x0) / W, borner(b.vy / 1800, 0, .4), l / W * .8)
          for (let i = 0; i < 9; i++) this.grains.push({ x: b.x + Math.random() * l, y: g.fond - b.y * k - Math.random() * 6, vx: (Math.random() - .5) * 26, vy: -20 - Math.random() * 50, r: .8 + Math.random() * 2.2, bulle: true, vie: 3 })
          b.vy = 0
        }
      }
      const pied = g.fond - b.y * k, mouille = pied > this.surface
      if (mouille !== b.mouille && !fixe && (b.etat !== 'tenu' || this.dedans)) {
        b.mouille = mouille; const v = borner(Math.abs(b.etat === 'tenu' ? 500 : b.vy) / 700, .4, 1.6), n = (b.x + l / 2 - g.x0) / W; jouer(b.but.prix[1] > 900 ? 'vague' : 'goutte', n * 2 - 1)
        this.onde.toucher(n, (mouille ? -1 : 1) * 4.6 * v, l / W * .42); this.onde.toucher((b.x - g.x0) / W, 2.6 * v, .03); this.onde.toucher((b.x + l - g.x0) / W, 2.6 * v, .03)
        for (let i = 0, m = Math.min(46, 10 + b.but.prix[1] / 70); i < m; i++) { const c = i % 2; this.grains.push({ x: b.x + (c ? l - 4 : 4) + (Math.random() - .5) * 14, y: this.surface - 3, vx: (c ? 1 : -1) * (30 + Math.random() * 190) * (Math.random() > .2 ? 1 : -1), vy: -(120 + Math.random() * 480) * v, r: 1 + Math.random() * 3.2, bulle: false, vie: 3 }) }
      }
      if (b.etat === 'tombe' && b.mouille && Math.random() < dt * 34) this.grains.push({ x: b.x + Math.random() * l, y: pied - h, vx: 0, vy: -30, r: .8 + Math.random() * 2.6, bulle: true, vie: 3 })
      if (b.etat !== 'tenu' || this.dedans) volume += b.but.prix[1] * (b.etat === 'pose' ? 1 : borner((pied - this.surface) / h)) // posé, il compte en entier : au repos, le niveau est le prix
    }
    this.corps = this.corps.filter(b => b.etat !== 'sort' || (!fixe && g.fond - b.y * k > -20))
    volume *= this.corrige
    if (fixe) { this.niveau = volume = this.devis.cuivre[1]; this.debit = this.devis.eau[1]; this.marques = this.devis.cuivre; this.grains = [] } else {
      this.vn += ((volume - this.niveau) * 70 - this.vn * 12) * dt; this.niveau += this.vn * dt
      this.debit = suivre(this.debit, this.devis.eau[1], 3, dt); this.marques = [suivre(this.marques[0], this.devis.cuivre[0], 7, dt), suivre(this.marques[1], this.devis.cuivre[1], 7, dt)]
      this.onde.pas(); this.onde.pas()
      const o = this.onde.h, moyenne = o.reduce((a, b) => a + b, 0) / o.length; for (let i = 0; i < o.length; i++) o[i] -= moyenne // une vague ne crée pas d'eau
      const crete = o.reduce((a, b) => Math.max(a, Math.abs(b)), 0), max = g.H * (this.tenu ? .07 : .035)
      if (crete > max) for (let i = 0; i < o.length; i++) { o[i] *= max / crete; this.onde.v[i] *= max / crete } // le niveau doit rester lisible
      for (const p of this.grains) {
        p.vie -= dt; const s = this.surface
        if (p.bulle) { p.vy = suivre(p.vy, -70 - p.r * 22, 3, dt); p.x += Math.sin(p.vie * 9 + p.r * 5) * 16 * dt; if (p.y < s + 3) p.vie = 0 } else { p.vy += G * .62 * dt; if (p.y > s + 4 && p.vy > 0) { p.vie = 0; if (p.r > 2.4) this.onde.toucher((p.x - g.x0) / W, -.9, .02) } }
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < g.x0 + 2 || p.x > g.x1 - 2) { p.vx *= -.5; p.x = borner(p.x, g.x0 + 2, g.x1 - 2) }
      }
      this.grains = this.grains.filter(p => p.vie > 0)
    }
    this.peindre(x, fixe ? 0 : t)
  }

  /** Remuer l'eau du doigt ou de la souris. */
  remuer(cx: number, vy: number) { const { x0, x1 } = this.g, r = this.c.getBoundingClientRect(); this.onde.toucher((cx - r.left - x0) / (x1 - x0), this.tenu ? 0 : borner(-vy * .08, -1.8, 1.8), .03) }
  hauteurEau() { return this.c.getBoundingClientRect().top + this.surface }

  private bord(x: CanvasRenderingContext2D, dy: number, amp: number, t: number, ferme: boolean) {
    const { x0, x1, fond } = this.g, { h, n } = this.onde, s = this.surface + dy
    x.beginPath()
    for (let i = 0; i < n; i++) { const u = i / (n - 1), y = Math.max(s - h[i] * amp - Math.sin(u * 8 + t * .9 + dy) * 1.1 - Math.sin(u * 19 - t * 1.3) * .7, this.g.haut - 26); if (i) x.lineTo(x0 + u * (x1 - x0), y); else x.moveTo(x0, y) }
    if (ferme) { x.lineTo(x1, fond); x.lineTo(x0, fond); x.closePath() }
  }

  private peindre(x: CanvasRenderingContext2D, t: number) {
    const { L, H, dpr, x0, x1, haut, fond, droite } = this.g, k = this.k, s = this.surface, W = x1 - x0
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, L, H); x.drawImage(this.decor, 0, 0, L, H)
    // l'eau derrière les blocs
    const f = x.createLinearGradient(0, s, 0, fond); f.addColorStop(0, 'rgb(143 195 177 / .72)'); f.addColorStop(.35, 'rgb(84 150 131 / .72)'); f.addColorStop(1, 'rgb(20 74 63 / .86)')
    this.bord(x, -7, 1.2, t, true); x.fillStyle = f; x.fill()
    x.save(); this.bord(x, -7, 1.2, t, true); x.clip()
    for (let i = 0; i < 4; i++) { const a = x0 + W * (.12 + i * .25 + Math.sin(t * .13 + i * 2) * .05), o = x.createLinearGradient(0, s, 0, fond); o.addColorStop(0, 'rgb(226 246 236 / .3)'); o.addColorStop(1, 'rgb(226 246 236 / 0)'); x.fillStyle = o; x.beginPath(); x.moveTo(a, s - 20); x.lineTo(a + W * .09, s - 20); x.lineTo(a + W * .03, fond); x.lineTo(a - W * .16, fond); x.fill() }
    x.restore()
    // les blocs, sur un calque : ce qui est sous l'eau est redessiné par bandes qui ondulent
    const c = this.calque.getContext('2d')!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, L, H)
    for (const b of this.corps) {
      if (b.etat === 'tenu' && !this.dedans) continue
      const [l, h] = this.taille(b.but), y = fond - b.y * k - h; if (y + h < -4) continue
      c.save(); c.translate(b.x + l / 2, y + h / 2); c.rotate(b.a)
      c.fillStyle = 'rgb(6 34 28 / .3)'; c.fillRect(-l / 2 + 6, -h / 2 + 8, l - 5, h - 8)
      c.drawImage(this.image1(b), -l / 2 + 1.5, -h / 2 + 1, l - 3, h - 2); c.restore()
    }
    x.save(); x.beginPath(); x.rect(x0, 0, W, fond); x.clip()
    const cx0 = x0 * dpr, cw = W * dpr, sec = borner(s, 0, fond); if (sec > 0) x.drawImage(this.calque, cx0, 0, cw, sec * dpr, x0, 0, W, sec)
    for (let y = sec; y < fond; y += 4) { const h = Math.min(4, fond - y), d = t ? Math.sin(y * .06 + t * 1.7) * 1.1 + Math.sin(y * .021 - t) * .9 : 0; x.drawImage(this.calque, cx0, y * dpr, cw, h * dpr, x0 + d, y, W, h + .5) }
    // l'eau devant : assez claire pour lire les noms gravés
    const d = x.createLinearGradient(0, s, 0, fond); d.addColorStop(0, 'rgb(120 186 165 / .06)'); d.addColorStop(1, 'rgb(12 62 51 / .27)'); this.bord(x, 3, 1.6, t, true); x.fillStyle = d; x.fill()
    x.save(); this.bord(x, 3, 1.6, t, true); x.clip(); x.globalCompositeOperation = 'soft-light'
    for (const [e, vx, vy, o] of [[1, 9, 5, .62], [1.6, -7, 4, .5]]) { x.save(); x.globalAlpha = o; const m = 320 * e; x.translate((t * vx) % m - m, s + (t * vy) % m - m); x.scale(e, e); x.fillStyle = x.createPattern(lumiere(), 'repeat')!; x.fillRect(0, 0, (W + x0 + m * 2) / e, (fond - s + m * 2) / e); x.restore() }
    x.restore()
    // la surface, vue un peu d'en haut : bord du fond, bord de la vitre
    this.bord(x, -7, 1.2, t, false); for (let i = 109; i >= 0; i--) { const u = i / 109; x.lineTo(x0 + u * W, Math.max(s + 3 - this.onde.h[i] * 1.6 - Math.sin(u * 8 + t * .9 + 3) * 1.1 - Math.sin(u * 19 - t * 1.3) * .7, haut - 26)) }
    x.closePath(); x.fillStyle = 'rgb(196 230 217 / .62)'; x.fill()
    this.bord(x, 3, 1.6, t, false); x.lineWidth = 2; x.strokeStyle = 'rgb(244 252 248 / .95)'; x.stroke(); this.bord(x, 5, 1.6, t, false); x.lineWidth = 1.4; x.strokeStyle = 'rgb(20 80 66 / .4)'; x.stroke()
    for (const p of this.grains) { x.beginPath(); x.ellipse(p.x, p.y, p.r, p.bulle ? p.r : p.r * (1 + Math.min(1.2, Math.abs(p.vy) / 500)), 0, 0, 7); if (p.bulle) { x.lineWidth = 1; x.strokeStyle = 'rgb(232 250 243 / .8)'; x.stroke() } else { x.fillStyle = 'rgb(96 164 143 / .85)'; x.fill(); x.beginPath(); x.arc(p.x - p.r * .3, p.y - p.r * .5, p.r * .4, 0, 7); x.fillStyle = '#f4fbf8'; x.fill() } }
    x.restore()
    this.graduer(x); this.filet(x, t, x1 + droite, fond, H, L)
  }

  /** Échelle gravée dans le mur, et les deux repères de la fourchette. */
  private graduer(x: CanvasRenderingContext2D) {
    const { x0, x1, haut } = this.g, k = this.k, z = this.zero, [affiche, texte] = this.police, but = echelle(this.devis.cuivre[1]), pas = but / 6, petit = x0 < 100, l = this.lang
    x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = `500 ${petit ? 15 : 16}px ${texte}`
    const oui = this.devis.cuivre[1] > 0, yh = z - this.marques[1] * k, yb = Math.max(yh + 27, z - this.marques[0] * k)
    for (let v = 0; v <= but; v += pas / 4) {
      const y = z - v * k; if (y < haut + 6) break
      const grand = v % pas === 0; x.fillStyle = 'rgb(8 23 20 / .72)'; x.fillRect(x0 - (grand ? 16 : 8), y - .7, grand ? 16 : 8, 1.4); x.fillStyle = 'rgb(255 255 255 / .7)'; x.fillRect(x0 - (grand ? 16 : 8), y + .8, grand ? 16 : 8, 1)
      if (grand && !(oui && (Math.abs(y - yh) < 22 || Math.abs(y - yb) < 22))) { x.fillStyle = 'rgb(255 255 255 / .65)'; x.fillText(euros(v, l), x0 - 22, y + 1.2); x.fillStyle = '#0f2a23'; x.fillText(euros(v, l), x0 - 22, y) }
    }
    if (!oui) return
    for (const [y, yt, v, nom] of [[z - this.marques[0] * k, yb, 0, l === 'fr' ? 'bas' : 'low'], [yh, yh, 1, l === 'fr' ? 'haut' : 'high']] as [number, number, number, string][]) {
      x.strokeStyle = 'rgb(66 24 10 / .85)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(x0 - 8, yt); x.lineTo(x0, y); x.lineTo(v ? x1 : x0 + (petit ? 5 : 26), y); x.setLineDash(v ? [2, 7] : []); x.stroke(); x.setLineDash([])
      const g = x.createLinearGradient(0, yt - 13, 0, yt + 13); g.addColorStop(0, '#f6c3a4'); g.addColorStop(.5, '#dd8f67'); g.addColorStop(1, '#b0653f')
      x.beginPath(); x.moveTo(petit ? 3 : 8, yt - 13); x.lineTo(x0 - 14, yt - 13); x.lineTo(x0 - 1, yt); x.lineTo(x0 - 14, yt + 13); x.lineTo(petit ? 3 : 8, yt + 13); x.closePath(); x.fillStyle = 'rgb(8 23 20 / .3)'; x.save(); x.translate(1, 2.5); x.fill(); x.restore(); x.fillStyle = g; x.fill()
      x.fillStyle = '#240c04'; x.font = petit ? `650 15px ${texte}` : `400 15px ${affiche}`; x.fillText(euros(Math.round(this.devis.cuivre[v]), l), x0 - 17, yt + .5, x0 - 24)
      if (x0 > 150) { x.font = `500 15px ${texte}`; x.textAlign = 'left'; x.fillText(nom, 14, yt + .5); x.textAlign = 'right' }
    }
  }

  /** Le filet d'eau du mois : il sort de terre, fait une seule courbe et repart. Il ne touche jamais le bassin. */
  private filet(x: CanvasRenderingContext2D, t: number, x0: number, fond: number, H: number, L: number) {
    const place = L - x0, r = Math.min(30, place * .24), a = x0 + place * .24, b = a + r * 2, y = fond - (fond - this.g.haut) * .44, e = Math.min(7.5, r * .3)
    x.fillStyle = 'rgb(8 23 20 / .8)'; x.fillRect(b - r * .95, fond + 1, r * 1.9, 7)
    const w = this.debit > .5 ? 2.5 + Math.sqrt(this.debit) * .82 : 0
    if (w) {
      const bas = fond + 6, y0 = y + 5, onde = (v: number) => t ? Math.sin(v * .07 - t * 11) * .7 * Math.min(1, (v - y0) / 60) : 0
      x.beginPath(); for (let v = y0; v <= bas; v += 7) x.lineTo(b - w * (.62 - .16 * (v - y0) / (bas - y0)) + onde(v), v); for (let v = bas; v >= y0; v -= 7) x.lineTo(b + w * (.62 - .16 * (v - y0) / (bas - y0)) + onde(v + 9), v); x.closePath()
      const g = x.createLinearGradient(b - w * .6, 0, b + w * .6, 0); g.addColorStop(0, '#2f7565'); g.addColorStop(.3, '#b9e0d2'); g.addColorStop(.55, '#6fae9a'); g.addColorStop(1, '#225c4e'); x.fillStyle = g; x.fill()
      x.save(); x.clip(); x.strokeStyle = 'rgb(246 253 250 / .85)'; x.lineWidth = Math.max(1, w * .13); for (const [q, m, o] of [[-.2, 26, 0], [.16, 40, 13], [.02, 58, 31]]) { x.setLineDash([m * .55, m]); x.lineDashOffset = -t * 430 - o; x.beginPath(); x.moveTo(b + q * w, y0); x.lineTo(b + q * w * .8, bas); x.stroke() } x.setLineDash([]); x.restore()
      x.fillStyle = 'rgb(238 250 245 / .9)'; for (let i = 0; i < 5; i++) { const p = (t * 2.3 + i * .21) % 1; x.beginPath(); x.arc(b + Math.sin(i * 4.1) * w * (.4 + p * 1.3), fond + 3 - Math.sin(p * Math.PI) * (4 + i * 2), 1.5, 0, 7); x.fill() }
    }
    x.lineCap = 'butt'; for (const [m, c] of [[e * 2 + 2.5, '#40170a'], [e * 2, '#a3583a'], [e * 1.1, '#dd8f67'], [e * .4, '#ffdcc4']] as const) { x.lineWidth = m; x.strokeStyle = c; x.beginPath(); const s = m < e * 1.5 ? -e * .3 : 0; x.moveTo(a + s, fond); x.lineTo(a + s, y); x.arc(a + r, y, r - s, Math.PI, 0); x.lineTo(b - s, y + 9); x.stroke() }
    x.fillStyle = '#8b4526'; for (const v of [y + 4, fond - 12]) x.fillRect(a - e - 3, v, e * 2 + 6, 6); x.fillRect(b - e - 3, y + 7, e * 2 + 6, 6); x.fillStyle = '#f6c3a4'; for (const v of [y + 4, fond - 12]) x.fillRect(a - e - 3, v, e * 2 + 6, 1.4); x.fillRect(b - e - 3, y + 7, e * 2 + 6, 1.4)
  }
}
