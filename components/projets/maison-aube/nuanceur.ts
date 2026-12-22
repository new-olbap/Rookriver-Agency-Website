/** La lumière s'additionne : chaque rendu ne contient qu'une source, on les teinte et on les additionne ici, puis on développe la photo.
 *  « plan » : rouge = opacité (la vitre est vide), vert = proximité, pour la parallaxe. */
export const nuanceur = `
uniform sampler2D est, ouest, lampe, bougie, sa, sb, plan;
uniform float part, kl, kb, pose, t, nuit;
uniform vec2 par, flamme;
uniform vec3 cs, ce, co, haut, bas;
vec3 L(sampler2D s, vec2 p, float e) { return pow(texture(s, p).rgb, vec3(2.2)) * e; }
float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
vec3 dehors(vec2 p) {
  p.x += par.x * 3.; float x = p.x * 6.;
  vec3 c = mix(bas, haut, smoothstep(.74, 1.02, p.y));
  float a = .80 + .018 * sin(x * 1.3 + 1.) + .010 * sin(x * 3.1), b = .755 + .022 * sin(x * .9 + 3.6) + .009 * sin(x * 4.3 + 1.);
  c = mix(c, mix(bas, haut, .35) * vec3(.62, .66, .8), 1. - smoothstep(a - .022, a + .022, p.y));
  c = mix(c, mix(bas, haut, .5) * vec3(.3, .37, .46), 1. - smoothstep(b - .026, b + .026, p.y));
  if (nuit > .01) for (float i = 0.; i < 14.; i++) {
    vec2 q = vec2(h1(i + 3.), .715 + .07 * h1(i + 40.)), d = (p - q) * vec2(1.6, 1.); float r = .006 + .007 * h1(i + 9.);
    c += nuit * mix(vec3(1., .45, .14), vec3(1., .7, .4), h1(i)) * (.10 + .32 * h1(i + 77.)) * smoothstep(r, r * .72, length(d));
  }
  return c;
}
void main() {
  vec4 P = texture(plan, uv); vec2 p = uv + par * (texture(plan, uv + par * (P.g - .5)).g - .5); float fond = 1. - texture(plan, p).r;
  float souffle = 1. + .05 * sin(t * 9.) * sin(t * 3.7) + .035 * sin(t * 23.);
  vec3 c = ce * L(est, p, 1.8) + co * L(ouest, p, 1.8) + cs * mix(L(sa, p, .75), L(sb, p, .75), part)
    + kl * vec3(1.9, 1.02, .46) * L(lampe, p, 1.5) + kb * souffle * vec3(52., 25., 8.5) * L(bougie, p, .05);
  c += fond * dehors(p);
  vec2 d = (p - flamme) * vec2(1.6, 1.); c += kb * souffle * vec3(.16, .066, .016) * exp(-dot(d, d) * 420.);
  c = 1. - exp(-c * pose * 1.18);
  c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .28);
  o = vec4(c + (h1(dot(gl_FragCoord.xy, vec2(.0129, .0782))) - .5) / 160., 1.);
}`
