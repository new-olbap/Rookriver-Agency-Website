/** Mètres partout : x vers la droite, y vers le bord du fond, z vers le haut, eau au repos en z = 0. */
const TETE = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
const vec2 DEMI=vec2(1.6,1.);const float BORD=.11;const float INDICE=1.333;
`
export const PLEIN = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`

/** contour d'une feuille de hêtre, pointe vers +x ; négatif dedans */
const FEUILLE = `
uniform vec4 uFeuille;
vec2 versFeuille(vec2 p){p-=uFeuille.xy;float c=cos(uFeuille.z),s=sin(uFeuille.z);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y)/uFeuille.w;}
float feuille(vec2 q){
  q.y+=.1*q.x*q.x-.03;float x=clamp(q.x*.5+.5,0.,1.),l=.6*pow(x,.62)*pow(1.-x,.78)*1.75;l*=1.+.035*sin(x*62.);
  float d=max(abs(q.y)-l,abs(q.x)-1.)*.82,tige=max(abs(q.y+.05*sin((q.x+1.)*4.))-.016,abs(q.x+1.16)-.24);
  return min(d,tige)*uFeuille.w;}
`

/** quatre bruits qui se répètent sans couture, calculés une fois : nuages, grain, fissures, traînées */
/** ombre d'un arbre hors champ, au fond à gauche : 1 en plein soleil ; flou large parce que les branches sont loin */
const ARBRE = `
uniform float uT;
float arbre(sampler2D b,vec2 p){
  vec2 v=.018*vec2(sin(uT*.7+p.y),cos(uT*.53+p.x));float bord=dot(p-vec2(-1.75,1.35),vec2(-.62,.78));vec2 q=(p+v)*mat2(.8,.6,-.6,.8);
  float n=textureLod(b,q*vec2(.21,.33)+.13,2.4).r*.62+textureLod(b,q*vec2(.62,.95)+v*.6,2.2).r*.38;
  return 1.-.72*smoothstep(.46,.60,n+clamp(bord*.3,-.6,.14));}
`

export const BRUIT = TETE + `in vec2 uv;out vec4 o;
float h(vec2 p,float n){p=mod(p,n);vec3 q=fract(vec3(p.xyx)*.1031+n*.0137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float b(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,n),h(i+vec2(1,0),n),f.x),mix(h(i+vec2(0,1),n),h(i+1.,n),f.x),f.y);}
float fbm(vec2 u,float n){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*b(u*n,n);a*=.5;n*=2.;}return s;}
void main(){
  vec2 w=uv+.05*vec2(fbm(uv,5.)-.5,fbm(uv+.37,5.)-.5),g=w*5.,i0=floor(g);float d1=9.,d2=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i0+vec2(x,y),q=c+.15+.7*vec2(h(c,5.),h(c+17.,5.))-g;float d=length(q);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
  o=vec4(fbm(uv,4.),.5*b(uv*128.,128.)+.5*b(uv*256.,256.),d2-d1,fbm(uv*vec2(1,4)+vec2(0,.1*fbm(uv,3.)),6.));}`

/** équation d'onde amortie : hauteur et vitesse ; les bords renvoient les vagues */
export const ONDE = TETE + `uniform sampler2D uOnde;uniform vec4 uTouche[4];uniform vec2 uForce[4];uniform float uPas;in vec2 uv;out vec4 o;
vec2 e(ivec2 p){return texelFetch(uOnde,clamp(p,ivec2(0),textureSize(uOnde,0)-1),0).xy;}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);vec2 c=e(p),l=e(p+ivec2(1,0))+e(p-ivec2(1,0))+e(p+ivec2(0,1))+e(p-ivec2(0,1))-4.*c;float dx=2.*DEMI.x/float(textureSize(uOnde,0).x);
  c.y+=uPas*.25/dx/dx*l.x+.06*l.y;c.y*=exp(-1.8*uPas);c.x=c.x*(1.-.35*uPas)+uPas*c.y;
  vec2 m=(uv*2.-1.)*DEMI;
  // une touche déplace l'eau sans en ajouter : le creux et son bourrelet s'annulent
  for(int i=0;i<4;i++){if(uForce[i].x==0.)continue;vec2 a=uTouche[i].xy,b=uTouche[i].zw-a,q=m-a-b*clamp(dot(m-a,b)/max(dot(b,b),1e-8),0.,1.);float r=dot(q,q)/(2.*uForce[i].y*uForce[i].y);c.x-=uForce[i].x*(1.-r)*exp(-r);}
  o=vec4(c,0,1);}`

