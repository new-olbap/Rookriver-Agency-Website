// Nuanceurs du rempart. Chaque pierre tombe, rebondit et se cale dans le nuanceur de sommets : le processeur ne fait rien pendant la chute.
const TETE = /* glsl */ `precision highp float; precision highp int; precision highp sampler2DShadow;
`
const BRUIT = /* glsl */ `
uint melee(uvec3 q) { uint h = q.x * 1103515245u ^ q.y * 2654435761u ^ q.z * 3266489917u; h ^= h >> 15; h *= 2246822519u; h ^= h >> 13; h *= 3266489917u; return h ^ (h >> 16); }
float alea(vec3 p) { return float(melee(uvec3(ivec3(floor(p)) + 32768)) >> 8) / 16777216.; }
float bruit(vec3 p) {
  vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f); vec2 e = vec2(0, 1);
  return mix(mix(mix(alea(i), alea(i + e.yxx), f.x), mix(alea(i + e.xyx), alea(i + e.yyx), f.x), f.y), mix(mix(alea(i + e.xxy), alea(i + e.yxy), f.x), mix(alea(i + e.xyy), alea(i + e.yyy), f.x), f.y), f.z);
}
/* même rivière que dans plan.ts */
float rive(vec2 p) { return abs(p.y - (22. - .38 * p.x + 13. * sin(p.x * .03 + .9))) / length(vec2(1., -.38 + .39 * cos(p.x * .03 + .9))); }
`
const LUMIERE = /* glsl */ `
uniform sampler2DShadow uOmbre; uniform mat4 uVersSoleil; uniform vec3 uDir, uSoleil, uCiel, uRebond, uContre, uFond; uniform float uNuit, uExpo; uniform int uPrises; uniform sampler2D uPeint; uniform vec2 uDemi;
float tramage() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
float ombre(vec3 p, vec3 n) {
  vec3 q = (uVersSoleil * vec4(p + n * .22, 1.)).xyz; if (any(greaterThan(abs(q - .5), vec3(.5)))) return 1.;
  float a = tramage() * 6.2832, s = 0.;
  for (int i = 0; i < 16; i++) { if (i >= uPrises) break; float r = sqrt((float(i) + .5) / float(uPrises)), t = float(i) * 2.39996 + a; s += texture(uOmbre, vec3(q.xy + r * vec2(cos(t), sin(t)) * .0016, q.z - .0009)); }
  return s / float(uPrises);
}
vec4 peint(vec3 p) { return texture(uPeint, p.xz / (2. * uDemi) + .5); }
vec3 eclairer(vec3 alb, vec3 n, vec3 p, float ao, float s) {
  vec3 c = uSoleil * max(dot(n, uDir), 0.) * s;
  c += uCiel * (.55 + .45 * n.y) * ao;
  c += uRebond * (.6 - .4 * n.y) * ao;
  c += uContre * max(dot(n, normalize(vec3(-uDir.x, .35, -uDir.z))), 0.) * ao;
  return alb * c;
}
vec3 chaleur(vec3 alb, vec3 p, float l) { return alb * vec3(1.5, .72, .25) * l * uNuit * exp(-max(p.y - 4., 0.) * .28); }
/* bosselage par les dérivées d'écran */
vec3 bosse(vec3 p, vec3 n, float h) { vec3 a = dFdx(p), b = dFdy(p), u = cross(b, n), v = cross(n, a); float d = dot(a, u); return normalize(abs(d) * n - sign(d) * (dFdx(h) * u + dFdy(h) * v)); }
vec3 facette(vec3 p) { return normalize(cross(dFdx(p), dFdy(p))); }
vec4 sortie(vec3 c) {
  c *= uExpo; c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
  return vec4(pow(c, vec3(1. / 2.2)) + (tramage() - .5) / 160., 1.);
}
`

