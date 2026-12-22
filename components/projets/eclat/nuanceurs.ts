import f from './flacon.json'
import { VERRE } from './lentille'

const n = (x: number) => x.toFixed(4)
const { cavite: c, tube, pompe, bouchon: b } = f

/** Le flacon et la matière : partagés par tous les nuanceurs. */
const socle = /* glsl */ `
#define NP ${f.plans.length}
uniform vec4 uPl[NP];
uniform vec3 uL, uTa, uAmb, uCam;
uniform vec4 uMr;
uniform vec2 uR, uN, uZone;
uniform sampler2D uC, uM;
uniform float uK, uJ, uDens, uMurD, uEcrD;

const vec3 SIG = vec3(.08, .205, .58);                 // absorption de l'ambre, la même que dans la feuille de style
vec3 ambre(float d) { return exp(-SIG * d); }
float fresnel(float c) { return .0426 + .9574 * pow(1. - clamp(c, 0., 1.), 5.); }
vec3 tourne(vec3 v, float s) { return vec3(uR.x * v.x + s * uR.y * v.z, v.y, uR.x * v.z - s * uR.y * v.x); }
// ---- le flacon, en repère local
vec2 quad(vec3 o, vec3 d) { float a = dot(d, d) + 1e-9, b = dot(o, d), h = b * b - a * (dot(o, o) - 1.); if (h < 0.) return vec2(1e9, -1e9); h = sqrt(h); return vec2(-b - h, h - b) / a; }
const vec3 CY = vec3(${n(1 / c.x)}, 0., ${n(1 / c.z)}), EL = vec3(${n(1 / c.x / c.k)}, ${n(1 / c.h)}, ${n(1 / c.z / c.k)}), CO = vec3(0., ${n(c.y)}, 0.);
vec2 cavite(vec3 o, vec3 d) { vec2 a = quad(o * CY, d * CY), b = quad((o - CO) * EL, d * EL); return vec2(max(a.x, b.x), min(a.y, b.y)); }
vec3 dehors(vec3 p) { vec3 q = p * CY, w = (p - CO) * EL; return normalize(abs(dot(q, q) - 1.) < abs(dot(w, w) - 1.) ? q * CY : w * EL); }
float niveau(vec3 p) { return ${n(f.niveau)} + dot(uN, p.xz); }
vec2 taille(vec3 o, vec3 d, out int k) {
  vec2 t = vec2(-1e9, 1e9); k = 0;
  for (int i = 0; i < NP; i++) { float a = dot(d, uPl[i].xyz), b = uPl[i].w - dot(o, uPl[i].xyz); if (abs(a) < 1e-6) { if (b < 0.) t.x = 1e9; continue; } b /= a; if (a > 0.) { if (b < t.y) { t.y = b; k = i; } } else t.x = max(t.x, b); }
  return t;
}
`
/** Tout ce que la lumière rencontre : la table, le mur et son titre, les boîtes à lumière du studio. Le verre, le métal et la table voient le même décor. */
const commun = /* glsl */ `${socle}
float hasard(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x), mix(hasard(i + vec2(0, 1)), hasard(i + vec2(1, 1)), f.x), f.y); }

/** part de la lumière arrêtée par le flacon et son bouchon entre un point et la lampe */
float ombre(vec3 p, vec3 l) {
  int k; vec3 o = tourne(p, -1.), d = tourne(l, -1.);
  vec2 t = taille(o, d, k); float s = smoothstep(-.03, .7, t.y - t.x) * step(0., t.y);
  vec2 q = quad(vec3(o.xz / ${n(b.r)}, 0.), vec3(d.xz / ${n(b.r)}, 0.)); vec3 h = o + d * (q.x + q.y) * .5;
  float e = step(0., q.y) * smoothstep(0., .5, q.y - q.x) * smoothstep(-.12, .12, h.y - 8.4) * smoothstep(-.12, .12, dot(vec3(0., ${n(b.axe)}, 0.) - h, vec3(${b.n.map(n)})));
  return max(s, e);
}

// ---- le décor, en repère du monde
vec3 table(vec3 p, float flou) {
  vec3 v = uL - p; float r2 = dot(v, v); vec3 l = v / sqrt(r2);
  float veine = bruit(vec2(p.x * .22, p.z * 1.9) + bruit(p.xz * .4) * 1.4), grain = bruit(p.xz * vec2(5., 22.));
  float pierre = bruit(p.xz * 9.) * .5 + bruit(p.xz * 31.) * .5, nuage = bruit(p.xz * .35);
  vec3 a = uTa * mix(.62 + .5 * veine + .16 * grain, .9 + .1 * nuage + .1 * pierre - .22 * smoothstep(.8, .95, bruit(p.xz * 6.3)), uJ);
  vec3 q = tourne(p, -1.); float bord = -9.; for (int i = 0; i < 6; i++) bord = max(bord, dot(q, uPl[i].xyz) - uPl[i].w + .3);
  float contact = 1. - .8 * exp(-max(bord, 0.) * 1.3), o = ombre(p, l);
  contact *= smoothstep(-16.6, -13., p.z) * .5 + .5;
  vec2 u = p.xz / uZone + vec2(.5, .17), g = min(u, 1. - u);
  vec3 tache = textureLod(uC, u, flou).rgb * smoothstep(0., .05, min(g.x, g.y));
  return a * (uAmb * contact + ambre(1.2) * uK * l.y / r2 * (1. - o * .94)) + tache * mix(a * .7 + vec3(.12, .11, .1), a, uJ);
}
vec3 fondMur(vec2 p) { float r = length(p - uL.xy); return ambre(uMurD - (uMurD * .62) * exp(-r * r / 70.) - uMurD * .12 * exp(-r / 14.)); }
float bande(float x, float c, float l, float s) { return smoothstep(l + s, l, abs(x - c)); }
vec3 monde(vec3 o, vec3 d) {
  if (d.y < -1e-3) { float t = max(0., -o.y / d.y); vec3 p = o + d * t; if (p.z > -16. && t < 90.) return table(p, 1.); }
  vec3 k;
  if (d.z < -.02) {
    vec2 p = o.xy + d.xy * ((-16. - o.z) / d.z), u = (p - uMr.xy) * uMr.zw;
    k = fondMur(p); if (u == clamp(u, 0., 1.)) k = mix(k, ambre(uEcrD), texture(uM, u).r);
  } else {                                             // derrière le visiteur : une pièce sombre, deux boîtes à lumière hautes et étroites
    float az = atan(d.x, d.z), s = bande(d.y, .28, .34, .1);
    k = mix(ambre(uMurD * .8) * .5, ambre(1.) * .62, uJ) * (.55 + .45 * d.y);
    k += (bande(az, -1.02, .16, .05) * 2.6 + bande(az, .92, .3, .08) * 1.1) * s * ambre(1.1) + bande(d.y, .95, .1, .05) * ambre(1.5) * .8;
  }
  float m = max(0., dot(d, normalize(uL - o)));
  return k + ambre(.5) * (pow(m, 1800.) * 26. + pow(m, 90.) * .5);
}
/** les couleurs restent celles de la feuille de style jusqu'à 70 % ; au-delà, la lumière s'arrondit au lieu de saturer */
vec3 fini(vec3 c) {
  c = mix(c, .7 + .3 * (1. - exp((.7 - c) / .3)), step(.7, c));
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  return c + (hasard(gl_FragCoord.xy) - .5) / 255.;
}`