/** surface totale = forme calculée + vagues du visiteur + vent + ménisque de la feuille ; hauteur et pentes */
export const SURFACE = TETE + FEUILLE + `uniform sampler2D uOnde,uLentille;uniform vec4 uVent[14];uniform float uT;in vec2 uv;out vec4 o;
float e(ivec2 p){return texelFetch(uOnde,clamp(p,ivec2(0),textureSize(uOnde,0)-1),0).x;}
vec3 onde(){vec2 t=vec2(textureSize(uOnde,0)),p=uv*t-.5,f=fract(p);ivec2 i=ivec2(floor(p));float a=e(i),b=e(i+ivec2(1,0)),c=e(i+ivec2(0,1)),d=e(i+1);vec2 k=t/(2.*DEMI);
  float g=e(i-ivec2(1,0)),g2=e(i+ivec2(-1,1)),r=e(i+ivec2(2,0)),r2=e(i+ivec2(2,1)),s=e(i-ivec2(0,1)),s2=e(i+ivec2(1,-1)),n=e(i+ivec2(0,2)),n2=e(i+ivec2(1,2));
  return vec3(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),.5*k.x*mix(mix(b-g,r-a,f.x),mix(d-g2,r2-c,f.x),f.y),.5*k.y*mix(mix(c-s,d-s2,f.x),mix(n-a,n2-b,f.x),f.y));}
void main(){
  // quatre lectures suffisent pour une spline : pas de facettes dans la lumière
  vec2 t=vec2(textureSize(uLentille,0)),p=uv*t-.5,i=floor(p)+.5,f=p-floor(p);vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=2./3.-.5*f*f*(2.-f),w3=f*f*f/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(i-1.+w1/g0)/t,b=(i+1.+w3/g1)/t;
  vec3 s=(texture(uLentille,a).xyz*g0.x+texture(uLentille,vec2(b.x,a.y)).xyz*g1.x)*g0.y+(texture(uLentille,vec2(a.x,b.y)).xyz*g0.x+texture(uLentille,b).xyz*g1.x)*g1.y;
  s+=onde();vec2 m=(uv*2.-1.)*DEMI;
  for(int i=0;i<14;i++){vec4 v=uVent[i];float k=length(v.xy),a=dot(v.xy,m)-v.w*uT+float(i)*2.4;s.x+=v.z/k*sin(a);s.yz+=v.z*v.xy/k*cos(a);}
  vec2 q=versFeuille(m);float d=feuille(q),z=-.0016*exp(-max(d,0.)/.016);s.x+=z;
  vec2 E=vec2(.004,0);vec2 gr=vec2(feuille(versFeuille(m+E))-d,feuille(versFeuille(m+E.yx))-d)/.004;s.yz+=d>0.?-z/.016*gr:vec2(0);
  o=vec4(s,1);}`

/** Une grille de rayons, trois fois (rouge, vert, bleu : l'eau ne plie pas les trois autant), posée là où elle arrive au fond. */
export const RAYONS_V = TETE + `uniform sampler2D uSurface;uniform ivec2 uGrille;uniform vec3 uSoleil;uniform vec4 uCadre;uniform float uProfondeur;out vec2 depart;flat out vec3 teinte;out float passe;
void main(){
  ivec2 g=ivec2(gl_VertexID%(uGrille.x+1),gl_VertexID/(uGrille.x+1));vec2 u=vec2(g)/vec2(uGrille);vec3 s=textureLod(uSurface,u,0.).xyz,n=normalize(vec3(-s.yz,1));
  // dispersion réelle de l'eau, doublée pour qu'elle se voie
  float i=gl_InstanceID==0?1.325:gl_InstanceID==1?INDICE:1.341,c=max(0.,-dot(uSoleil,n));
  vec3 r=refract(uSoleil,n,1./i);depart=(u*2.-1.)*DEMI;vec2 a=depart+r.xy/-r.z*(uProfondeur+s.x);
  teinte=vec3(gl_InstanceID==0,gl_InstanceID==1,gl_InstanceID==2);passe=(1.-.02-.98*pow(1.-c,5.))*c/n.z;gl_Position=vec4((a-uCadre.xy)/uCadre.zw,0,1);}`
