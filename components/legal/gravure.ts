/** Lettres creusées au ciseau : on calcule la distance au bord de chaque lettre, le shader en fait une entaille en V éclairée de côté. */

/** Distance euclidienne au premier pixel vide, en deux passes (Felzenszwalb). `plein` : 0 ou 1 par pixel. */
export function distances(plein: Uint8Array | Float32Array, l: number, h: number) {
  const INF = 1e12, D = Float64Array.from(plein, v => v ? INF : 0), n = Math.max(l, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
  const passe = (debut: number, pas: number, N: number) => {
    for (let q = 0; q < N; q++) f[q] = D[debut + q * pas]
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF
    for (let q = 1; q < N; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = INF }
    k = 0
    for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; D[debut + q * pas] = (q - v[k]) ** 2 + f[v[k]] }
  }
  for (let x = 0; x < l; x++) passe(x, l, h)
  for (let y = 0; y < h; y++) passe(y * l, 1, l)
  return D.map(Math.sqrt)
}

export const FRAG = /* glsl */ `
uniform vec2 uTaille;uniform vec3 uLum;uniform float uForce,uAssise;uniform sampler2D uTexte;uniform vec3 uPierre,uPeinture,uAmbiance,uFeu;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*bruit(p);p=p*2.03+7.1;a*=.5;}return s;}
/* gros relief, en pixels : joints entre les blocs et lettres en creux. Il porte ombre, donc il est relu dix fois : pas de grain ici. */
float relief(vec2 p){
  float rang=floor(p.y/uAssise),L=uAssise*2.35,x=p.x+L*(.5*mod(rang,2.)+.23*hs(vec2(rang,3.)));
  vec2 b=vec2(mod(x,L),mod(p.y,uAssise));float bord=min(min(b.x,L-b.x),min(b.y,uAssise-b.y));
  return smoothstep(0.,7.,bord)*6.+hs(vec2(floor(x/L),rang))*1.4-min(texture(uTexte,p/uTaille).r*64.,26.)*1.25;
}
/* grain et coups de taille */
float haut(vec2 p){return relief(p)+fbm(p*.018)*7.+bruit(p*.42)*.9+.5*sin((p.x*.42+p.y*.26)+4.*bruit(p*.03))*bruit(p*.02+3.);}
void main(){
  vec2 p=uv*uTaille;float h=haut(p);
  vec3 n=normalize(vec3(h-haut(p+vec2(1,0)),h-haut(p+vec2(0,1)),1.15));
  vec3 L=vec3(uLum.xy,uLum.z)-vec3(p,h);float r=length(L);L/=r;
  float att=uForce/(1.+pow(r/(uTaille.x*.75),2.)),ombre=1.,g=relief(p)+.6;
  for(int i=1;i<11;i++){vec3 s=vec3(p,g)+L*float(i)*3.2;ombre=min(ombre,1.-smoothstep(0.,5.,relief(s.xy)-s.z));}
  float dif=max(0.,dot(n,L))*mix(.2,1.,ombre),creux=texture(uTexte,uv).r*64.;
  /* les lapicides peignaient le creux des lettres ; la peinture a tenu au fond, elle s'est usée au bord */
  float peint=smoothstep(.3,2.2,creux-1.4*bruit(p*.11))*(.86+.14*bruit(p*.5));
  vec3 base=mix(uPierre*(.94+.1*bruit(p*.006)),uPeinture,peint);
  vec3 c=base*(uAmbiance+uFeu*dif*att);
  /* sous la lampe, la pierre pâlit sans jamais devenir blanche */
  o=vec4(min(c,.7)+.2*(1.-exp(-max(c-.7,0.)/.3)),1.);
}`
