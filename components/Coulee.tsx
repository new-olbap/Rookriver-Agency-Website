'use client'
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { RIVIERE, TOUR } from '@/content/marque'
import { useIci } from '@/lib/contexte'
import { plein } from '@/lib/gl'
import { animer, borner } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Icone, type NomIcone } from './Icone'
import { figer } from './Vie'
import s from './Coulee.module.css'

/** uM : épaisseur du métal ; uT : chaleur ; uV : vert-de-gris déjà formé ; uN : niveau de l'eau, de 0 (bas) à 1. */
const FRAG = `uniform sampler2D uM,uT,uV;uniform vec2 uR;uniform float uN,uTemps;
float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
float fb(vec2 p){return br(p)*.5+br(p*2.1+7.)*.3+br(p*4.3+3.)*.2;}
float H(vec2 p){return sqrt(clamp((texture(uM,p).a-.26)/.5,0.,1.));}
vec3 atelier(vec3 r){
  vec3 c=mix(vec3(.10,.05,.05),vec3(.62,.50,.45),smoothstep(-.7,.9,r.y));
  c+=vec3(1.7,1.5,1.32)*smoothstep(.30,.04,abs(r.x-.28+r.y*.2))*smoothstep(-.15,.55,r.y);
  c+=vec3(.42,.62,.60)*smoothstep(.34,.05,abs(r.x+.62))*smoothstep(-.5,.3,r.y);
  return c;}
void main(){
  vec2 px=uv*uR,e=1.5/uR;
  float m=texture(uM,uv).a,h=H(uv),a=smoothstep(.26,.33,m),T=texture(uT,uv).a;
  vec2 g=vec2(H(uv+vec2(e.x,0))-H(uv-vec2(e.x,0)),H(uv+vec2(0,e.y))-H(uv-vec2(0,e.y)));
  float coule=T*T;
  vec2 pli=vec2(fb(px/64.+vec2(0,uTemps*coule*.5))-.5,fb(px/64.+vec2(19.,uTemps*coule*.5))-.5);
  vec3 n=normalize(vec3(-g*5.5+pli*(.62-.3*coule),1.));
  vec3 cu=vec3(.95,.56,.38)*atelier(reflect(vec3(0,0,-1),n))+vec3(.10,.035,.02);
  cu*=.93+.14*br(vec2(px.x/1.6,px.y/30.));
  float croute=fb(px/22.+pli*3.);
  float C=clamp(T+(croute-.5)*.55*smoothstep(0.,.18,T)*smoothstep(.95,.5,T),0.,1.);
  vec3 feu=mix(vec3(.30,.02,.01),vec3(1.,.25,.03),smoothstep(.10,.40,C));
  feu=mix(feu,vec3(1.,.72,.24),smoothstep(.40,.72,C));feu=mix(feu,vec3(1.,.97,.80),smoothstep(.74,1.,C));
  feu*=.72+.42*n.z+.25*n.y;
  float bruit=fb(px/46.+31.),v=texture(uV,uv).a;
  v=smoothstep(.0,.5,v*1.35-(1.-v)*.2)*smoothstep(.22,.62,bruit+(1.-h)*.42);
  cu=mix(cu,vec3(.45,.70,.61)*(.62+.34*n.y+.3*n.x+.12*br(px/9.)),v*.92);
  vec3 c=mix(cu,feu,smoothstep(.03,.26,C));
  float ombre=smoothstep(.12,.55,texture(uM,uv+vec2(-10.,15.)/uR).a)*.5*(1.-a);
  vec3 halo=vec3(1.,.34,.05)*T*T*.8*(1.-a);
  vec4 q=vec4(c*a,a);q.a+=ombre*(1.-q.a);q.rgb+=halo;q.a=max(q.a,max(halo.r,max(q.r,q.g)));
  float y=uv.y-uN+.006*sin(px.x*.012+uTemps*3.)+.004*sin(px.x*.031-uTemps*4.4),eau=uN>0.?smoothstep(.003,-.003,y):0.;
  q=mix(q,vec4(vec3(.12,.36,.32)*.62,.62)+q*.38,eau);q+=vec4(.7,.95,.88,.8)*smoothstep(.006,0.,abs(y))*step(.001,uN)*.7;
  o=min(q,vec4(1.));
}`
const MAILLE = 12