export const sommet = /* glsl */ `${socle} out vec3 vP, vN; void main() { vec4 m = modelMatrix * vec4(position, 1.); vP = tourne(m.xyz, -1.); vN = tourne(mat3(modelMatrix) * normal, -1.); gl_Position = projectionMatrix * viewMatrix * m; }`

/** Le verre : chaque pixel suit son rayon à travers le verre taillé, la cavité, le liquide, le tube, puis ressort dans le décor. */
export const verre = /* glsl */ `${commun}
in vec3 vP, vN; out vec4 sortie;
uniform sampler2D uF; uniform vec4 uFen[3]; uniform float uGivre;
const float V = ${n(VERRE)}, LIQ = 1.38;
void main() {
  vec3 o = vP, d = normalize(vP - tourne(uCam, -1.)), m = normalize(vN);
  if (uGivre > 0.) m = normalize(m + .55 * (vec3(hasard(vP.xy * 91.), hasard(vP.yz * 87.), hasard(vP.zx * 83.)) - .5));
  if (dot(d, m) > -.02) m = normalize(m - d * (dot(d, m) + .02));
  float F = fresnel(-dot(d, m));
  vec3 C = F * monde(tourne(o, 1.), tourne(reflect(d, m), 1.)), T = vec3(1. - F);
  if (uGivre > 0.) { C += ambre(mix(1.1, .5, uJ)) * mix(.42, .5, uJ); T *= .5; }
  d = refract(d, m, 1. / V); o += d * 2e-3;
  bool dedans = false; int fois = 0;
  for (int i = 0; i < 9; i++) {
    if (!dedans) {
      int k; vec2 t = taille(o, d, k), q = cavite(o, d);
      if (q.x > 1e-3 && q.x < q.y && q.x < t.y) {
        o += d * q.x; m = dehors(o); vec3 r = refract(d, m, V / (o.y < niveau(o) ? LIQ : 1.));
        if (r == vec3(0)) d = reflect(d, m); else { d = r; dedans = true; }
      } else {
        o += d * t.y; m = uPl[k].xyz;
        if (k > 2 && k < 6) {                          // pan taillé : la pente de la facette qui écrit
          vec4 w = uFen[k - 3]; vec3 dr = vec3(-m.z, 0., m.x), av = -m; vec2 u = vec2(dot(o, dr) / w.x + .5, (o.y - w.y) / (w.z - w.y));
          if (u == clamp(u, 0., 1.)) { vec2 g = texture(uF, vec2(u.x, (float(k - 3) + clamp(u.y, .004, .996)) / 3.)).rg; m = -normalize(g.x * dr + g.y * vec3(0, 1, 0) + av); }
        }
        vec3 r = refract(d, -m, V); float f = r == vec3(0) ? 1. : fresnel(-dot(r, -m));
        if (f < 1.) { C += T * (1. - f) * monde(tourne(o, 1.), tourne(r, 1.)); if (++fois > 1) { T = vec3(0); break; } }
        T *= f * .97; if (T.x < .03) break;
        d = reflect(d, uPl[k].xyz);
      }
    } else {
      float t = cavite(o, d).y; bool liq = o.y < niveau(o); int quoi = 0;
      float s = (niveau(o) - o.y) / (d.y - dot(uN, d.xz)); if (s > 1e-3 && s < t) { t = s; quoi = 1; }
      vec2 u = quad(vec3(o.xz / ${n(tube[0])}, 0.), vec3(d.xz / ${n(tube[0])}, 0.)); float y = o.y + d.y * u.x; if (u.x > 1e-3 && u.x < t && y > ${n(tube[1])}) { t = u.x; quoi = 2; }
      vec2 w = quad(vec3(o.xz / ${n(pompe[0])}, 0.), vec3(d.xz / ${n(pompe[0])}, 0.)); y = o.y + d.y * w.x; if (w.x > 1e-3 && w.x < t && y > ${n(pompe[1])}) { t = w.x; quoi = 3; }
      if (liq) T *= exp(-SIG * uDens * t);
      o += d * t;
      if (quoi == 0) { d = refract(d, -dehors(o), (liq ? LIQ : 1.) / V); dedans = false; }
      else if (quoi == 1) {                            // la surface ; près du verre elle remonte : c'est le ménisque
        vec3 q = o * CY; float e = 1. - length(q); m = normalize(vec3(-uN.x, 1., -uN.y) - normalize(q * CY + 1e-6) * 1.5 * exp(-e * 16.));
        if (d.y > 0.) { vec3 r = refract(d, -m, LIQ); d = r == vec3(0) ? reflect(d, -m) : r; }
        else { float f = fresnel(-dot(d, m)); C += T * f * ambre(uMurD * .3) * .7; T *= 1. - f; d = refract(d, m, 1. / LIQ); }
      } else if (quoi == 2) { vec2 q = o.xz / ${n(tube[0])}; float g = 1. - abs(dot(q, normalize(d.xz))); T *= mix(vec3(.93), vec3(.36, .3, .26), g * g); C += T * pow(g, 6.) * .25; o += d * (u.y - u.x); }
      else { vec3 q = vec3(o.xz / ${n(pompe[0])}, 0.).xzy; C += T * vec3(.62, .6, .57) * monde(tourne(o, 1.), tourne(reflect(d, q), 1.)) * (.5 + .5 * abs(q.x)); T = vec3(0); break; }
    }
    o += d * 2e-3;
  }
  sortie = vec4(fini(C + T * ambre(uMurD * .5) * .3), 1.);
}`