/** Intensité d'un triangle = sa surface au départ / sa surface à l'arrivée : la lumière se conserve. */
export const RAYONS_F = TETE + FEUILLE + ARBRE + `uniform sampler2D uBruit;uniform vec3 uSoleil;uniform float uMaille;in vec2 depart;flat in vec3 teinte;in float passe;out vec4 o;
void main(){
  vec2 a=dFdx(depart),b=dFdy(depart);float i=min(abs(a.x*b.y-a.y*b.x)/uMaille,40.);
  vec2 q=abs(depart-uSoleil.xy/-uSoleil.z*BORD)-DEMI;float libre=smoothstep(.004,-.004,max(q.x,q.y)),d=feuille(versFeuille(depart));
  o=vec4(teinte*i*passe*libre*arbre(uBruit,depart)*mix(.05,1.,smoothstep(-.002,.002,d)),1);}`
/** le soleil n'est pas un point : son disque adoucit la lumière d'autant plus que l'eau est profonde */
export const DISQUE = TETE + `uniform sampler2D uLumiere;uniform vec2 uRayon;in vec2 uv;out vec4 o;
void main(){vec3 s=vec3(0);float p=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 d=vec2(i,j);float w=exp(-dot(d,d)*.42);s+=w*texture(uLumiere,uv+d*uRayon).rgb;p+=w;}o=vec4(s/p,1);}`