type Goutte = { x: number; y: number; r: number; v: number; vie: number }

export default function Coulee({ fermer }: { fermer: () => void }) {
  const { lang } = useIci(), fr = lang === 'fr', reduit = usePrefs(p => p.reduit)
  const [eteint, setEteint] = useState(false)
  const dlg = useRef<HTMLDialogElement>(null), toile = useRef<HTMLCanvasElement>(null)
  const m = useRef<{ mouler(): void; tremper(): void; vider(): void; garder(): void; verser(x: number, y: number, appui: boolean): void }>(null)

  // useLayoutEffect : le dialogue se ferme avant de quitter le DOM, sinon le focus ne revient pas
  useLayoutEffect(() => {
    const d = dlg.current!, c = toile.current!, g = plein(c, FRAG, { alpha: true })
    d.showModal(); figer(true)
    if (!g) { setEteint(true); d.querySelector<HTMLElement>('.' + s.quitter)!.focus(); return () => { d.close(); figer(false) } }
    const matiere = document.createElement('canvas'), mc = matiere.getContext('2d')!, pate = document.createElement('canvas')
    pate.width = pate.height = 64
    { const p = pate.getContext('2d')!, r = p.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#000c'); r.addColorStop(.55, '#0007'); r.addColorStop(1, '#0000'); p.fillStyle = r; p.fillRect(0, 0, 64, 64) }
    // la chaleur et le vert-de-gris vivent sur une grille grossière, en nombres exacts : en 8 bits, le métal ne finirait jamais de refroidir
    let L = 1, A = 1, k = 1, nx = 1, ny = 1, chaud = new Float32Array(1), vert = new Float32Array(1), it = new ImageData(1, 1), iv = new ImageData(1, 1)
    let tM: WebGLTexture | undefined, tT: WebGLTexture | undefined, tV: WebGLTexture | undefined
    let gouttes: Goutte[] = [], file: [number, number, number][] = [], debit = 1, main: { x: number; y: number; r: number } | null = null, bain = -1, repos = 0, sale = true, temps = 0
    const tailler = () => {
      const copie = L > 1 ? Object.assign(document.createElement('canvas'), { width: matiere.width, height: matiere.height }) : null
      copie?.getContext('2d')!.drawImage(matiere, 0, 0)
      L = innerWidth; A = innerHeight; k = Math.min(1, 1100 / L); matiere.width = Math.round(L * k); matiere.height = Math.round(A * k)
      if (copie) mc.drawImage(copie, 0, 0, matiere.width, matiere.height)
      nx = Math.ceil(L / MAILLE); ny = Math.ceil(A / MAILLE); chaud = new Float32Array(nx * ny); vert = new Float32Array(nx * ny); it = new ImageData(nx, ny); iv = new ImageData(nx, ny)
      g.tailler(Math.min(devicePixelRatio, 1.5)); sale = true; repos = 0
    }
    const poser = (x: number, y: number, r: number, force = 1) => {
      mc.globalAlpha = force; mc.drawImage(pate, (x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k); sale = true; repos = 0
      if (reduit) return
      const R = r * 1.5 + MAILLE, i0 = Math.max(0, Math.floor((x - R) / MAILLE)), i1 = Math.min(nx - 1, Math.ceil((x + R) / MAILLE)), j0 = Math.max(0, Math.floor((y - R) / MAILLE)), j1 = Math.min(ny - 1, Math.ceil((y + R) / MAILLE))
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = 1 - Math.hypot((i + .5) * MAILLE - x, (j + .5) * MAILLE - y) / R; if (q > 0) { const n = j * nx + i; chaud[n] = Math.max(chaud[n], Math.min(1, q * 2)); vert[n] *= 1 - Math.min(1, q * 2) } }
    }
    const trait = (x: number, y: number) => {
      if (!main) return
      const dx = x - main.x, dy = y - main.y, l = Math.hypot(dx, dy), but = borner(30 - l * .32, 11, 30), n = Math.max(1, Math.ceil(l / 5))
      for (let i = 1; i <= n; i++) { main.r += (but - main.r) * .12; poser(main.x + dx * i / n, main.y + dy * i / n, main.r, .8); if (!reduit && Math.random() < .035) gouttes.push({ x: main.x + dx * i / n, y: main.y + dy * i / n + main.r * .4, r: 5 + Math.random() * 7, v: 40 + Math.random() * 90, vie: 1 }) }
      main.x = x; main.y = y
    }
    /** points tirés dans un tracé, rangés dans l'ordre où le métal remplit le moule */
    const dans = (chemin: string, ordre: (x: number, y: number) => number) => {
      const p = new Path2D(chemin), e = Math.min(A * .62 / 88, L * .8 / 96), pts: [number, number, number, number][] = []
      for (let i = 0; i < 5200; i++) { const a = 5 + Math.random() * 95, b = 7 + Math.random() * 87; if (mc.isPointInPath(p, a, b)) pts.push([L / 2 + (a - 52) * e, A * .46 + (b - 50) * e, (2.2 + Math.random() * 1.2) * e, ordre(a, b) + Math.random() * 5]) }
      return pts.sort((a, b) => a[3] - b[3]).map(([x, y, r]) => [x, y, r] as [number, number, number])
    }
    m.current = {
      mouler() { file = [...dans(TOUR, (_, y) => -y), ...dans(RIVIERE, (x, y) => y * 2 + (y < 40 ? x : -x) * .3)]; debit = file.length / 2.6; jouer('cuivre'); if (reduit) { file.forEach(p => poser(...p, .5)); file = [] } repos = 0 },
      tremper() { gouttes = []; file = []; jouer('vague'); repos = 0; if (reduit) vert.fill(1); else bain = 0 },
      vider() { mc.clearRect(0, 0, matiere.width, matiere.height); chaud.fill(0); vert.fill(0); gouttes = []; file = []; bain = -1; sale = true; repos = 0; jouer('goutte') },
      garder() {
        dessiner(0) // la toile WebGL ne garde pas son image : on la recopie dans la foulée
        const x = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }), p = x.getContext('2d')!, u = c.width / L
        p.fillStyle = '#0b2320'; p.fillRect(0, 0, x.width, x.height); p.drawImage(c, 0, 0)
        p.fillStyle = '#f4f8f6'; p.font = `400 ${22 * u}px ${getComputedStyle(d).getPropertyValue('--affiche')}`; p.textAlign = 'right'; p.fillText('Rook & River', x.width - 28 * u, x.height - 28 * u)
        x.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'rook-river-cuivre.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) })
      },
      verser(x, y, appui) { if (appui) { main = { x, y, r: 14 }; poser(x, y, 16, .8); jouer('cuivre', x / L * 2 - 1) } else main = null },
    }
    const dessiner = (dt: number) => {
      temps += dt
      for (let n = dt ? Math.ceil(debit * dt) : 0; n > 0 && file.length; n--) poser(...file.shift()!, .5)
      if (main) { main.r = Math.min(54, main.r + 26 * dt); poser(main.x, main.y, main.r, Math.min(.8, dt * 14)) } // on insiste : la flaque s'étale
      gouttes = gouttes.filter(q => { q.y += q.v * q.vie * dt; q.vie -= dt * .38; poser(q.x + Math.sin(q.y * .03) * 1.5, q.y, q.r * (.72 + .28 * q.vie), Math.min(.8, dt * 34)); return q.vie > .08 && q.y < A + 40 })
      let niveau = 0
      if (bain >= 0) { bain += dt / 3.4; niveau = Math.sin(Math.min(1, bain) * Math.PI) ** .7 * 1.12; if (bain >= 1) { bain = -1; niveau = 0 } }
      const sousEau = A * (1 - niveau)
      for (let j = 0, n = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) {
        const noye = niveau > 0 && (j + .5) * MAILLE > sousEau
        if (noye) { chaud[n] = 0; vert[n] = Math.min(1, vert[n] + dt * 1.1) } else chaud[n] = Math.max(0, chaud[n] - dt * (.055 + .24 * chaud[n]))
        it.data[n * 4 + 3] = chaud[n] * 255; iv.data[n * 4 + 3] = vert[n] * 255
      }
      if (sale) { tM = g.texture(matiere, tM); sale = false }
      tT = g.texture(it, tT); tV = g.texture(iv, tV)
      g.dessiner({ uM: tM!, uT: tT, uV: tV, uR: [L, A], uN: niveau, uTemps: temps })
    }
    tailler(); m.current.mouler()
    // au repos depuis six secondes, tout est froid : on ne redessine plus
    const stop = animer((_, dt) => { if (main || gouttes.length || file.length || bain >= 0) repos = 0; repos += dt; if (repos < 6) dessiner(Math.min(dt, .05)) })
    const glisser = (e: globalThis.PointerEvent) => { if (!main) return; const tous = e.getCoalescedEvents?.() ?? []; (tous.length ? tous : [e]).forEach(p => trait(p.clientX, p.clientY)) }
    c.addEventListener('pointermove', glisser); addEventListener('resize', tailler)
    const perdu = () => fermer(); c.addEventListener('webglcontextlost', perdu)
    return () => { stop(); c.removeEventListener('pointermove', glisser); c.removeEventListener('webglcontextlost', perdu); removeEventListener('resize', tailler); d.close(); figer(false); g.detruire() }
  }, [reduit]) // eslint-disable-line react-hooks/exhaustive-deps

  const appuyer = (e: PointerEvent) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); m.current?.verser(e.clientX, e.clientY, true) }
  const lever = () => m.current?.verser(0, 0, false)
  const outils: [NomIcone, string, () => void][] = [
    ['rejouer', fr ? 'Couler la tour' : 'Cast the tower', () => m.current?.mouler()],
    ['bas', fr ? 'Passer à l’eau' : 'Quench it', () => m.current?.tremper()],
    ['image', fr ? 'Garder l’image' : 'Keep the image', () => m.current?.garder()],
    ['moins', fr ? 'Effacer' : 'Clear', () => m.current?.vider()],
  ]
  return (
    <dialog ref={dlg} className={s.fonderie} aria-labelledby="fonderie" onCancel={e => { e.preventDefault(); fermer() }} data-lenis-prevent>
      <canvas ref={toile} onPointerDown={appuyer} onPointerUp={lever} onPointerCancel={lever} aria-hidden="true" />
      <div className={s.dit}>
        <h2 id="fonderie">{fr ? 'Vous avez trouvé la fonderie.' : 'You found the foundry.'}</h2>
        <p>{eteint ? (fr ? 'Votre appareil ne dessine pas en 3D ici : le four reste éteint.' : 'Your device doesn’t draw in 3D here, so the furnace stays cold.') : fr ? 'Appuyez et versez : le métal refroidit tout seul.' : 'Press and pour. The metal cools by itself.'}</p>
      </div>
      <div className={s.barre}>
        {!eteint && outils.map(([icone, nom, f]) => <button key={icone} onClick={f}><Icone nom={icone} />{nom}</button>)}
        <button className={s.quitter} onClick={fermer}><Icone nom="fermer" />{fr ? 'Quitter' : 'Leave'}</button>
      </div>
    </dialog>
  )
}
