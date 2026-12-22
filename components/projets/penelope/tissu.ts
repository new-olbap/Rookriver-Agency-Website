import { plein, type Uniforme } from '@/lib/gl'

/** Teintures : la gaude pour le fond, puis une couleur par fil. */
export const TEINTES = { gaude: '#ddd04a', client: '#b3202f', article: '#24508f', quantite: '#e58a9a', prix: '#33261d', lin: '#eceae0' }
export type Fil = 'client' | 'article' | 'quantite' | 'prix'
export const rvb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

/** Le carton de Jacquard : un pixel = un croisement. Là où sa couleur diffère de `trame`, la trame passe au-dessus et le motif apparaît. */
const TISSU = /* glsl */`
uniform sampler2D uCarton; uniform vec2 uRes, uGrille, uCentre, uLum; uniform vec3 uChaine, uTrame; uniform vec4 uDoigt; uniform float uPas, uZoom, uFront, uT, uPli, uRelief, uCalme;
float h1(float n){return fract(sin(n*91.345)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// a : longueur le long du fil ; v : travers, -1 à 1 ; bosse : 0 où le fil plonge, 1 où il flotte
vec3 laine(vec3 teinte,float a,float v,float bosse,float id,bool vertical,float px){
  float fin=smoothstep(3.,9.,px),macro=smoothstep(16.,60.,px);
  v+=(bruit(vec2(a*9.,id))-.5)*.16*macro;
  float z=sqrt(max(0.,1.-v*v)),brin=fract(a*1.55+v*.42+id*.37),creux=smoothstep(.0,.26,brin)*smoothstep(1.,.74,brin);
  float fibre=bruit(vec2((a*1.55+v*.42)*22.,v*3.-a*1.2+id*7.))*.6+bruit(vec2((a*1.55+v*.42)*61.,v*7.-a*3.+id*3.))*.4;
  vec2 t=vec2(v+(brin-.5)*-.55*fin,-cos(bosse*3.14159)*.42);
  vec3 N=normalize(vec3(vertical?t:t.yx,.35+z)),L=normalize(vec3(uLum,.85));
  float d=max(0.,dot(N,L)*.8+.2),s=pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),14.);
  float ombre=mix(1.,.52+.48*creux,fin*.6)*(.6+.4*sin(3.14159*clamp(bosse,.06,.94)))*(.72+.28*z);
  teinte*=.93+.14*h1(id+3.);
  vec3 c=teinte*(.42+.92*d)*mix(1.,ombre,.82)+(teinte*.6+.25)*s*.07*(.4+.6*creux);
  return c*(1.+macro*(fibre-.5)*.75);
}
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*uRes,q=(p-.5*uRes)/uZoom+uCentre;
  float r=uDoigt.w>0.?exp(-dot(p-uDoigt.xy,p-uDoigt.xy)/(uDoigt.w*uDoigt.w)):0.;
  q-=vec2(0,uDoigt.z)*r;
  float k=6.2832/(uRes.x*.31),pli=sin(q.x*k+uT*.35+sin(q.y*k*.45+uT*.2)*.8)*.6+sin(q.x*k*2.3-uT*.27+q.y*k*.3)*.4,dp=cos(q.x*k+uT*.35+sin(q.y*k*.45+uT*.2)*.8)*.6+cos(q.x*k*2.3-uT*.27+q.y*k*.3)*.5;
  float bas=smoothstep(0.,uRes.y,q.y);
  q.y+=pli*uPli*bas*uPas*1.6; q.x+=dp*uPli*bas*uPas*1.2;
  vec2 g=q/uPas,c=floor(g),f=fract(g);
  float px=uPas*uZoom;
  if(c.x<0.||c.x>=uGrille.x||c.y<0.||c.y>=uGrille.y){o=vec4(0);return;}
  float rang=floor(uFront),part=fract(uFront);
  bool tisse=c.y<rang||(c.y==rang&&(mod(rang,2.)<1.?g.x/uGrille.x<part:1.-g.x/uGrille.x<part));
  if(!tisse){
    // chaîne nue : des fils tendus et leur ombre
    float d=abs(f.x-.5),e=.75/px,plein=smoothstep(.27+e,.27-e,d),o2=(f.x-.8)/.45,loin=smoothstep(uGrille.y,uGrille.y*.93,g.y),ombre=.24*max(0.,1.-o2*o2);
    vec3 n=mix(uChaine,laine(uChaine,g.y,clamp((f.x-.5)/.29,-1.,1.),.5,c.x,true,px*.5),uRelief);
    o=vec4(n*plein,mix(ombre,1.,plein))*loin;
    return;
  }
  vec3 carton=texture(uCarton,vec2((c.x+.5)/uGrille.x,1.-(c.y+.5)/uGrille.y)).rgb;
  bool motif=distance(carton,uTrame)>.03;
  float m=mod(motif?c.x-c.y:c.x+c.y,4.);
  bool chaine=motif?m<.5:m>.5;
  vec3 col;
  if(chaine){float v=(f.x-.5)/.5;col=laine(uChaine,g.y,clamp(v,-1.,1.),motif?f.y:(m-1.+f.y)/3.,c.x,true,px);}
  else{float v=(f.y-.5)/.5,n=motif?(m-1.+f.x)/3.:f.x;col=laine(carton,g.x,clamp(v,-1.,1.),n,c.y+400.,false,px);}
  vec3 plat=chaine?uChaine:carton;
  col=mix(plat,col,uRelief*mix(.3,1.,smoothstep(uCalme*.55,uCalme*1.25,p.y+1.)));
  col*=1.+dp*uPli*.2*bas+pli*uPli*.09*bas;
  col*=1.+r*uDoigt.z/uRes.y*1.2;
  if(uFront<uGrille.y-1.)col*=.72+.28*smoothstep(0.,5.,rang-c.y+1.); // le dernier rang, serré par le peigne
  o=vec4(col,1);
}`