export const SCENE = TETE + FEUILLE + ARBRE + `
uniform sampler2D uSurface,uLumiere,uBruit,uLentille;uniform vec2 uTaille,uDecal;uniform vec3 uCam,uDroite,uHaut,uAvant,uSoleil,uPierre,uAccent;uniform vec4 uCadre;uniform float uTan,uProfondeur,uSol,uGrain,uRides;
out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 br(vec2 p){return texture(uBruit,p);}
float rect(vec2 p,vec2 d){vec2 q=abs(p)-d;return max(q.x,q.y);}
vec3 lum(vec2 p,float n){return textureLod(uLumiere,(p-uCadre.xy)/uCadre.zw*.5+.5,n).rgb;}
vec3 cielDe(vec3 r){float a=clamp(r.z,0.,1.);vec3 c=mix(vec3(.86,.95,.93),vec3(.24,.46,.52),pow(a,.7));vec2 q=r.xy/(r.z+.25);
  float n=textureLod(uBruit,q*.3+uT*.0012,2.).r;c=mix(c*.6,vec3(1.2,1.34,1.34),smoothstep(.34,.70,n));return c;}

/* le fond : p en mètres dans le plan de la paroi, l = largeur d'un point d'écran en mètres */
vec3 sol(vec2 p,float l,out vec2 pente){
  vec4 a=br(p*.33),b=br(p*1.7+.31);pente=vec2(0);
  if(uSol<.5){ // enduit de chaux passé à la taloche
    float t=br(vec2(p.x*.5+.1*a.r,p.y*.9)*.8).a;vec3 c=mix(vec3(.60,.62,.56),vec3(.44,.49,.44),smoothstep(.35,.7,a.r)*.6+.4*smoothstep(.4,.65,t));
    c*=.93+.14*b.g;pente=(vec2(br(p*1.7+.314).r,br(p*1.7+vec2(.31,.314)).r)-b.r)*3.;return c;}
  if(uSol<1.5){ // petits carreaux émaillés
    const float T=.1;vec2 q=p/T,i=floor(q),f=abs(fract(q)-.5);float d=(.5-max(f.x,f.y))*T,j=smoothstep(.0018-l*.7,.0032+l*.7,d);
    float r=h1(i+.5),r2=h1(i+91.5);vec3 c=mix(vec3(.42,.66,.56),vec3(.22,.50,.43),r);c=mix(c,vec3(.72,.80,.72),step(.86,r2));c=mix(c,vec3(.12,.34,.29),step(r2,.07));
    c*=.94+.12*b.r;pente=(vec2(r,r2)-.5)*.10*j;pente+=j*smoothstep(.012,.003,d)*sign(fract(q)-.5)*vec2(f.x>f.y,f.y>=f.x)*.35;return mix(vec3(.66,.67,.61)*(.8+.3*b.g),c,j);}
  // ardoise fendue
  vec2 q=p/vec2(.62,.41);q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=(.5-abs(fract(q)-.5))*vec2(.62,.41);float d=min(f.x,f.y),j=smoothstep(.002-l*.6,.005+l*.6,d),r=h1(i+3.5);
  vec2 k=r>.5?p:p.yx;float s=br(vec2(k.x*.3+r,k.y*1.3)).a,s2=br(vec2(k.x*.3+r+.004,k.y*1.3+.004)).a;vec3 c=mix(vec3(.18,.225,.225),vec3(.33,.36,.335),s*.9+.3*(r-.5));c=mix(c,vec3(.30,.25,.19),smoothstep(.55,.72,a.r)*.5);
  c*=.85+.3*b.g;pente=vec2(s2-s)*2.5*j;return mix(vec3(.07,.085,.08),c,j);}

/* pierre de la margelle et du dallage */
vec3 pierre(vec2 p,float graine){vec4 a=br(p*.42+graine*.37),b=br(p*2.3+graine);float n=.80+.36*(a.r-.2)*.8+.10*(graine-.5);vec3 c=uPierre*n*mix(vec3(1),vec3(1.03,.985,.92),graine);
  c*=1.-.2*smoothstep(.62,.74,br(p*vec2(1.1,2.4)+graine).a)*smoothstep(.4,.6,b.r);c*=1.-.07*smoothstep(.42,.66,b.a);c*=.93+.15*br(p*3.1).g;return c;}

vec3 eclairer(vec3 c,vec3 n,float ombre,float ao,vec2 g,vec3 S,float so,vec3 ci){
  vec2 e=vec2(.0025,0);float b=br(g*1.3).r;n=normalize(n+vec3(-(br(g*1.3+e).r-b),-(br(g*1.3+e.yx).r-b),0)*2.2);
  return c*(so*ombre*arbre(uBruit,g)*max(0.,dot(n,-S))*vec3(1.,.965,.89)+ci*ao*(.75+.25*n.z));}

/* tout ce qui entoure l'eau ; chaque arête est mélangée sur un point d'écran */
vec3 dehors(vec3 ro,vec3 rd,vec3 g,float sd,float l,vec3 S,float so,vec3 ci){
  const float M=.3,MARCHE=.045;float loin=smoothstep(M-l*.8,M+l*.8,sd);vec2 q=abs(g.xy)-DEMI;vec3 r=vec3(0);
  if(loin<1.){
    bool longue=q.y>q.x;float u=longue?g.x:g.y,k=floor(u/.8+.5*float(longue)),j=(.5-abs(u/.8+.5*float(longue)-k-.5))*.8,gr=h1(vec2(k+7.,longue?1.+sign(g.y):5.+sign(g.x)));vec2 dir=longue?vec2(0,sign(g.y)):vec2(sign(g.x),0);
    if(min(q.x,q.y)>0.){j=abs(q.x-q.y)*.707;gr=h1(vec2(longue?1.:0.,3.+sign(g.x)+2.*sign(g.y)));dir=normalize(q)*sign(g.xy);} // angle coupé d'onglet
    vec3 c=pierre(g.xy,gr)*mix(.42,1.,smoothstep(.0022-l*.7,.004+l*.7,j)),n=normalize(vec3(dir*(smoothstep(M-.02,M,sd)*.75-smoothstep(.028,.0,sd)*1.1),1));
    c*=mix(vec3(1),vec3(.62,.66,.65),smoothstep(.11,.03,sd+(br(g.xy*.9).r-.45)*.34)*.75);
    r=(1.-loin)*eclairer(c,n,1.,1.,g.xy,S,so,ci);}
  if(loin>0.){
    vec3 g2=ro+rd*((BORD-MARCHE-ro.z)/rd.z);float s2=rect(g2.xy,DEMI),d=smoothstep(M-l*.8,M+l*.8,s2);vec3 c=vec3(0);
    if(d<1.)c=(1.-d)*eclairer(pierre(vec2(g2.x,g2.y*.2+4.),.4)*.9,normalize(vec3(0,-1,.12)),1.,.8,g2.xy,S,so,ci); // la tranche de la margelle, côté spectateur
    if(d>0.){
      vec2 t=(g2.xy+vec2(.21,.13))/vec2(1.12,.72);t.x+=.37*mod(floor(t.y),2.)+.11*floor(t.y);vec2 i=floor(t),f=(.5-abs(fract(t)-.5))*vec2(1.12,.72);float gr=h1(i+11.5),jo=smoothstep(.003-l*.7,.008+l*.7,min(f.x,f.y)+.004*(br(g2.xy*2.).r-.5));
      vec3 mousse=mix(uPierre*.42,uAccent*.8+.05,smoothstep(.4,.6,br(g2.xy*.6).r)*.6),p=mix(mousse,pierre(g2.xy+gr*3.,gr)*.89,jo);
      c+=d*eclairer(p,vec3(0,0,1),smoothstep(-.004,.006,rect(g2.xy-S.xy/-S.z*MARCHE,DEMI)-M),mix(.62,1.,smoothstep(0.,.09,s2-M)),g2.xy,S,so,ci);}
    r+=loin*c;}
  return r;}

vec3 mur(vec3 q,vec3 n,vec3 S,float so,vec3 ci,float l){ // bord de pierre au-dessus de l'eau
  vec2 p=abs(n.x)>.5?q.yz:q.xz;vec3 c=pierre(p*vec2(1,1.4)+9.,h1(vec2(floor(p.x/.8+.5*abs(n.y)),n.x*3.+n.y)));float mouille=smoothstep(.045,.02,q.z+.02*br(p*.8).r);c*=mix(vec3(1),vec3(.42,.48,.45),mouille);
  // l'eau renvoie un peu de soleil sous la margelle
  float r=max(0.,dot(n,-S));vec3 e=lum(q.xy+n.xy*(.08+q.z*2.)-S.xy/S.z*.2,2.5);return c*(so*r*vec3(1.,.965,.89)+ci*.55+.16*so*e*(1.-q.z/BORD*.6));}

vec3 eau(vec3 ro,vec3 rd,vec3 S,float so,vec3 ci,float l){
  vec3 p=ro+rd*(-ro.z/rd.z);p.xy=clamp(p.xy,-DEMI,DEMI);vec2 u=p.xy/DEMI*.5+.5;vec4 s=texture(uSurface,u);
  p+=rd*((s.x-p.z)/rd.z);u=clamp(p.xy,-DEMI,DEMI)/DEMI*.5+.5;s=texture(uSurface,u);
  // le regard ne subit que la moitié des pentes calculées : la lumière, elle, les suit toutes
  s.yz-=.5*texture(uLentille,u).yz;
  vec3 n=normalize(vec3(-s.yz,1)),r=refract(rd,n,1./INDICE),R=refract(S,vec3(0,0,1),1./INDICE);
  float t=(uProfondeur+s.x)/-r.z;vec2 m=(sign(r.xy)*DEMI-p.xy)/(abs(r.xy)+1e-5)*sign(r.xy);float w=min(m.x,m.y);
  vec3 q,N,e;vec2 a,pe;float ao;vec2 dm=DEMI-abs((p+r*min(t,w)).xy);
  if(t<w){q=p+r*t;N=vec3(0,0,1);a=q.xy;e=lum(q.xy,0.);float d=min(dm.x,dm.y);ao=.45+.55*smoothstep(0.,.32,d);}
  else{q=p+r*w;bool x=m.x<m.y;N=x?vec3(-sign(r.x),0,0):vec3(0,-sign(r.y),0);a=x?vec2(q.y,q.z):vec2(q.x,q.z);float haut=q.z+uProfondeur;
    e=lum(q.xy+R.xy/-R.z*haut,0.)*max(0.,dot(R,-N))/-R.z;ao=(.4+.6*smoothstep(0.,.3,haut))*(.72+.28*smoothstep(0.,.3,x?DEMI.y-abs(q.y):DEMI.x-abs(q.x)));}
  vec3 al=sol(a,l,pe);float rel=1.+clamp(dot(pe,R.xy)*-2.,-.4,.4);
  vec3 rebond=lum(q.xy*.86,6.)*.5+lum(q.xy*.6,8.)*.5;
  vec3 c=al*(so*e*rel*.78*vec3(1.,.95,.86)+ao*(ci*.42+so*rebond*.13));
  float chemin=min(t,w)+(q.z<0.?-q.z:0.)/-R.z;vec3 ab=exp(-chemin*vec3(.38,.07,.10));c*=ab;
  c+=vec3(.016,.092,.09)*(so*.5+ci)*(1.-exp(-min(t,w)*.55)); // l'eau elle-même diffuse un peu de lumière
  c=.42*pow(c/.42,vec3(1.28)); // l'œil, posé sur le bassin, creuse les ombres de l'eau et laisse éclater la lumière
  // reflets
  vec2 mi=(textureLod(uBruit,p.xy*1.1+uT*.013,1.5).ra-textureLod(uBruit,p.xy*1.1+.13-uT*.011,1.5).ar)*uRides;vec3 nr=normalize(vec3(-s.yz-mi,1)),v=-rd;float cv=max(.05,dot(v,nr)),F=.025+.975*pow(1.-cv,5.);
  vec3 rr=reflect(rd,nr);rr.z=abs(rr.z);vec2 mr=(sign(rr.xy)*DEMI-p.xy)/(abs(rr.xy)+1e-5)*sign(rr.xy);float zr=rr.z*min(mr.x,mr.y);
  vec3 ref=mix(uPierre*(ci*.5+so*.12),cielDe(rr),smoothstep(BORD-.02,BORD+.02,zr));c=mix(c,ref*1.8,min(1.,F*1.6));
  vec3 H=normalize(v-S);vec2 dh=s.yz+mi*3.2+H.xy/H.z;float sg=.013+l*2.;c+=so*F*arbre(uBruit,p.xy)*vec3(1.,.96,.88)*min(40.,exp(-dot(dh,dh)/(2.*sg*sg))/(6.283*sg*sg)*.3);
  // la feuille flotte sur la surface, à peine relevée au bord
  vec2 f=versFeuille(p.xy);float d=feuille(f);
  if(d<l*2.){float x=f.x*.5+.5,y=f.y+.1*f.x*f.x-.03,ner=abs(fract((f.x-abs(y)*.9)*5.5)-.5),nv=smoothstep(.09,.02,abs(ner-.0)*.9)*smoothstep(.0,.1,abs(y));vec4 ta=br(f*.3+.2);
    vec3 cf=mix(vec3(.50,.20,.075),vec3(.62,.36,.12),smoothstep(.3,.7,ta.r+.3*(x-.5)));cf=mix(cf,vec3(.24,.10,.05),smoothstep(.55,.75,ta.a)*.6);cf=mix(cf,vec3(.70,.47,.24),max(smoothstep(.028,.008,abs(y)),nv*.55));cf*=.9+.2*ta.g;
    vec3 nf=normalize(vec3(-s.yz-vec2(-sin(uFeuille.z),cos(uFeuille.z))*(clamp(y*1.1,-.4,.4)+(ner-.25)*.35),1));float sp=pow(max(0.,dot(nf,H)),60.)*.5;
    cf=cf*(so*max(0.,dot(nf,-S))*vec3(1.,.96,.88)+ci)+sp*so*.3;c=mix(c,cf,smoothstep(l*.7,-l*.7,d));}
  return c;}

void main(){
  vec2 e=(gl_FragCoord.xy*2.-uTaille)/uTaille.y-uDecal;vec3 rd=normalize(uAvant+uTan*(e.x*uDroite+e.y*uHaut)),ro=uCam;
  vec3 S=uSoleil;float el=-S.z,l=2.*uTan*length(ro)/uTaille.y;
  // soleil bas : lumière plus dorée, un peu moins forte ; l'œil s'y habitue
  float so=mix(1.15,1.02,el)/mix(.62,1.,el);vec3 ci=vec3(.27,.34,.35);
  vec3 g=ro+rd*((BORD-ro.z)/rd.z);float sd=rect(g.xy,DEMI),a=l*1.2,dans=smoothstep(a*.5,-a*.5,sd);vec3 c=vec3(0);
  if(dans<1.)c=dehors(ro,rd,g,max(sd,0.),l,S,so,ci);
  if(dans>0.){
    vec2 m=(sign(rd.xy)*DEMI-ro.xy)/rd.xy;float t=min(m.x,m.y);bool x=m.x<m.y;vec3 q=ro+rd*t,n=x?vec3(-sign(rd.x),0,0):vec3(0,-sign(rd.y),0);float mu=smoothstep(-a*.4,a*.4,q.z);vec3 i=vec3(0);
    if(mu<1.)i=eau(ro,rd,S,so,ci,l);if(mu>0.)i=mix(i,mur(q,n,S,so,ci,l),mu);c=mix(c,i,dans);}
  c*=mix(vec3(1.06,.97,.84),vec3(1),smoothstep(.4,.95,el));
  c=1.-exp(-c*1.55);float cl=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(1.,.985,.94)*max(cl,max(c.r,max(c.g,c.b))*.97),smoothstep(.55,.95,cl)*.75);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);
  o=vec4(c+(h1(gl_FragCoord.xy+uGrain)+h1(gl_FragCoord.yx+uGrain+71.)-1.)*.012,1);}`
