/** Une paroi de pierre et une rivière dans la même image. Le texte (rouge : taillé, vert : usé) est gravé d'un côté, noyé de l'autre. */
export const FRAG = /* glsl */ `
uniform sampler2D mot; uniform vec2 taille, ds, de, main_; uniform vec4 poli; uniform float t, b, axe, pages, encre; uniform float h[32]; uniform vec4 rides[6];
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
float bord(float s){float x=clamp(s,0.,1.)*31.;int i=int(min(x,30.));float f=x-float(i);return mix(h[i],h[i+1],f*f*(3.-2.*f));}
// appareil de pierre : assises inégales, joints serrés, traces d'outil. x : relief, y : numéro du bloc
vec2 mur(vec2 q){
  float P=.62,k=floor(q.y/P),y=q.y-k*P,co=.27+(rnd(vec2(k,9.))-.5)*.09,l=k*2.,c=co;if(y>co){y-=co;c=P-co;l+=1.;}
  float w=.62,x=q.x/w+rnd(vec2(l,3.))*.8+mod(l,2.)*.5,i=floor(x),f=x-i;
  float a=(rnd(vec2(i,l))-.5)*.62,z=1.+(rnd(vec2(i+1.,l))-.5)*.62;
  if(f<a){i-=1.;f+=1.;z=1.+a;a=(rnd(vec2(i,l))-.5)*.62;}else if(f>z){i+=1.;f-=1.;a=z-1.;z=1.+(rnd(vec2(i+1.,l))-.5)*.62;}
  float dx=min(f-a,z-f)*w,dy=min(y,c-y),e=min(min(dx,dy),(dx+dy)*.72-.003)-bruit(q*58.)*.0022,id=rnd(vec2(i*3.1,l*1.3));
  float o=id*3.14,r=dot(q,vec2(cos(o),sin(o)))+bruit(q*13.)*.02,outil=pow(abs(sin(r*150.)),3.)*bruit(q*vec2(21.,17.));
  float trou=smoothstep(.70,.86,bruit(q*47.))*smoothstep(.45,.75,bruit(q*8.+id*9.));
  float g=bruit(q*vec2(120.,150.))*.42+bruit(q*330.)*.30+outil*.62-trou*1.5+bruit(q*6.)*1.4;
  return vec2(smoothstep(0.,.0032,e)*(.72+id*.5)+smoothstep(.003,.0135,e)*.55+g*.15*smoothstep(0.,.014,e),id);}
float eau(vec2 p){
  float a=sin(p.x*4.1+t*.7+sin(p.y*3.3-t*.4)*1.3)*.5+sin(p.y*6.6-t*.9+p.x*2.3)*.32+sin((p.x+p.y)*10.4+t*1.3)*.15+sin(p.y*17.+p.x*7.-t*1.7)*.06;
  for(int i=0;i<6;i++){float d=distance(p,rides[i].xy)*2.,r=(t-rides[i].z)*1.1;a+=sin((d-r)*17.)*exp(-pow((d-r)*3.2,2.))*rides[i].w*exp(-(t-rides[i].z)*.9)*1.8;}
  return a;}
float caus(vec2 p){float c=0.;mat2 m=mat2(.8,-.6,.6,.8);p*=3.1;for(int i=0;i<3;i++){p=m*p*1.35+vec2(t*.13,-t*.09);vec2 q=p+vec2(sin(p.y*1.3+t*.5),cos(p.x*1.2-t*.4));c+=pow(1.-abs(sin(q.x)*cos(q.y)),7.);}return c/3.;}
void main(){
  float as=taille.x/taille.y;vec2 p=vec2(uv.x*as,1.-uv.y);
  float s=mix(p.y,uv.x,axe),d=mix(p.x-b*as,p.y-b,axe)-bord(s);
  float m=smoothstep(-.0015,.0015,d),prof=smoothstep(0.,.55,d);
  float e=.006,c=eau(p);vec2 g=vec2(eau(p+vec2(e,0))-c,eau(p+vec2(0,e))-c)/e;
  vec2 refr=g*.0016*(.35+prof)*m,q=p+vec2(0.,pages*mix(1.,.55,m))+refr*2.2;
  vec3 L=normalize(vec3(-.55+main_.x*.5,-.75-main_.y*.35,.85));
  float o1=.0013;vec2 M=mur(q);vec3 n=normalize(vec3((M.x-mur(q+vec2(o1,0)).x),(M.x-mur(q+vec2(0,o1)).x),.50));
  float lum=dot(n,L)/L.z;
  float sale=bruit(q*vec2(2.6,1.1)+7.)*bruit(q*vec2(15.,3.));
  vec3 pierre=mix(vec3(.900,.921,.904),vec3(.835,.868,.842),M.y)*mix(.52,1.05,clamp(lum*.66+.26,0.,1.2))*mix(.58,1.,smoothstep(.05,.8,M.x))*(1.-sale*.16);
  // sous un paragraphe, la pierre est poncée : aucun joint ne barre les mots
  vec2 bp=abs(p-poli.xy-poli.zw*.5)-poli.zw*.5;pierre=mix(pierre,vec3(.862,.890,.870),smoothstep(.06,.008,length(max(bp,0.)))*.84);
  // pied mouillé : la pierre fonce avant l'eau
  pierre*=mix(vec3(1.),vec3(.66,.76,.71),(1.-m)*smoothstep(-.045,-.004,d+bruit(q*26.)*.03));
  float k=caus(p+g*.02);
  vec3 lit=mix(pierre*vec3(.71,.87,.80),vec3(.52,.725,.655)*(.80+.20*lum),smoothstep(0.,.34,d));
  lit=mix(lit,vec3(.480,.690,.622),prof*.58)+vec3(.34,.33,.31)*k*.56-vec3(.05,.045,.045)*g.y*.12;
  vec2 us=uv-ds,ue=uv-de+vec2(refr.x/as,-refr.y)*1.5;
  float r=textureLod(mot,us,0.).r,v=textureLod(mot,ue,0.).g,z=.0022;
  float T=mix(r,v,m)*encre;
  // taille en creux : deux pentes, l'une au jour, l'autre à l'ombre
  vec2 gr=vec2(textureLod(mot,us+vec2(z/as,0),2.6).r-textureLod(mot,us-vec2(z/as,0),2.6).r,textureLod(mot,us-vec2(0,z),2.6).r-textureLod(mot,us+vec2(0,z),2.6).r);
  float pente=dot(gr,L.xy);
  vec3 creux=vec3(.036,.095,.082)*(.8+.4*M.x)+vec3(.42,.47,.44)*max(0.,-pente)*.95;
  pierre+=vec3(.20)*max(0.,-pente)*encre*(1.-r);
  float ombre=textureLod(mot,ue+vec2(-.004,mix(.022,.009,axe)),2.).g*encre*(1.-v);
  lit*=1.-ombre*.30;
  vec3 noye=vec3(.030,.110,.096)+vec3(.22,.36,.31)*k*.42;
  vec3 col=mix(mix(pierre,creux,T),mix(lit,noye,T),m);
  // liseré : écume fine, puis l'ombre du bord
  float ec=smoothstep(.0,.0025,d)*smoothstep(.013+.008*bruit(vec2(s*46.,t*.8)),.004,d);
  col=mix(col,vec3(.955,.985,.97),ec*.85);
  col*=1.-.24*m*smoothstep(.05,.012,d)*(1.-ec);
  col+=m*pow(max(0.,1.-abs(g.x*.05+g.y*.09-.42)*2.4),10.)*.16;
  o=vec4(col,1.);}`