export type Options = { /** pixels CSS par fil */ pas: number; chaine: string; trame: string; front: number; zoom?: number; /** centre visé, en croisements */ centre?: [number, number]; t?: number; pli?: number; relief?: number; /** hauteur de l'en-tête du site, où le relief s'efface pour laisser lire le menu */ calme?: number; lum?: [number, number]; /** x, y, traction, rayon, en pixels CSS */ doigt?: [number, number, number, number] }
let moteur: ReturnType<typeof plein> = null, essaye = false
const textures = new WeakMap<HTMLCanvasElement, { t: WebGLTexture; v: number }>()

/** Un seul contexte WebGL pour toutes les pièces de tissu du projet : il tisse hors écran, puis on recopie l'image. Rend faux si WebGL2 manque. */
export function tisser(cible: HTMLCanvasElement, carton: HTMLCanvasElement, o: Options, dpr = 1) {
  if (!moteur) {
    if (essaye) return false
    essaye = true
    const c = document.createElement('canvas'); moteur = plein(c, TISSU, { garder: true })
    if (!moteur) return false
    c.addEventListener('webglcontextlost', () => { moteur = null; essaye = false })
  }
  const w = Math.round(cible.clientWidth * dpr), h = Math.round(cible.clientHeight * dpr), gl = moteur.gl
  if (!w || !h) return true
  if (gl.canvas.width !== w || gl.canvas.height !== h) { gl.canvas.width = w; gl.canvas.height = h }
  const v = +(carton.dataset.v ?? 0); let x = textures.get(carton)
  if (!x || x.v !== v || !gl.isTexture(x.t)) { x = { t: moteur.texture(carton, x && gl.isTexture(x.t) ? x.t : null, gl.NEAREST), v }; textures.set(carton, x) }
  const z = o.zoom ?? 1, P = o.pas * dpr, d = o.doigt ?? [0, 0, 0, 0]
  moteur.dessiner({
    uCarton: x.t, uRes: [w, h], uGrille: [carton.width, carton.height], uCentre: o.centre ? [o.centre[0] * P, o.centre[1] * P] : [w / 2, h / 2], uLum: o.lum ?? [-.45, -.6],
    uChaine: rvb(o.chaine), uTrame: rvb(o.trame), uDoigt: d.map(k => k * dpr), uPas: P, uZoom: z, uFront: o.front, uT: o.t ?? 0, uPli: o.pli ?? 0, uRelief: o.relief ?? 1, uCalme: (o.calme ?? 0) * dpr,
  } satisfies Record<string, Uniforme>)
  if (cible.width !== w || cible.height !== h) { cible.width = w; cible.height = h }
  const ctx = cible.getContext('2d')!; ctx.clearRect(0, 0, w, h); ctx.drawImage(gl.canvas, 0, 0)
  return true
}

/** Carton vierge, puis peint par l'appelant à raison d'un pixel par croisement. */
export function carton(l: number, h: number, fond: string, peindre: (c: CanvasRenderingContext2D) => void, x: HTMLCanvasElement = document.createElement('canvas')) {
  x.width = Math.max(1, Math.round(l)); x.height = Math.max(1, Math.round(h)); x.dataset.v = String(+(x.dataset.v ?? 0) + 1)
  const c = x.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = fond; c.fillRect(0, 0, x.width, x.height); peindre(c)
  return x
}
/** Lettres tissées : le texte est percé dans le carton, sans gris intermédiaire, et change de fil selon le rang. Largeur 0 : proportions de la police. */
export function percer(c: CanvasRenderingContext2D, texte: string, police: string, x: number, y: number, l: number, h: number, couleur: (rang: number) => string) {
  const m = document.createElement('canvas'); m.width = c.canvas.width; m.height = c.canvas.height
  const k = m.getContext('2d')!; k.font = police
  const b = k.measureText(texte), L = b.actualBoundingBoxLeft + b.actualBoundingBoxRight, H = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent
  k.translate(x, y); k.scale((l || L * h / H) / L, h / H); k.fillText(texte, b.actualBoundingBoxLeft, b.actualBoundingBoxAscent)
  const a = k.getImageData(0, 0, m.width, m.height).data
  for (let j = 0; j < m.height; j++) { c.fillStyle = couleur(j); for (let i = 0; i < m.width; i++) if (a[(j * m.width + i) * 4 + 3] > 118) c.fillRect(i, j, 1, 1) }
}