/** Métal tourné : les stries de l'outil étirent le reflet. */
export const metal = /* glsl */ `${commun}
in vec3 vP, vN; out vec4 sortie; uniform float uCreux;
void main() {
  vec3 d = normalize(vP - tourne(uCam, -1.)), m = normalize(vN), N = vec3(${b.n.map(n)});
  float plat = smoothstep(.97, .995, dot(m, N));
  vec3 g = mix(vec3(0, 1, 0), normalize(cross(N, vP - N * dot(vP, N) + vec3(6., 0., 4.))), plat);
  float s = (hasard(vec2(floor(mix(vP.y, length(vP - N * dot(vP, N) + vec3(6., 0., 4.)), plat) * 90.), 3.)) - .5) * .11;
  vec3 c = vec3(0);
  for (int i = -1; i < 2; i++) { vec3 h = normalize(m + g * (s + float(i) * mix(.13, .05, plat))); if (dot(d, h) > -.02) h = normalize(h - d * (dot(d, h) + .02)); c += monde(tourne(vP, 1.), tourne(reflect(d, h), 1.)); }
  float ao = smoothstep(8.3, 8.6, vP.y) * mix(1., smoothstep(8.94, 9.06, vP.y) , step(8.8, vP.y)) * .8 + .2;
  vec3 a = mix(vec3(.6, .57, .53), vec3(.07, .045, .035), uCreux);
  sortie = vec4(fini(c / 3. * a * ao + a * uAmb * .25), 1.);
}`

