/** Un seul ciel, écrit une fois : la carrosserie, les jantes, la verrière et le sel mouillé reflètent tous la même fonction. */
export const CIEL = /* glsl */`
uniform vec3 uZen, uMi, uHor, uSel, uMont, uAstre, uDir;
uniform float uLum, uNuit, uS, uV, uT;
const float RAMPE = 18.;
float lis(float a, float b, float x) { return smoothstep(a, b, x); }

/** p : point éclairé, d : direction du regard réfléchi, r : rugosité */
vec3 ciel(vec3 p, vec3 d, float r) {
  float y = d.y, flou = .003 + r * r * .8;
  // le sel, avec l'ombre de la voiture dessous
  float t = p.y / max(-y, .002); vec2 q = p.xz + d.xz * t;
  float dessous = lis(1.55 + r, .35, abs(q.y)) * lis(4.1 + r, 2.6, abs(q.x + .3));
  float grain = sin((q.x + uS) * 2.1) * sin(q.y * 2.7 + sin((q.x + uS) * .7)) * .05 * (1. - uV) * exp(-t * .15);
  vec3 sol = uSel * (.86 + grain) * (1. - .80 * dessous * (1. - r * .3));
  sol = mix(sol, uHor * .92, lis(4., 60., t));
  // le ciel, du plus clair à l'horizon au plus dense en haut
  vec3 c = mix(uHor, uMi, lis(0., .26 + r * .2, y)); c = mix(c, uZen, lis(.16, .95, y));
  // relief lointain : une bande plus sombre, qui dessine l'horizon dans la laque
  float az = atan(d.z, d.x), crete = .035 + .018 * sin(az * 5. + 1.) + .010 * sin(az * 13.) + .006 * sin(az * 31.);
  c = mix(c, uMont, lis(crete + flou, crete - flou, y) * .8 * (1. - r));
  // nuages longs, étirés dans le sens de la marche
  float n = sin(d.x / (y + .12) * 1.1 + uS * .004) * .5 + .5; float voile = lis(.10, .30, y) * lis(.75, .40, y);
  c += uHor * voile * lis(.35, 1., n * (.6 + .4 * sin(d.z / (y + .12) * 2.6 + 2.))) * .30 * (1. - uNuit);
  // l'astre : disque net sur le vernis, halo sur le reste
  float m = max(dot(d, uDir), 0.);
  c += uAstre * uLum * (pow(m, mix(1400., 10., sqrt(r))) * mix(9., .25, sqrt(sqrt(r))) + pow(m, 18.) * .22);
  // rampes de lumière au-dessus de la piste : à l'arrêt des barres, à pleine vitesse deux lignes continues
  float k = (4.6 - p.y) / max(y, .001); vec2 h = p.xz + d.xz * k;
  float x = (h.x + uS) / RAMPE, bord = lis(3.4, 3.1 - r, abs(h.y)) * lis(34., 14., abs(h.x - p.x));
  float file = uV * .55, dist = abs(fract(x) - .5) * 2., larg = .035 + r * .3;
  float barre = lis(larg + .012 + file, larg - .002, dist) / (1. + file * 9.) + uV * .10;
  c += mix(uAstre, vec3(1.), .5) * barre * bord * step(.02, y) * mix(1.1, 2.6, uNuit) * (1. - r * .5);
  return mix(sol, c, lis(-flou, flou, y));
}
vec3 diffus(vec3 n) {
  vec3 haut = mix(uHor, uZen, .35 + .25 * n.y), c = mix(uSel * .74, haut, lis(-.9, .8, n.y));
  // la nuit, ce sont les rampes au-dessus de la piste qui éclairent la tôle
  c += vec3(1., .88, .74) * uNuit * (.46 + .34 * n.y);
  return c + uAstre * uLum * .10 * max(dot(n, uDir) + .45, 0.);
}`

/** Remplace l'environnement de three : tout matériau physique reçoit notre ciel au lieu d'une image. */
export const ENV = /* glsl */`
varying float vAo; varying vec3 vMonde;
${CIEL}
vec3 versMonde(vec3 v) { return normalize((vec4(v, 0.) * viewMatrix).xyz); }
vec3 getIBLIrradiance(const in vec3 n) { return PI * diffus(versMonde(n)) * vAo; }
vec3 getIBLRadiance(const in vec3 v, const in vec3 n, const in float r) {
  vec3 d = versMonde(normalize(mix(reflect(-v, n), n, r * r * r * r)));
  return ciel(vMonde, d, r) * mix(vAo, 1., .25 * (1. - r));
}`