/* Toutes les pièces posées une à une passent par ici ; FORME choisit comment la pièce prend sa taille. */
export const pieceV = TETE + /* glsl */ `
in vec3 position, biseau; in vec4 iP, iT, iA, iB;
uniform mat4 viewMatrix, projectionMatrix; uniform float uT, uH, uUsure, uRase, uDelai; uniform vec3 uRg;
out vec3 vP, vL; out float vHaut; flat out vec4 vI; flat out vec3 vTaille; out vec3 vN;
void main() {
  vec3 v = position, t = iT.xyz, p; float y = iP.y, genre = iB.z, vu = 1., a = uT - iA.x, chute = 0., k = 1.;
  float rg = mix(uRg.x, uRg.y, clamp(uRg.z * 1.6 - iB.y * .6, 0., 1.)), rebond = 0.;
  if (a < 0.) vu = 0.;
  float d = .42, b = a - d; // 8 m de chute, puis un rebond de quelques centimètres
  chute = a < d ? 8. * (1. - a * a / (d * d)) : max(0., 6.5 * b - 45. * b * b);
  if (genre < .5) { k = clamp(rg + iA.z - iA.y, 0., 1.); v.y = (v.y + .5) * k - .5; vu *= step(.002, k); vHaut = iA.y * uH + (v.y + .5) * t.y; }
  else if (genre < 1.5) { y += (rg + iA.z) * uH; vHaut = (rg + iA.z) * uH; }
  else if (genre < 2.5) { float h = (rg + iA.z) * uH * (1. - uUsure * iA.w) - .12; h = min(h, max(0., b / uDelai - 1.) * uH); t.y += h; y += h - t.y * .5; chute = 0.; vHaut = h + (v.y - .5) * t.y; vu *= step(0., b); }
  else if (genre < 3.5) { vu *= smoothstep(iA.w, iA.w + .04, uUsure); vHaut = .8; }
  else if (genre < 4.5) vHaut = y + v.y * t.y;
  else { k = a < 0. ? 0. : 1. - exp(-a * 7.) * cos(a * 12.); chute = 0.; vHaut = (v.y + .5) * t.y; }
  if (genre < 1.5 || genre > 3.5 && genre < 4.5) { float w = smoothstep(iA.w - .01, iA.w + .03, uUsure); vu *= 1. - w; chute -= w * 2.5; }
  float r = clamp(uRase * 1.6 - iB.w * .6, 0., 1.); if (genre < 5.5) { chute -= r * r * 16.; vu *= step(r, .995); }
#if FORME == 0
  p = v * t - biseau * vu;
#elif FORME == 1
  p = vec3(v.xz * mix(t.x, t.z, position.y + .5), v.y * t.y).xzy;
#elif FORME == 2
  p = vec3(v.x * t.x, (v.y * t.y + biseau.y * t.z * .42) * k, v.z * t.z); vHaut = v.y * t.y;
#elif FORME == 3
  p.xz = v.xz * t.xz + sign(v.xz) * vec2(.3, .38); p.y = (t.y + (.5 * t.z - abs(p.z)) * .84 + v.y * .3) * k;
#else
  p = v * t;
#endif
  vL = p; vTaille = t; vI = vec4(iB.x, iB.w, iA.w, iA.y); if (vu < .004) p *= 0.; else if (vu < 1.) p *= vu;
  float c = cos(iT.w), s = sin(iT.w); p.xy = mat2(c, s, -s, c) * p.xy; vec3 n = biseau;
  c = cos(iP.w); s = sin(iP.w); p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz;
  p += vec3(iP.x, y + chute, iP.z); vP = p; vN = n;
  gl_Position = vu < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.);
}`
export const ombreF = TETE + 'void main() {}'

const ENTREE = TETE + 'in vec3 vP, vL, vN; in float vHaut; flat in vec4 vI; flat in vec3 vTaille; out vec4 o;' + BRUIT + LUMIERE

export const pierreF = ENTREE + /* glsl */ `
uniform vec3 uPal[3]; uniform float uUsure;
void main() {
  vec3 n = facette(vP); float gros = bruit(vP * 1.3 + vI.y * 57.), fin = bruit(vP * 5.3), nappe = bruit(vec3(vP.xz * .07, 4.));
  vec3 a = mix(uPal[0], uPal[1], vI.x); a = mix(a, uPal[2], smoothstep(.8, .95, vI.y) * .7); a *= .8 + .26 * gros + .14 * fin; a *= .86 + .28 * vI.y;
  float coule = bruit(vec3(vP.xz * 1.3, vP.y * .14)); a *= 1. - .2 * smoothstep(.45, .85, coule) * (1. - n.y);
  a = mix(a, a * vec3(.7, .76, .64), .75 * exp(-max(vHaut, 0.) / 1.5));
  // le lierre part du pied, par nappes, et gagne avec l'usure
  float feuille = bruit(vP * 2.6), l = smoothstep(.0, .09, nappe * .75 + (feuille - .5) * .34 + (bruit(vP * .5) - .5) * .3 - vHaut * .025 - .9 + uUsure * .7) * smoothstep(.02, .12, uUsure);
  a = mix(a, mix(vec3(.04, .07, .025), vec3(.15, .19, .07), feuille * .7 + fin * .3), l);
  n = bosse(vP, n, (gros * .1 + fin * .05 + l * feuille * .5) * .6);
  vec4 t = peint(vP); float ao = mix(.5, 1., smoothstep(-.3, 3.2, vHaut));
  o = sortie(eclairer(a, n, vP, ao, ombre(vP, facette(vP))) + chaleur(a, vP, t.b * .8));
}`