export const solTable = /* glsl */ `${commun}
in vec3 vM; out vec4 sortie;
void main() {
  vec3 d = normalize(vM - uCam), c = table(vM, clamp((vM.z - 4.) * .1, 0., 1.2));
  // le plateau est verni : il renvoie le mur, le titre et le pied du flacon, d'autant plus flous qu'ils sont loin
  vec3 r = normalize(vec3(d.x, -d.y, d.z) + (vec3(bruit(vM.xz * vec2(3., 40.)), bruit(vM.xz * vec2(2., 23.) + 9.), 0.) - .5) * vec3(.012, .01, 0.));
  float s = (-16. - vM.z) / min(r.z, -.05); vec2 p = vM.xy + r.xy * s, u = (p - uMr.xy) * uMr.zw, g = smoothstep(vec2(-.004), vec2(.004), u) * smoothstep(vec2(1.004), vec2(.996), u);
  vec3 e = mix(fondMur(p), ambre(uEcrD), textureLod(uM, u, clamp((vM.z + 16.) * .16, .5, 4.2)).r * g.x * g.y);
  int k; vec3 o = tourne(vM, -1.), l = tourne(r, -1.); vec2 t = taille(o, l, k), q = cavite(o, l); t.x = max(t.x, 0.);
  if (t.y > t.x) e = mix(e, ambre(1.4) * mix(.28, .8, smoothstep(.95, .6, o.y + l.y * t.x)) * exp(-SIG * uDens * max(0., q.y - q.x)), smoothstep(0., .3, t.y - t.x) * exp(-t.x * .1));
  // la laque teinte ce qu'elle renvoie, et le reflet s'épuise en venant vers nous
  sortie = vec4(fini(c + e * mix(ambre(3.6), vec3(.8), uJ) * fresnel(r.y) * exp(-(vM.z + 16.) * .035) * mix(.85, .5, uJ)), 1.);
}`
export const sommetTable = /* glsl */ `out vec3 vM; void main() { vM = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vM, 1.); }`

