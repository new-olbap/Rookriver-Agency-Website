import { plein } from '@/lib/gl'

/** les douze indicateurs et le curseur de temps */
export const GOUTTES = 13
export const ANNEAUX = 11
/** raison entre deux anneaux de chiffres : chacun est agrandi d'autant par rapport au précédent */
export const RAISON = 1.118

/** Le point d'interrogation : deux arcs tangents, en unités de sa hauteur, à partir du point. */
const A = { x: 0, y: -.605, r: .215, a: -1.152, w: 2.164 }, B = { x: .2424, y: -.217, r: .2424, a: 3.6477, w: .5061 }
/** perles réparties le long du point d'interrogation, là où le fil de mercure se rompt */
export const perles = Array.from({ length: ANNEAUX }, (_, i) => {
  const la = A.r * A.w * 2, L = la + B.r * B.w * 2, s = i / (ANNEAUX - 1) * L
  const [k, a] = s < la ? [A, A.a - A.w + s / A.r] : [B, B.a + B.w - (s - la) / B.r]
  return [k.x + k.r * Math.cos(a), k.y + k.r * Math.sin(a)]
})

const FRAG = /* glsl */`
uniform vec2 taille; uniform float ech, temps, encre;
uniform vec4 g[${GOUTTES}];   // x, y, rayon, vermillon
uniform vec4 soleil;          // la question : x, y, rayon
uniform vec4 pousse;          // le doigt : x, y, déplacement du liquide
uniform vec4 fil;             // point d'interrogation : x, y du point, hauteur, épaisseur
uniform vec4 plan;            // plan des orbites : x, y, inclinaison, roulis
uniform vec4 ann;             // premier anneau, part ramassée, nombre d'anneaux visibles
uniform float ph[${ANNEAUX}];
uniform sampler2D bande;
const vec3 VERMILLON = vec3(1., .294, .122), ENCRE = vec3(.082, .09, .11);
struct S { float d; vec2 n; float e; };   // distance, pente, arrondi du bord
float pas(float a, float b, float x) { return smoothstep(a, b, x); }

// deux surfaces liquides qui se touchent n'en font qu'une
void unir(inout S a, S b, float k) {
  float h = max(k - abs(a.d - b.d), 0.) / k, m = h * h * .5, t = a.d < b.d ? m : 1. - m;
  a = S(min(a.d, b.d) - h * h * h * k / 6., mix(a.n, b.n, t), mix(a.e, b.e, t));
}
S arc(vec2 p, float a, float w, float r, float e0, float e1) {
  mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); vec2 q = R * p, v;
  float f = atan(q.y, q.x), e = mix(e0, e1, smoothstep(-1., 1., f / w)), d;
  if (abs(f) > w) { v = q - r * vec2(cos(w), sign(q.y) * sin(w)); d = length(v); v /= max(d, .001); }
  else { float l = length(q); d = abs(l - r); v = q / max(l, .001) * sign(l - r); }
  return S(d - e, v * R, e * .95);
}
S champ(vec2 p, out float rouge) {
  S a = S(1e4, vec2(0), 1.); float poids = 1e-9; rouge = 0.;
  if (fil.w > .01) {
    float H = fil.z, k = fil.w * H; vec2 q = p - fil.xy;
    a = arc(q - vec2(${A.x}., ${A.y}) * H, ${A.a}, ${A.w}, ${A.r} * H, .094 * k, .067 * k);
    unir(a, arc(q - vec2(${B.x}, ${B.y}) * H, ${B.a}, ${B.w}, ${B.r} * H, .069 * k, .067 * k), 2.); poids += exp(-a.d / 9.);
  }
  for (int i = 0; i < ${GOUTTES}; i++) {
    vec4 b = g[i]; if (b.z < .5) continue;
    vec2 v = p - b.xy; float l = length(v), w = exp(min(b.z - l, 60.) / 9.);
    poids += w; rouge += w * b.w;
    unir(a, S(l - b.z, v / max(l, .001), min(b.z, 40.)), 26.);
  }
  rouge /= poids; return a;
}
// chiffres imprimés sur le plan des orbites
float chiffres(vec2 q) {
  float ro = length(q), i = log(ro / ann.x) / ${Math.log(RAISON).toFixed(5)}, k = floor(i), v = (i - k) * 1.16 - .08;
  vec2 dx = dFdx(q), dy = dFdy(q);
  if (k < 0. || k >= ann.z || v < 0. || v > 1.) return 0.;
  int m = int(mod(k, ${ANNEAUX}.)); float u = fract(-atan(q.y, q.x) / 6.28318 + ph[m]); if (u < ann.y) return 0.;
  vec2 c = vec2(-1. / 6.28318, ${(1.16 / Math.log(RAISON) / ANNEAUX).toFixed(5)}) / (ro * ro);
  return textureGrad(bande, vec2(u, 1. - (float(m) + v) / ${ANNEAUX}.), vec2(q.x * dx.y - q.y * dx.x, dot(q, dx)) * c, vec2(q.x * dy.y - q.y * dy.x, dot(q, dy)) * c).a * pas(ann.z, ann.z - 3., i);
}
// ce que voit le mercure : une boîte à lumière au-dessus, un drapeau noir, l'horizon, puis le sol clair
vec3 studio(vec3 r, float h) {
  float ciel = mix(.55, .93, pas(.05, 1., h));
  ciel = mix(ciel, 1.02 - .10 * pas(-.4, .7, r.x), pas(.42, .47, h) * pas(-.62, -.50, r.x) * pas(.78, .66, r.x));
  ciel *= 1. - .92 * exp(-pow((h - .19) / .13, 2.)) * pas(1.1, .2, abs(r.x));
  return vec3(mix(mix(.52, .90, pas(0., -.6, h)), ciel, pas(-.02, .02, h))) * vec3(.982, .992, 1.);
}
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y) * taille / ech, m = p - pousse.xy; float rouge;
  S a = champ(p - pousse.zw * exp(-dot(m, m) / 9000.), rouge);
  float plein = pas(.7, -.7, a.d * ech), t = clamp(1. + a.d / a.e, 0., 1.);
  vec3 n = vec3(a.n * t, 0.); n.xy += .035 * vec2(sin(p.y * .045 + temps * .8), cos(p.x * .04 - temps * .7)) * (1. - t);
  n.z = sqrt(max(0., 1. - dot(n.xy, n.xy)));
  vec3 r = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.);
  float ct = cos(plan.z), st = sin(plan.z); mat2 R = mat2(cos(plan.w), -sin(plan.w), sin(plan.w), cos(plan.w));

  float c = 0.;
  if (encre > .001) { // du pixel au plan incliné, en perspective
    vec2 v = R * (p - plan.xy); float F = 1500., D = ct * F + v.y * st, b = v.y * F / max(D, 1.);
    c = chiffres(vec2(v.x * (F - b * st) / F, b)) * mix(.16, .95, pas(-700., 420., b)) * encre * step(1., D);
  }
  float inc = max(plan.z, .8); // vu d'aplomb, le studio se refléterait en cercles concentriques : on le garde de biais
  vec3 mercure = studio(r, cos(inc) * r.z - sin(inc) * (R * r.xy).y);
  // la question se reflète dans les gouttes, d'autant plus fort qu'elles sont proches
  vec2 s = soleil.xy - p; float L = length(s);
  mercure = mix(mercure, VERMILLON * (.75 + .4 * n.z), .9 * pas(.35, .95, dot(a.n, s / max(L, 1.))) * pas(.45, .85, t) * pas(1.02, .93, t) * exp(-max(L - soleil.z, 0.) / 190.));
  // une fois combiné au soufre, le mercure n'est plus un miroir mais un pigment : mat, à peine modelé
  float haut = dot(a.n, vec2(-.42, -.907)), grain = fract(sin(dot(floor(p * 1.6), vec2(12.99, 78.23))) * 43758.5);
  vec3 pigment = VERMILLON * (.985 + .03 * grain + .05 * haut * pas(.2, .9, t) - .20 * pas(.55, 1., t) * pas(.4, -.8, haut));
  vec3 col = mix(mercure, pigment, pas(.08, .75, rouge));
  float ombre = (.30 * exp(-max(a.d, 0.) / 7.) + .10 * exp(-max(a.d, 0.) / 26.)) * (.55 + .45 * a.n.y), sol = c + ombre * (1. - c);
  o = vec4(mix(ENCRE * sol, col, plein), mix(sol, 1., plein));
}`