export const blocF = ENTREE + /* glsl */ `
uniform vec3 uPal[3];
void main() {
  vec3 n = facette(vP), a, lueur = vec3(0.); int m = int(vI.x + .5); float g = bruit(vP * 1.6), f = bruit(vP * 5.), ao = mix(.55, 1., smoothstep(-.3, 3., vHaut));
  if (m == 0) { a = uPal[0] * (n.y > .6 ? .62 + .25 * g : .3 + .2 * g + .1 * f); }
  else if (m == 1) { a = vec3(.012); lueur = vec3(1.6, .75, .24) * uNuit * step(.45, vI.y); }
  else if (m == 2) { float q = abs(fract(vL.x * 1.6) - .5); a = vec3(.17, .095, .05) * (.7 + .5 * g) * (1. - .5 * smoothstep(.42, .5, q)); }
  else if (m == 3) { float vert = smoothstep(.55, .8, bruit(vec3(vP.xz * 1.4, vP.y * .35)) * .7 + f * .3); a = mix(vec3(.56, .2, .075) * (.8 + .3 * g), vec3(.2, .46, .36), vert * .75); }
  else if (m == 4) a = vec3(.62, .62, .56) * (.85 + .2 * g);
  else if (m == 5) { float r = fract(vP.y * 1.9); a = mix(vec3(.3, .125, .062), vec3(.4, .19, .1), g) * (1. - .35 * smoothstep(.7, .95, r) * (1. - smoothstep(.25, .7, fwidth(vP.y * 1.9)))); }
  else a = vec3(.2, .5, .4) * (.8 + .3 * g);
  float s = ombre(vP, n); vec3 c = eclairer(a, n, vP, ao, s);
  if (m == 3) { vec3 h = normalize(uDir + normalize(cameraPosition - vP)); c += uSoleil * vec3(1., .5, .28) * pow(max(dot(n, h), 0.), 28.) * .5 * s; }
  o = sortie(c + lueur + chaleur(a, vP, peint(vP).b * .6));
}`.replace('uniform vec3 uPal[3];', 'uniform vec3 uPal[3], cameraPosition;')

export const murF = ENTREE + /* glsl */ `
void main() {
  vec3 n = facette(vP), l = abs(facette(vL)); float g = bruit(vP * 1.2), f = bruit(vP * 5.), h = vI.y;
  vec3 a = h < .4 ? vec3(.72, .68, .58) : h < .62 ? vec3(.66, .55, .4) : h < .82 ? vec3(.6, .63, .58) : vec3(.62, .43, .32);
  a *= .84 + .2 * g + .08 * f; a = mix(a, a * .6, exp(-vHaut * 1.6));
  // fenêtres à leur place dans chaque façade, étage par étage
  bool bout = l.x > l.z; float large = bout ? vTaille.z : vTaille.x, u = (bout ? vL.z : vL.x) / large + .5, nb = max(1., floor(large / 2.1)), c = floor(u * nb), y = vL.y - .5, e = floor(y / 2.5);
  vec2 q = vec2((fract(u * nb) - .5) * large / nb, y - e * 2.5 - 1.4), w = fwidth(vec2(u * large, y)); vec2 m = smoothstep(w, -w, abs(q) - vec2(.36, .55)), cad = smoothstep(w, -w, abs(q) - vec2(.5, .7));
  float ici = step((e + 1.) * 2.5 - .3, vTaille.y - .4) * step(0., y), fen = m.x * m.y * ici, tir = alea(vec3(c, e, floor(h * 997.) + (bout ? 7. : 0.) + sign(bout ? vL.x : vL.z) * 3.));
  a = mix(a, a * 1.18, cad.x * cad.y * ici); a = mix(a, vec3(.035, .045, .05), fen);
  float s = ombre(vP, n), ao = mix(.5, 1., smoothstep(0., 3., vHaut));
  o = sortie(eclairer(a, n, vP, ao, s) + fen * step(.42, tir) * vec3(2.3, 1.15, .4) * uNuit * (.6 + .6 * tir) + chaleur(a, vP, peint(vP).b));
}`