/** La lampe : un point et un halo court. */
export const lampe = /* glsl */ `in vec2 vU; out vec4 sortie; void main() { float r = length(vU); sortie = vec4(vec3(1., .9, .72) * (smoothstep(.085, .06, r) * 1.6 + .34 * exp(-r * r * 34.) + .16 * exp(-r * 6.) * smoothstep(1., .5, r)), 0.); }`
export const sommetLampe = /* glsl */ `out vec2 vU; void main() { vU = position.xy; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy * 3.4; gl_Position = projectionMatrix * c; }`

/** Un sommet = un rayon. Lampe, dos taillé, liquide, face avant, table : quatre lois de Descartes, et le rayon est posé là où il tombe.
 *  Trois instances : le rouge, le vert et le bleu ne tournent pas du même angle dans le verre. */
export const sommetRayon = /* glsl */ `${socle}
in vec2 pente; uniform vec2 uA; uniform float uAn, uVie, uVit, uTps;
flat out int vC; out vec2 vS; out float vE;
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }
void main() {
  vC = gl_InstanceID; vS = position.xy; float n = ${n(VERRE)} + float(vC - 1) * .008;
  vec3 L = ry(uL, -uA.x), E = vec3(position.xy, -uAn), d = normalize(E - L);
  vec2 v = uVie * vec2(sin(E.y * 2.3 + uTps * uVit) + sin(E.x * 3.1 - uTps * uVit * 1.37), cos(E.x * 2.7 + uTps * uVit * .83) + sin(E.y * 3.7 + uTps * uVit * 1.21));
  vec3 N = normalize(vec3(pente + v, 1.)); float c = dot(d, N);
  vec3 g = refract(d, -N, 1. / n), F = E + g * 2. * uAn / g.z, r = refract(g, vec3(0, 0, -1), n), P = F + r * F.y / -r.y;
  vec3 a = ry(E, uA.y), h = ry(g, uA.y); vec2 q = cavite(a, h);                          // chemin parcouru dans le parfum
  float y0 = a.y + h.y * q.x, y1 = a.y + h.y * q.y, bas = min(y0, y1), haut = max(y0, y1), k = q.y > q.x ? (q.y - q.x) * clamp((${n(f.niveau)} - bas) / max(1e-3, haut - bas), 0., 1.) : 0.;
  bool perdu = c < .02 || g.z < .05 || r == vec3(0) || r.y > -.01 || F.y < 0. || abs(F.x) > 2.7;
  vE = exp(-SIG[vC] * uDens * k) * smoothstep(.02, .5, c) * (1. - fresnel(c));
  P = ry(P, uA.x); vec2 u = P.xz / uZone + vec2(.5, .17);
  gl_Position = perdu ? vec4(9, 9, 9, 1) : vec4(u * 2. - 1., 0., 1.);
}`
/** Éclairement = surface de verre traversée / surface de table touchée. Le mot n'est nulle part : il vient de ce rapport. */
export const rayon = /* glsl */ `flat in int vC; in vec2 vS; in float vE; out vec4 sortie; uniform float uTexel, uForce;
void main() { vec2 x = dFdx(vS), y = dFdy(vS); float e = min(abs(x.x * y.y - x.y * y.x) / uTexel, 7.) * vE * uForce; sortie = vec4(vC == 0 ? e : 0., vC == 1 ? e : 0., vC == 2 ? e : 0., 1.); }`
