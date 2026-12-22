/** L'étang vu du ciel : un damier de pierre noyé, les assises de la tour, l'eau qui les déforme, puis la tour elle-même, calculée rayon par rayon.
 *  Unités : `q` en pixels d'écran depuis le centre, `w` en rayons de tour. L'axe y descend. */
export const FRAG = /* glsl */ `
uniform sampler2D onde, silhouette;
uniform vec2 css, grille, centre, main_;
uniform float R, t, leve, pose, trait;
uniform vec4 assises[8], goutte, zones[2];
const vec2 L2=vec2(-.62,-.785);const vec3 L3=vec3(-.5,-.62,.72);const float H=9.;const float TOP=2.45;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float grain(vec2 p){return br(p)*.55+br(p*2.3+7.)*.3+br(p*5.1+3.)*.15;}
float caus(vec2 p){float c=0.;mat2 m=mat2(.8,-.6,.6,.8);for(int i=0;i<3;i++){p=m*p*1.35+vec2(t*.10,-t*.07);vec2 q=p+vec2(sin(p.y*1.3+t*.45),cos(p.x*1.2-t*.35));c+=pow(1.-abs(sin(q.x)*cos(q.y)),7.);}return c/3.;}
float octo(vec2 p){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.7071);}
float tour(vec3 p){
  p.z+=(1.-leve)*(TOP+.1);
  float o=octo(p.xy),l=length(p.xy);
  float fut=max(o-.76-.16*smoothstep(.7,0.,p.z),p.z-1.7);
  float cour=max(o-mix(.76,1.,clamp((p.z-1.2)/.35,0.,1.)),max(p.z-TOP,1.2-p.z));
  float b=mod(atan(p.y,p.x),.7854)-.3927;
  cour=max(cour,-max(abs(l*sin(b))-.125,2.02-p.z));
  float d=min(fut,cour);
  d=max(d,-max(o-.70,1.62-p.z));
  return d;}
vec3 surface(vec2 w,vec2 g,out float om){
  // la tour est posée au milieu de sa case
  vec2 s=w/2.6+.5,e=vec2(1.4/(R*2.6)),a=abs(fract(s*.5)-.5)-.25;a=clamp(a/e+.5,0.,1.)*2.-1.;
  float dam=a.x*a.y*.5+.5,gr=grain(w*5.);vec2 j=min(fract(s),1.-fract(s));
  // le damier ne s'affirme que lorsque la tour s'y dresse : sous le texte, il se devine
  dam=mix(.5+(dam-.5)*.34,dam,leve);vec3 c=mix(vec3(.026,.092,.083),vec3(.066,.196,.174),dam)*(.72+.56*gr);
  c*=1.-mix(.16,.45,leve)*smoothstep(.010,.002,min(j.x,j.y));
  // l'ombre de la tour : la silhouette de la marque
  om=0.;
  if(pose>0.){vec2 d=-L2;float u=dot(w,d)/(4.5*pose),v=dot(w,vec2(-d.y,d.x))/2.1+.5;for(int k=-2;k<3;k++)om+=(u>0.&&u<1.)?texture(silhouette,vec2(v+float(k)*.012*u,u)).a*.2:0.;om*=.8;}
  float k=caus(w*1.5+g*3.);
  return c*(1.-om*.8)+vec3(.12,.27,.23)*k*(1.-om)*.5;}
void main(){
  vec2 u=vec2(uv.x,1.-uv.y),px=u*css,e=1./grille,q=px-centre;
  vec2 g=.5*vec2(texture(onde,u+vec2(e.x,0)).r-texture(onde,u-vec2(e.x,0)).r,texture(onde,u+vec2(0,e.y)).r-texture(onde,u-vec2(0,e.y)).r);
  vec2 a=px*.012;g+=.011*vec2(cos(a.x*.9+t*.8+sin(a.y*1.3-t*.5)*1.4),cos(a.y*1.1-t*.7+sin(a.x*.8+t*.4)*1.5));
  vec2 w=(q+g*120.)/R;float om;
  vec3 c=surface(w,g,om);
  float z=0.,texte=0.;for(int i=0;i<2;i++){vec2 d=max(zones[i].xy-px,px-zones[i].zw);float x=max(d.x,d.y);z=max(z,smoothstep(46.,0.,x));texte=max(texte,smoothstep(22.,2.,x));}
  // les assises, incrustées dans le fond comme un filet de cuivre
  float l=length(w),oc=octo(w),lum=dot(w/max(l,1e-3),L2);
  for(int i=0;i<8;i++){vec4 A=assises[i];A.y*=1.-.85*texte;if(A.y<.01)continue;
    float d=(mix(l,oc,A.z)-A.x)*R,m=smoothstep(trait+.8,trait-.7,abs(d));
    vec3 cu=mix(vec3(.42,.19,.10),vec3(.95,.63,.46),.5+.5*lum*sign(d));
    c=mix(c,cu*(1.-om*.6),m*A.y);c*=1.-.4*A.y*smoothstep(7.,0.,abs(d-4.))*(1.-m);}
  // la surface : un versant prend la lumière, l'autre la perd
  float pente=dot(g,L2);
  c*=1.-clamp(-pente*3.2,0.,.62);c+=vec3(.30,.55,.47)*max(pente,0.)*1.5+vec3(.9,1.,.95)*pow(clamp(pente*3.6,0.,1.),4.)*.55*(1.-om*.7);
  float ecume=smoothstep(1.30,.98,octo(w))*smoothstep(.80,1.,octo(w))*leve;c+=vec3(.35,.55,.48)*ecume*(.25+.6*br(w*9.+t*.6));

  // la tour, vue d'une caméra à l'aplomb de l'écran
  vec2 cam=(css*.5-centre)/R+main_*.5,sol=q/R,pen=-cam*TOP/(H-TOP);float s=clamp(dot(sol,pen)/max(dot(pen,pen),1e-4),0.,1.);
  if(leve>.002&&distance(sol,pen*s)<1.75){
    vec3 ro=vec3(cam,H),rd=normalize(vec3(sol,0.)-ro);float k=(H-TOP)/-rd.z,d=1.;vec3 p=ro;
    for(int i=0;i<64;i++){p=ro+rd*k;d=tour(p);if(d<.002||p.z<0.)break;k+=d*.82;}
    if(p.z>.0&&d<.02){
      vec2 h=vec2(.004,-.004);vec3 n=normalize(h.xyy*tour(p+h.xyy)+h.yyx*tour(p+h.yyx)+h.yxy*tour(p+h.yxy)+h.xxx*tour(p+h.xxx)),L=normalize(L3);
      float z=p.z+(1.-leve)*(TOP+.1),ombre=1.,f=.05;
      for(int i=0;i<18;i++){float x=tour(p+n*.01+L*f);ombre=min(ombre,9.*x/f);f+=clamp(x,.03,.16);if(ombre<.01)break;}ombre=clamp(ombre,0.,1.);
      float pat=smoothstep(.42,.72,grain(p.xy*3.+p.z*2.)+.22*smoothstep(1.6,.2,z)),dif=max(dot(n,L),0.)*ombre,sp=pow(max(dot(reflect(rd,n),L),0.),22.)*ombre;
      vec3 m=mix(vec3(.80,.44,.29),vec3(.30,.56,.48),pat*.75)*(.8+.4*grain(p.xy*14.))*(1.-.6*smoothstep(.022,.010,abs(octo(p.xy)-.86))*step(.8,n.z));
      vec3 t3=m*(vec3(.16,.24,.23)+vec3(1.12,1.02,.90)*dif)+vec3(1.,.82,.66)*sp*.55+m*vec3(.10,.22,.20)*max(-n.x,0.);
      if(z<1.66&&octo(p.xy)<.71){float r=caus(p.xy*3.2+4.);t3=vec3(.05,.17,.15)+vec3(.25,.48,.41)*r*.6+vec3(.5,.7,.62)*pow(r,3.)*(.3+.7*ombre);}
      c=t3*smoothstep(-.02,.22,p.z);}
  }
  // sous un texte, l'eau reste assez sombre pour qu'on le lise
  float y=dot(c,vec3(.2126,.7152,.0722));c*=mix(1.,min(1.,.235/max(y,1e-3)),z);
  // la goutte qui tombe, vue par-dessus
  if(goutte.w>0.){vec2 v=(px-goutte.xy)/goutte.z;float r=length(v);c*=1.-.35*smoothstep(1.7,.6,length((px-goutte.xy)/goutte.z-vec2(.5,.6)));
    vec3 b=mix(c*1.7+.05,vec3(.75,.92,.86),pow(clamp(r,0.,1.),5.)*.8);b+=smoothstep(.26,.10,length(v-L2*.48))+vec3(.5,.7,.6)*smoothstep(.5,0.,length(v+L2*.55))*.6;c=mix(c,b,smoothstep(1.,1.-2./goutte.z,r)*goutte.w);}
  o=vec4(c+(hs(px+fract(t))-.5)*.012,1.);}`