export const toitF = ENTREE + /* glsl */ `
void main() {
  vec3 n = facette(vP); float g = bruit(vP * 1.4), h = vI.y, r = fract(vL.y * 2.6), d = fwidth(vL.y * 2.6);
  vec3 a = h < .5 ? mix(vec3(.36, .13, .065), vec3(.43, .2, .105), h * 2.) : h < .78 ? vec3(.33, .15, .095) : vec3(.17, .22, .22);
  a *= .78 + .3 * g + .16 * alea(vec3(floor(vL.x * 2.2), floor(vL.y * 2.6), h * 99.)) * (1. - smoothstep(.3, .9, d));
  a *= 1. - .38 * smoothstep(.62, .95, r) * (1. - smoothstep(.3, .8, d)); a = mix(a, vec3(.2, .24, .1), smoothstep(.66, .86, bruit(vP * .8 + 9.)) * .5);
  o = sortie(eclairer(a, n, vP, 1., ombre(vP, n)));
}`

export const arbreF = ENTREE + /* glsl */ `
void main() {
  // du lichen séché, comme sur une vraie maquette
  float g = bruit(vP * 2.2), f = bruit(vP * 6.5), bas = vL.y / vTaille.y; vec3 q = vP * 2.6, n = normalize(vN + (vec3(g, bruit(q + 17.), bruit(q + 41.)) - .5) * 1.5);
  vec3 a = mix(vec3(.13, .2, .1), vec3(.3, .34, .15), vI.y) * (.55 + .5 * g + .35 * f); if (bas < .12) a = vec3(.13, .09, .06);
  o = sortie(eclairer(a, n, vP, .35 + .65 * smoothstep(.0, .9, bas) * (.6 + .5 * g), ombre(vP, normalize(vN))));
}`

export const solV = TETE + /* glsl */ `
in vec3 position, normal; uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN;
void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`
const SOL = TETE + 'in vec3 vP, vN; out vec4 o;' + BRUIT + LUMIERE

export const solF = SOL + /* glsl */ `
float trait(float x, float l) { float d = fwidth(x), q = abs(fract(x - .5) - .5); return (1. - smoothstep(l * d, (l + 1.) * d, q)) * (1. - smoothstep(.25, .6, d)); }
void main() {
  vec3 n = normalize(vN), a; float s = ombre(vP, n), fibre = bruit(vec3(vP.xz * vec2(2.7, 5.5), 1.)), large = bruit(vec3(vP.xz * .09, 2.)), ao = 1., brille = 0.;
  if (abs(vP.x) > uDemi.x - .01 && abs(n.x) > .9 || abs(vP.z) > uDemi.y - .01 && abs(n.z) > .9) {
    // la tranche : des feuilles de carton collées
    float y = vP.y / .8; a = mix(vec3(.6, .58, .5), vec3(.42, .4, .34), step(.5, fract(y * .5))) * (.85 + .2 * bruit(vec3(vP.xz * .6, y * 3.))); a *= 1. - .5 * trait(y, .6);
    o = sortie(eclairer(a, n, vP, .55 + .4 * smoothstep(-7., 3., vP.y), s)); return;
  }
  float d = rive(vP.xz), h = vP.y;
  a = mix(vec3(.47, .6, .47), vec3(.74, .74, .61), smoothstep(1.2, 5.2, h + large * 1.8)); a = mix(a, vec3(.74, .6, .4), smoothstep(5.5, 13., h));
  a *= .95 + .07 * fibre + .05 * large;
  // courbes de niveau : un trait par mètre, un trait fort tous les cinq, avec un léger relief de papier embossé
  float c1 = trait(h, .35), c5 = trait(h / 5., .7), terre = smoothstep(11.5, 14., d); a = mix(a, vec3(.42, .3, .17), (c1 * .46 + c5 * .5) * terre);
  // chaque mètre est une feuille de carton : son bord porte une ombre fine vers le bas de la pente
  float pas_ = max(fwidth(h), 1e-4), f1 = fract(h); a *= 1. - .3 * exp(-(1. - f1) / (3.2 * pas_)) * terre * step(pas_, .3); a *= 1. + .1 * exp(-f1 / (2.4 * pas_)) * terre;
  // carroyage et plis de la carte
  a = mix(a, vec3(.2, .36, .34), max(trait(vP.x / 45. + .5, .3), trait((vP.z) / 45. + .5, .3)) * .22);
  vec2 pli = abs(fract(vP.xz / vec2(67.5, 95.) + vec2(0., .5)) - .5) * vec2(67.5, 95.) - 0.; vec2 pq = exp(-pli * pli * 1.4); float h2 = fibre * .035 - (pq.x + pq.y) * .17; a *= 1. - .05 * max(pq.x, pq.y);
  // berge : hachures de graveur, puis gravier dans le lit
  float berge = smoothstep(14., 10.2, d); a = mix(a, a * vec3(.72, .72, .62), berge * .65); a = mix(a, vec3(.3, .33, .27) * (.7 + .5 * bruit(vP * 1.7)), smoothstep(10.2, 9.2, d));
  vec4 t = peint(vP);
  // rues et cours : terre battue et pavés
  float pave = bruit(vec3(vP.xz * 2.1, 6.)); a = mix(a, mix(vec3(.4, .31, .2), vec3(.62, .53, .4), smoothstep(.1, .8, t.g + (pave - .5) * .22)), smoothstep(.1, .36, t.g) * .85 * terre);
  n = bosse(vP, n, h2); ao = 1. - .8 * t.r;
  o = sortie(eclairer(a, n, vP, ao, s) * (1. - .22 * t.r) + chaleur(a, vP, t.b * 1.5));
}`