/** Anneaux de chiffres : une ligne par indicateur, autant de semaines que la ligne peut en porter. */
function imprimer(lignes: string[][], famille: string, L: number) {
  const h = L / 64, c = document.createElement('canvas'), x = c.getContext('2d')!
  c.width = L; c.height = h * ANNEAUX
  x.textBaseline = 'middle'; x.font = `expanded 500 ${h * .72}px ${famille}`
  lignes.forEach((T, i) => {
    const l = T.map(s => x.measureText(s).width + h * .55); let n = 0, total = 0
    while (n < T.length && total + l[n] < L) total += l[n++]
    const jeu = (L - total) / n; let k = jeu / 2
    for (let j = 0; j < n; j++) { x.fillText(T[j], k, h * (i + .54)); k += l[j] + jeu }
  })
  return c
}

export type Mercure = { dessiner: (u: { temps: number; encre: number; g: Float32Array; soleil: number[]; pousse: number[]; fil: number[]; plan: number[]; ann: number[]; ph: number[] }, dpr: number) => void; detruire: () => void }

/** Surface de mercure plein cadre. Rend null quand WebGL2 manque : la page garde alors ses gouttes en image. */
export function mercure(boite: HTMLElement, lignes: string[][] | null, famille: string): Mercure | null {
  const canvas = boite.appendChild(document.createElement('canvas')) // une toile neuve à chaque montage : un contexte perdu ne se rouvre pas
  const fx = plein(canvas, FRAG)
  if (!fx) { canvas.remove(); return null }
  const { gl } = fx
  let bande = fx.texture(document.createElement('canvas'))
  famille = famille.split(',')[0] // sans la police de secours, qui n'a pas de fichier à charger
  if (lignes) document.fonts.load(`expanded 500 40px ${famille}`).then(() => {
    bande = fx.texture(imprimer(lignes, famille, innerWidth < 900 ? 2048 : 4096), bande)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D)
  })
  return {
    dessiner(u, dpr) { fx.dessiner({ ...u, taille: fx.tailler(dpr), ech: dpr, bande }) },
    detruire() { fx.detruire(); canvas.remove() },
  }
}