export const eauF = SOL + /* glsl */ `
uniform float uTemps; uniform vec3 cameraPosition;
void main() {
  float d = rive(vP.xz), bord = 9.35 - d, t = uTemps * .5; vec3 v = normalize(cameraPosition - vP);
  if (vN.y < .5) { o = sortie(eclairer(vec3(.12, .34, .29), vN, vP, .8, ombre(vP, vN))); return; }
  float o1 = bruit(vec3(vP.xz * .55 + vec2(-t, t * .3), t * .4)), o2 = bruit(vec3(vP.xz * 1.7 + vec2(-t * 1.4, 0.), t * .7 + 5.));
  vec3 n = normalize(vec3((o1 - .5) * .1 + dFdx(o2) * .1, 1., (o2 - .5) * .09)), a = mix(vec3(.32, .5, .42), vec3(.045, .15, .145), smoothstep(0., 6.5, bord));
  // lignes d'eau de cartographe : elles suivent la rive et s'espacent vers le large
  float q = sqrt(max(bord, 0.)) * 1.75 + (o1 - .5) * .12, w = fwidth(q); a = mix(a, vec3(.62, .8, .71), (1. - smoothstep(w * .5, w * 1.6, abs(fract(q) - .5))) * smoothstep(8., 1.5, bord) * .55);
  float s = ombre(vP, vec3(0, 1, 0)), f = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.); vec4 p = peint(vP);
  vec3 c = eclairer(a, n, vP, 1. - .6 * p.r, s) + uCiel * f * .9 + uSoleil * pow(max(dot(n, normalize(uDir + v)), 0.), 220.) * 2.2 * s;
  o = sortie(c + chaleur(vec3(.5), vP, p.b));
}`

export const tableF = SOL + /* glsl */ `
/* la table a exactement la couleur de la page ; seule l'ombre du plateau s'y pose */
float boite(vec2 p, float r) { vec2 q = abs(p) - uDemi; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  float contact = exp(-max(boite(vP.xz, 0.), 0.) / 7.) * .4, portee = min(7. / max(uDir.y, .15), 30.), loin = 0.;
  for (int i = 1; i <= 6; i++) loin += smoothstep(3. + float(i) * .6, -2., boite(vP.xz + uDir.xz / length(uDir.xz) * portee * float(i) / 6., 0.)) / 6.;
  vec3 c = uFond * (1. - contact) * (1. - .3 * loin * clamp(uSoleil.g, 0., 1.)) * mix(vec3(1.), vec3(.56, .62, .7), uNuit);
  o = vec4(pow(c, vec3(1. / 2.2)) + (tramage() - .5) / 160., 1.);
}`

export const rubanV = TETE + 'in vec3 position; in float s; uniform mat4 viewMatrix, projectionMatrix; out float vS; void main() { vS = s; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }'
export const rubanF = TETE + 'in float vS; out vec4 o; uniform vec3 uEncre; uniform float uFront; void main() { if (vS < uFront || fract(vS / 3.2) > .68) discard; o = vec4(pow(uEncre, vec3(1. / 2.2)), 1.); }'
