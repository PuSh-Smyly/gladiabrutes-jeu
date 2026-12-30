/* Lumière et matières réalistes de Gladiabrutes : tout ce qui se dessine en 3D passe par ici.
   LUMIERE.LUM : morceau de shader commun (soleil, ciel, ombres portées, métal, tissu, vernis). Il se met en tête du shader de couleur ;
   vP et vN sont dans le repère du monde. Mode d'emploi dans un shader : pret(Ng) une fois, puis toon(couleur, normale, creux, douceur), metal(…), vernis(…).
   LUMIERE.regle(ton) règle le soleil et le ciel d'après l'ambiance d'une arène (null : lumière de la loge).
   LUMIERE.ombres(rendu, scène, groupes, centre, rayon) dessine la carte des ombres ; un objet projette une ombre s'il a userData.omb.
   Corps, yeux, cils, tissus et cheveux : repris de « Gladiateurs réalistes ». */
window.LUMIERE=(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const ATT=[],TL=new T.TextureLoader(),TEX={};
// une texture ; .w est tenue quand l'image est là
const tex=(f,rep)=>TEX[f]||(TEX[f]=(()=>{let ok;const w=new Promise(r=>ok=r),u='textures/'+f,t=TL.load(u,ok,null,()=>fetch(u).then(r=>r.blob()).then(b=>TL.load(URL.createObjectURL(b),q=>{t.image=q.image;t.format=q.format;t.needsUpdate=true;ok()},null,ok)).catch(ok));t.w=w;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t})());
const PEAUX=[0,1].map(i=>({get relief(){return tex(i?'relief_F.jpg':'relief_H.jpg')},get teinte(){return tex(i?'teinte_F.jpg':'teinte_H.jpg')}}));
const base=()=>[PEAUX[0].relief,PEAUX[0].teinte,tex('grain.jpg',1),tex('lin.jpg',1),tex('cuir.jpg',1),tex('sable.jpg',1),tex('meches.png')];
// ---------- carte des ombres, la même pour tous
let SM=2048;const rt=new T.WebGLRenderTarget(SM,SM,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});rt.depthTexture=new T.DepthTexture(SM,SM,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.LinearFilter;
const cS=new T.OrthographicCamera(-15,15,15,-15,1,260);
const U={Ld:{value:V(.80,.66,.36).normalize()},shm:{value:rt.depthTexture},shM:{value:new T.Matrix4()},shT:{value:.002},KEY:{value:V()},RIM:{value:V()},RD:{value:V()},aG:{value:V()},aS:{value:V()},aH:{value:V()},aK:{value:V()},eS:{value:V()},eH:{value:V()},eG:{value:V()},eK:{value:V()},expo:{value:1},tGrain:{value:null},tCuir:{value:null},tLin:{value:null}};
const init=()=>{U.tGrain.value=tex('grain.jpg',1);U.tCuir.value=tex('cuir.jpg',1);U.tLin.value=tex('lin.jpg',1)};
const LOGE={Ld:[.80,.66,.36],KEY:[2.75,2.475,2.17],RIM:[2.3,1.886,1.472],RD:[-.70,.42,-.58],aG:[.475,.285,.16],aS:[.483,.546,.693],aH:[.1925,.126,.07],aK:[.198,.132,.07],eS:[.62,.70,.88],eH:[1.05,.72,.42],eG:[.42,.26,.15],eK:[1.17,.855,.522],expo:1};
const lin=c=>c.map(v=>Math.pow(Math.max(0,v),2.2)),mx=(a,k)=>a.map(v=>v*k),mel=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),lum=c=>.3*c[0]+.6*c[1]+.1*c[2],hexa=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
let actuel='';
const regle=t=>{let q=LOGE;if(t){const s=Math.max(...t.sol),nuit=!!t.nuit,sc=t.sol.map(v=>Math.pow(v/s,nuit?1:1.25)),I=2.75*Math.pow(s/.66,nuit?.55:.9),ac=lin(t.ac),as=lin(t.as),hz=lin(hexa(t.ciel[2])),ze=lin(hexa(t.ciel[0])),mi=lin(hexa(t.ciel[1])),g=nuit?1.9:1;
  // la nuit, les torches des gradins éclairent les dos
  q={Ld:t.L,KEY:mx(sc,I),RIM:nuit?[3.4,1.75,.72]:mx(mel(sc,[1,.95,.9],.4),1.9),RD:[-.70,.42,-.58],aG:mx(mel(as,[.30,.20,.13],nuit?.25:.35),2.3*g),aS:mx(mel(ac,[.40,.46,.56],nuit?.15:.35),1.55*g),aH:mx(hz,.16),aK:mx(sc,.12),eS:mx(mel(ze,mi,.6),nuit?2.4:1.15),eH:mx(mel(hz,sc,.3),nuit?1.6:.95),eG:mx(as,nuit?2.2:2),eK:mx(sc,1.0),expo:nuit?1.16:1}}
 for(const k in q){const v=q[k];if(Array.isArray(v)){U[k].value.set(...v);if(k==='Ld'||k==='RD')U[k].value.normalize()}else U[k].value=v}};
regle(null);
// ---------- morceaux de shader
const LUM=`precision highp sampler2DShadow;
 uniform vec3 Ld,KEY,RIM,RD,aG,aS,aH,aK,eS,eH,eG,eK;uniform float expo,shT;uniform sampler2DShadow shm;uniform mat4 shM;varying vec3 vP,vN;
 float SHA=1.,AOG=1.;vec3 VV=vec3(0.,0.,1.);
 #ifndef NBO
 #define NBO 14
 #endif
 float sha(vec3 p,vec3 n,float sp){float c=clamp(dot(n,Ld),0.,1.);vec3 q=(shM*vec4(p+n*(.018+.075*(1.-c)),1.)).xyz;if(any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996))))return 1.;q.z-=.0005;float s=0.;
  float r0=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*.9;
  for(int i=0;i<NBO;i++){float a=float(i)*2.39996+r0,r=sqrt((float(i)+.5)/float(NBO))*sp*shT;s+=texture(shm,vec3(q.xy+vec2(cos(a),sin(a))*r,q.z));}return s/float(NBO);}
 vec3 amb(vec3 n){float u=n.y*.5+.5;vec3 c=mix(aG,aS,smoothstep(.12,.95,u));c+=aH*pow(1.-abs(n.y),2.);c+=aK*max(dot(n,Ld),0.);return c*.62;}
 vec3 env(vec3 r,float ro){float u=r.y;vec3 sky=mix(eH,eS,smoothstep(-.02,.75,u));vec3 c=mix(eG,sky,smoothstep(-.12-ro*.5,.10+ro*.5,u));c+=eK*smoothstep(.75-ro*.5,1.,dot(r,Ld));return c;}
 float ggx(vec3 n,vec3 v,vec3 l,float ro){vec3 h=normalize(v+l);float a=ro*ro,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),1e-3),d=nh*nh*(a2-1.)+1.,k=(ro+1.)*(ro+1.)/8.;return a2/(3.1416*d*d)*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}
 float fre(float c,float f0){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
 vec3 tone(vec3 c){c*=1.35*expo;c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;return pow(clamp(c,0.,1.),vec3(1./2.2));}
 vec3 bumpH(vec3 n,float h,float k){vec3 sx=dFdx(vP),sy=dFdy(vP);vec3 r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g*k);}
 mat3 cot(vec3 n,vec2 uv){vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(uv),d=dFdy(uv);vec3 p=cross(b,n),q=cross(n,a);vec3 T=p*c.x+q*d.x,B=p*c.y+q*d.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return mat3(T*k,B*k,n);}
 vec3 mate(vec3 b,vec3 n,vec3 v,float s,float ao,float ro,float f0){float d=max(dot(n,Ld),0.);vec3 c=b*(KEY*d*s/3.1416*1.35+amb(n)*ao+RIM*max(dot(n,RD),0.)*.25*ao);float F=fre(dot(n,v),f0);c+=KEY*s*ggx(n,v,Ld,ro)*fre(dot(normalize(v+Ld),v),f0)*1.1+env(reflect(-v,n),ro)*F*ao*(1.-ro*.55)*.55;float rr=pow(1.-max(dot(n,v),0.),3.)*max(dot(n,RD)*.6+.4,0.);return c+RIM*rr*.22*ao*(b+.05);}
 vec3 metalP(vec3 b,vec3 n,vec3 v,float s,float ao,float ro){vec3 r=reflect(-v,n);vec3 f=b+(1.-b)*pow(1.-max(dot(n,v),0.),5.);return f*(env(r,ro)*ao*1.15+KEY*s*ggx(n,v,Ld,ro)*1.3+RIM*ggx(n,v,RD,ro)*.7)+b*amb(n)*ao*.12;}
 vec3 li(vec3 c){return pow(max(c,0.),vec3(2.2));}
 void pret(vec3 n){VV=normalize(cameraPosition-vP);SHA=sha(vP,n,1.);}
 // couleurs d'écran en entrée et en sortie : les anciennes recettes de matières servent telles quelles
 vec3 toon(vec3 b,vec3 n,float o,float s){return tone(mate(li(b)*clamp(1.+.7*o,.45,1.35),n,VV,SHA,AOG*clamp(1.+1.2*o,.4,1.2),.84,.035));}
 vec3 metal(vec3 b,vec3 n,float o){return tone(metalP(li(b)*1.10+vec3(.035,.04,.03),n,VV,SHA,AOG*clamp(1.+o,.4,1.2),.30));}
 vec3 vernis(vec3 b,vec3 n){return tone(mate(li(b),n,VV,SHA,AOG,.30,.06));}
 vec3 relief(vec3 n,float h,float k){vec3 X=dFdx(vP),Y=dFdy(vP),a=cross(Y,n),b=cross(n,X);float d=dot(X,a);vec3 g=sign(d)*(clamp(dFdx(h)*k,-1.4*length(X),1.4*length(X))*a+clamp(dFdy(h)*k,-1.4*length(Y),1.4*length(Y))*b);return normalize(abs(d)*n-g);}
 // grain d'une matière sans dépliage : trois projections
 vec3 grain3(sampler2D t,vec3 p,vec3 g,vec3 n,float k,out float b){vec3 w=pow(abs(g),vec3(4.));w/=w.x+w.y+w.z;vec3 x=texture2D(t,p.zy).rgb,y=texture2D(t,p.xz).rgb,z=texture2D(t,p.xy).rgb;b=x.b*w.x+y.b*w.y+z.b*w.z;vec3 d=vec3(0.,x.g-.5,x.r-.5)*w.x+vec3(y.r-.5,0.,y.g-.5)*w.y+vec3(z.r-.5,z.g-.5,0.)*w.z;return normalize(n+d*k);}`;
// matières qui servaient aux tenues et aux animaux
const POILS=`vec3 poil(vec3 b,vec3 n,vec2 p){float k=p.x*15.+sin(p.y*3.)*.9,i=floor(k),f=fract(k),l=fract(p.y*1.9+h1_(i)*3.);float m=smoothstep(.0,.5,f)*smoothstep(1.,.5,f);b*=.62+.62*l*m+.14*h1_(i+4.);return toon(b,relief(n,m*l,.12),(l-.7)*.6,.05);}`;
// ---------- le corps ; monté à la première demande, quand tenues.js et boss3d.js sont lus
let corps_=null;const corps=()=>corps_||(corps_=corpsF());
const corpsF=(()=>{const HAB=TENUES.glsl;
const PEAUXB=(window.PEAUX||'').replace(/\bskin\b/g,"skinS").replace(/normalize\(-vP\)/g,"VV").replace(/normalize\(vP\)/g,"-VV").replace(/dot\(n,L\)/g,"dot(n,Ld)");
const CUI=`uniform float arm;float cuir(float x,float y){x=abs(x);return min(min(y-2.75,mix(2.45,1.62,smoothstep(4.9,6.8,y))-x),mix(7.05,8.35,smoothstep(.35,1.05,x))-y);}
 float bosse(float k,vec3 f,vec3 a){float e=k<.5?cuir(f.x,f.y):k>6.5?cuir(a.x*5.2-2.6,a.y*6.+2.):-1.;return arm*smoothstep(-.02,.16,e)*(k>6.5?.20:.17);}`,CUIR=`vec3 cuirasse(float x,float y,vec3 n){float e=cuir(x,y),ax=abs(x),ra=abs(y-6.02+.105*ax*ax),b0;vec3 q=vec3(x,y,0.);float h=-.030*smoothstep(.06,.0,ra)*step(ax,1.45)-.026*smoothstep(.05,.0,ax)*step(y,5.9)*step(3.1,y)+.05*smoothstep(.26,.20,e);for(int i=0;i<3;i++)h-=.018*smoothstep(.045,.0,abs(y-5.2+float(i)*.72+.10*x*x))*step(ax,.85-.08*float(i));
   vec3 m=relief(grain3(tGrain,vP*.9,n,n,.16,b0),h*3.,1.);vec3 c=metal(vec3(.80,.56,.27)*mix(.82,1.08,b0),m,0.);c*=1.-.35*smoothstep(.05,.0,ra)*step(ax,1.45);if(e<.24)c=metal(vec3(.95,.74,.34),m,.05);c*=1.-.45*smoothstep(.03,.0,abs(e-.24))-.55*smoothstep(.05,.0,e);return c;}`,HABILLE=`uniform sampler2D tCuir,tLin;uniform vec4 teinte;uniform vec3 gem2,gem3,clothS,skinS;uniform float soul;varying vec2 vZ;bool couvre(){return tT>1.5&&tT<3.5||tT>4.5&&tT<8.5||tT>9.5;}
#ifdef PEAU
${PEAUXB}
#endif
 vec3 finit(vec3 c){if(teinte.a>0.)c=mix(c,teinte.rgb*(.35+dot(c,vec3(.33))*1.1),teinte.a);return c;}
 // le grain du tissu, du cuir ou du métal sous le dessin d'une pièce : 0 cuir, 1 toile, 2 métal
 vec3 trame(vec3 f,vec3 n,float m){float b;return m<.5?grain3(tCuir,f*.55,n,n,.55,b):m<1.5?grain3(tLin,f*.95,n,n,.60,b):grain3(tGrain,f*.8,n,n,.14,b);}
 void habille(vec3 f,vec2 z,vec3 n,inout vec3 c){float e;
  if(tT>.5){e=eT(f,z);if(e>0.)c=habitT(f,z,trame(f,n,tT<1.5||tT>3.5&&tT<4.5?0.:tT>5.5&&tT<6.5||tT>8.5?1.:2.),e);}
  if(tB>.5){e=eB(f,z);if(e>0.)c=habitB(f,z,trame(f,n,tB<2.5?1.:tB>4.5&&tB<5.5?0.:2.),e);}if(tJ>.5){e=eJ(f,z);if(e>0.)c=habitJ(f,z,trame(f,n,tJ<1.5||tJ>4.5&&tJ<5.5?0.:tJ>1.5&&tJ<3.5||tJ>9.5?1.:2.),e);}bride(f,z,n,c);}`;
const SKIN=`attribute vec4 si,sw;uniform sampler2D bones;mat4 skin_(){mat4 m=mat4(0.);for(int j=0;j<4;j++){float w=sw[j];if(w<=0.)continue;int b=int(si[j]+.5)*3;m+=w*transpose(mat4(texelFetch(bones,ivec2(b,0),0),texelFetch(bones,ivec2(b+1,0),0),texelFetch(bones,ivec2(b+2,0),0),vec4(0.,0.,0.,1.)));}return m;}`;
const CUT=`uniform float model;
 float hem(float a){float f=abs(a),k=min(f,3.14159-f);
  ${HAB.OURLET}if(model<.5)return 3.9; if(model<1.5)return 7.4; if(model<2.5)return mix(1.75,7.1,1.-smoothstep(.50,.54,k));
  if(model<3.5)return mix(3.1,4.5,step(.10,abs(fract(a*3.5014+.5)-.5)));
  if(model<4.5)return 3.3+3.9*smoothstep(-1.,1.,sin(a+.55));
  return 4.1+.8*abs(fract(a*2.387)-.5)*2.-1.5*pow(abs(fract(a*1.591+.3)-.5)*2.,6.)+.35*sin(a*17.);}
 uniform float top;
 float tedge(vec3 A){float x=A.x*5.2-2.6,y=A.y*6.+2.,z=A.z*4.-2.,f=abs(x);float lo=4.58,hi=6.12-.10*smoothstep(.5,0.,f)*step(.4,z);
  if(top>3.5)lo=2.35+.35*smoothstep(.9,0.,f)*step(.3,z)*-1.;
  float d=min(y-lo,hi-y);
  if(top>.5&&top<1.5){float w=.46-abs(x+1.12+(y-6.1)*-.10);d=min(y-lo,max(hi-y+max(0.,-x+.1)*.42,min(w,y-5.)));}
  if(top>1.5&&top<2.5){float w=.24-abs(f-1.02);d=max(d,min(w,y-5.));}
  if(top>2.5&&top<3.5){float w=.21-abs(f-(1.0-(y-6.)*.42));d=max(d,min(w,min(y-5.,z+.35)));}
  return d;}
 float ang(vec3 A){return atan(A.z*2.-1.,A.y*2.-1.);}`;
const PEAU_=`uniform vec3 skin,hair,cloth,topc,lip,paint;uniform sampler2D tRel,tTein,tGrain;uniform float rel,stub,stubB,fem,scar,war,freck,old,buzz;varying vec3 vA,vF;varying vec4 vT;varying vec2 vU;${HAB.FORME}${HAB.PEINT}${CUI}${CUIR}${HABILLE}
  float sg(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-w*(1.-.75*abs(h*2.-1.)*abs(h*2.-1.));}
  float ed(float d){return smoothstep(.008,-.004,d);}
  float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float scarD(vec2 p){float d=9.;p+=.012*vec2(vn(p*9.)-.5,vn(p*9.+7.)-.5);
   if(scar<.5)return d;
   if(scar<1.5){d=sg(p,vec2(-.80,10.28),vec2(-.42,9.78),.026);d=min(d,sg(p,vec2(-.72,10.02),vec2(-.58,10.12),.010));d=min(d,sg(p,vec2(-.62,9.89),vec2(-.48,9.98),.010));}
   else if(scar<2.5){d=sg(p,vec2(.30,11.12),vec2(.44,10.06),.027);}
   else if(scar<3.5){d=sg(p,vec2(-.62,10.98),vec2(-.46,10.66),.026);}
   else if(scar<4.5){d=sg(p,vec2(-.24,10.24),vec2(.26,10.32),.024);}
   else if(scar<5.5){d=min(sg(p,vec2(.46,10.20),vec2(.80,9.86),.024),sg(p,vec2(.80,10.20),vec2(.48,9.84),.024));}
   else for(int i=0;i<3;i++){float k=float(i)*.17;d=min(d,sg(p,vec2(.34+k,10.95-k*.35),vec2(.52+k*.75,9.92+k*.35),.020));}
   return d;}
  float warD(vec3 f){vec2 p=f.xy;float w=.012*sin(p.x*31.)+.010*sin(p.x*57.+p.y*40.);
   if(war<.5)return 0.;
   if(war<1.5)return ed(abs(p.y-10.50+.05*p.x*p.x)-.20-w);
   if(war<2.5){float d=9.;for(int i=0;i<3;i++){float k=float(i)*.16;d=min(d,sg(vec2(abs(p.x),p.y),vec2(.36,10.20-k),vec2(.92,10.30-k),.045));}return ed(d+w*.6);}
   if(war<3.5)return ed(-p.x+.05*sin(p.y*6.)+w);
   if(war<4.5)return max(ed(abs(p.x)-.075-w)*step(p.y,9.47),ed(max(abs(p.x)-.62,abs(p.y-9.26)-.05)-w*.5));
   if(war<5.5){vec2 q=vec2(abs(p.x),p.y);float d=9.;for(int i=0;i<5;i++){float a=float(i);d=min(d,length(q-vec2(.20+.155*a,10.87+.05*sin(a*1.1)-.02*a*a))-.042);}for(int i=0;i<3;i++)d=min(d,length(q-vec2(.42+.14*float(i),10.12-.06*float(i)))-.036);return ed(d);}
   vec2 q=p-vec2(0.,11.12);float r=length(q),a=atan(q.y,q.x);return max(ed(abs(r-.15)-.03),ed(max(abs(fract(a*1.5915)-.5)*r*.628-.025,abs(r-.30)-.075)));}
  void main(){if(soul>.5&&vF.y<-7.45&&vZ.x<.5)discard;vec3 Ng=normalize(vN),V=normalize(cameraPosition-vP),T=normalize(vT.xyz-Ng*dot(vT.xyz,Ng)),B=cross(Ng,T)*vT.w;
   vec4 rl=texture2D(tRel,vU);float ao=pow(rl.b,.95);vec2 m=(rl.rg-.5)*1.24*rel;float hd=smoothstep(.02,.4,vA.z);m*=mix(1.,.95/max(rel,.35),hd);if(hd>.5&&vF.z>1.)m*=1.-.85*smoothstep(1.25,.75,length((vF.xy-vec2(0.,9.60))/vec2(.33,.17)));
   vec4 g1=texture2D(tGrain,vU*26.),g2=texture2D(tGrain,vU*61.+.37);float dist=length(cameraPosition-vP),near=smoothstep(60.,16.,dist);vec2 pr=((g1.rg-.5)*(.44+.12*hd)+(g2.rg-.5)*.28)*mix(.40,1.,near);
   vec3 N=normalize(Ng*sqrt(max(.04,1.-dot(m,m)))+T*(m.x+pr.x)+B*(m.y+pr.y));vec3 N0=normalize(Ng*sqrt(max(.04,1.-dot(m,m)))+T*m.x+B*m.y);
   vec3 tk=texture2D(tTein,vU).rgb/.575;float dark=1.-smoothstep(.05,.45,dot(skin,vec3(.3,.6,.1)));tk=mix(tk,vec3(dot(tk,vec3(.33))),.45*dark);float lm=dot(skin,vec3(.3,.6,.1));vec3 sk_=mix(skin,vec3(lm)*vec3(1.22,.96,.78),.30*dark)*mix(1.,.80,smoothstep(.40,.80,lm))*(1.+.45*smoothstep(.10,.02,lm));vec3 b=sk_*pow(tk,vec3(1.08))*mix(.90,1.05,g1.b);
   float ro=mix(.47,.40,hd),wet=0.,cov=0.,ht=0.;float cur=1.;
   if(hd<.5&&vA.x>.5){b=(fem>.5&&vA.y>.0?topc:cloth)*.45;cov=1.;}
   // rasage et barbe naissante : petits poils
   float oreille=smoothstep(.98,1.06,abs(vF.x))*smoothstep(11.05,10.8,vF.y);float sB=(1.-fem)*smoothstep(.30,.85,vA.y)*stubB*(1.-oreille),sC=smoothstep(.25,.85,vA.x)*stub*step(.4,vA.z)*(1.-oreille);float sb=max(sB,sC);
   if(sb>.01&&cov<.5){vec2 s=vU*vec2(620.,620.);float k=0.;for(int i=0;i<3;i++){vec2 q=s*(1.+float(i)*.37)+float(i)*13.7,c=floor(q),f=fract(q)-.5;vec2 o=vec2(hh(c),hh(c+5.1))-.5;f-=o*.6;f.y*=.45;k=max(k,smoothstep(.26,.10,length(f)));}float fw=clamp(length(fwidth(s))*.9,0.,1.);k=mix(k,.42,fw);b=mix(b,mix(b,hair*.55+b*.08,.86),clamp(sb*(mix(.36,.62,smoothstep(.72,.9,stubB)*step(sC,sB))+.55*k),0.,1.)*mix(.80,1.,buzz));ro=mix(ro,.62,sb);}
   if(vA.z>.25&&vF.y>8.&&vF.z>.35){vec2 q=vF.xy,a=vec2(abs(q.x),q.y);
      vec2 j=(a-vec2(.54,10.06))/vec2(.27,.19);float bl=exp(-dot(j,j))*.8;j=(q-vec2(0.,10.11))/vec2(.15,.11);bl+=exp(-dot(j,j))*.55;b*=mix(vec3(1.),vec3(1.10,.80,.76),bl*(.30+.22*fem)*(1.-.5*dark));
      b*=mix(vec3(1.),vec3(.80,.68,.70),smoothstep(1.,.2,length((a-vec2(.37,10.50))/vec2(.33,.20)))*(.30+.30*fem));
      if(fem>.5){float lid=smoothstep(.02,.10,a.y-10.56)*smoothstep(.22,.10,a.y-10.56)*smoothstep(.36,.12,abs(a.x-.38));b*=mix(vec3(1.),vec3(.74,.58,.56),lid*.55);}
      wet+=smoothstep(.34,.05,abs(q.x))*smoothstep(10.9,11.2,q.y)*.35+exp(-dot((q-vec2(0.,10.16))/vec2(.09,.20),(q-vec2(0.,10.16))/vec2(.09,.20)))*.45+exp(-dot((a-vec2(.60,10.22))/vec2(.17,.10),(a-vec2(.60,10.22))/vec2(.17,.10)))*.28;
      if(vF.z>1.40){b=mix(b,skin*vec3(.16,.05,.05),smoothstep(1.25,.7,length((a-vec2(.088,9.945))/vec2(.044,.019))));}
      if(vF.z>1.2){float f=min(a.x/.268,1.),up=9.603+.095*pow(1.-pow(f,1.7),.85)-.014*exp(-q.x*q.x/.0011)+.008*exp(-pow((a.x-.062)/.040,2.)),dn=9.600-.122*pow(1.-pow(f,2.3),.72),aa=max(fwidth(q.y)*1.3,mix(.016,.008,fem));
       float in_=smoothstep(-aa,aa,up-q.y)*smoothstep(-aa,aa,q.y-dn)*smoothstep(.275,.255,a.x);float mk=step(.5,fem)*step(.5,lip.r<0.?0.:1.);vec3 nat=skin*vec3(.80,.46,.47);vec3 lc=mix(nat,lip,fem);float upl=smoothstep(-aa,aa,q.y-9.602);
       lc*=mix(1.05,.82,upl)*(.94+.1*vn(vec2(q.x*70.,q.y*9.)));b=mix(b,lc,in_*mix(.62,.95,fem));ht-=in_*.0028*vn(vec2(q.x*70.,q.y*6.));ro=mix(ro,mix(.40,.27,fem),in_);wet=mix(wet,.1+.35*fem,in_);
       float sm_=abs(q.y-(9.602-.004*cos(q.x*24.)))-.004-.004*smoothstep(.20,.265,a.x);b=mix(b,skin*vec3(.10,.03,.035),smoothstep(aa,-aa*.3,sm_)*smoothstep(.285,.262,a.x));}
      if(freck>.5){vec2 g=q*17.+vn(q*9.)*2.,i=floor(g);vec2 o=vec2(hh(i),hh(i+7.3))*.6+.2;float zn=smoothstep(.72,.25,length((vec2(abs(q.x)-.38,q.y-10.17))/vec2(1.,.62)))+smoothstep(.28,.1,length(q-vec2(0.,10.18)));b*=mix(vec3(1.),vec3(.62,.40,.28),smoothstep(.10+.16*hh(i+9.),.04,length(fract(g)-o))*step(.35,hh(i+3.1))*min(zn,1.)*.85);}
      if(old>.02){float d=9.;q.y+=.012*sin(q.x*9.);
       d=min(d,sg(q,vec2(-.52,11.22),vec2(.48,11.20),.018));d=min(d,sg(q,vec2(-.44,11.36),vec2(.54,11.37),.016));d=min(d,sg(q,vec2(-.32,11.09),vec2(.32,11.08),.015));
       d=min(d,sg(a,vec2(.60,10.52),vec2(.80,10.60),.012));d=min(d,sg(a,vec2(.61,10.47),vec2(.82,10.47),.012));d=min(d,sg(a,vec2(.60,10.42),vec2(.78,10.34),.012));
       d=min(d,sg(a,vec2(.24,10.00),vec2(.50,9.62),.020));d=min(d,sg(a,vec2(.09,10.62),vec2(.08,10.80),.014));
       float e=smoothstep(.050,-.015,d)*old;e*=.45+.55*vn(q*7.);ht-=e*.0085;b*=mix(vec3(1.),vec3(.80,.70,.68),e);}
      float wp=warD(vF);if(wp>.001){float wn=vn(vF.xy*34.)*.6+vn(vF.xy*90.)*.4;float cv_=wp*smoothstep(.10,.42,wn+.26-.18*g1.b);b=mix(b,paint*(.82+.3*wn),cv_*.90);ro=mix(ro,.60,cv_);wet*=1.-cv_;ht+=cv_*.004;}
      if(scar>.5){float sd=scarD(vF.xy),mk=smoothstep(.012,-.012,sd),hl=smoothstep(.055,.0,sd);b=mix(b,b*vec3(.86,.52,.50),hl*.7);b=mix(b,mix(skin,vec3(.86,.55,.48),.45),mk*.85);ht+=hl*.012-mk*.022*(.7+.6*vn(vF.xy*40.));ro=mix(ro,.34,mk);}
   }
   if(abs(ht)>1e-5||scar>.5||old>.02||war>.5){vec3 q=bumpH(N,ht,1.);N=q;N0=normalize(N0+q-normalize(N0));}
   vec3 C;VV=V;AOG=ao;float s=SHA=sha(vP,Ng,1.);if(cov>.5)C=tone(mate(b,Ng,V,s,ao,.85,.03));else{float nl=dot(N,Ld);vec3 Nr=normalize(mix(N0,Ng,.55)),Ny=normalize(mix(N,N0,.6));vec3 d=vec3(dot(Nr,Ld),dot(Ny,Ld),nl);vec3 w=mix(vec3(.27,.12,.07),vec3(.14,.09,.07),dark);d=clamp((d+w)/(1.+w),0.,1.);d=d*d*(3.-2.*d)*.35+d*.65;
   vec3 sc=pow(vec3(s),mix(vec3(.74,1.02,1.10),vec3(.92,1.,1.04),dark))*smoothstep(vec3(-.42,-.16,-.10),vec3(.05,.10,.12),vec3(dot(Ng,Ld)));
   vec3 aoc=pow(vec3(ao),vec3(.72,1.05,1.12));vec3 c=b*(KEY*d*sc/3.1416*1.35+amb(N)*aoc+RIM*clamp((dot(N0,RD)+.15)/1.15,0.,1.)*.42*aoc);
   float nv=max(dot(N,V),0.),oc=clamp(ao*1.15-.1,0.,1.)*mix(.65,1.,g1.b);float sw=.30+wet;float r1=ro-.10*wet;float F=fre(dot(normalize(V+Ld),V),.030);
   c+=KEY*s*F*oc*(ggx(N,V,Ld,r1)*1.05+ggx(N0,V,Ld,.27)*sw*.55);c+=env(reflect(-V,N),r1)*fre(max(nv,.16),.030)*oc*(.55+.5*wet);
   vec3 rd=RD;c+=RIM*(ggx(N,V,rd,.42)*.10+pow(1.-nv,3.2)*smoothstep(-.1,.6,dot(N0,rd))*.42)*oc*(b*.8+.12);
   float ear=smoothstep(1.02,1.12,abs(vF.x))*hd;c+=skin*vec3(1.5,.28,.14)*ear*pow(clamp(dot(V,-normalize(Ld+N*.35)),0.,1.)*.6+.4*clamp(-dot(N,Ld),0.,1.),1.5)*1.2;
   C=tone(c);}
   vec3 nh=normalize(mix(Ng,N0,.35));if(arm>.5&&cuir(vF.x,vF.y)>0.)C=cuirasse(vF.x,vF.y,nh);habille(vF,vZ,nh,C);
#ifdef PEAU
   C=peau(C,N,vA.z>.03||vA.x<=.5?0:3);
#endif
   gl_FragColor=vec4(finit(C),1.);}`;
const TISSU=`uniform vec3 cloth,belt,topc;uniform float motif,bk;varying vec3 vA;varying float vK;uniform sampler2D tGrain;${HAB.FORME}${HAB.PEINT}${CUI}${CUIR}${HABILLE}${HAB.JUPE.replace(/\bcloth\b/g,"clothS")}
  float hb(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float vb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 Ng=normalize(vN),V=normalize(cameraPosition-vP);float back=gl_FrontFacing?0.:1.;if(back>.5)Ng=-Ng;vec3 c,C;VV=V;
   if(vK<1.5){float a=ang(vA),g=vA.x*12.,H=hem(a);float fr=(hb(vec2(floor(a*90.),3.))-.5)*.09*step(.5,model>4.5?1.:0.);if(g>H+fr)discard;float e=H-g,x=a*7.;vec2 uv=vec2(a*1.55,g);
     bool strap=model>2.5&&model<3.5;float leather=g<.5||strap?1.:0.;vec3 b=cloth;
     float cut=strap?0.:1.,mt=0.;
     if(motif>.5&&motif<1.5)mt=cut*max(step(.22,e)*step(e,.55),step(.72,e)*step(e,.84));
     else if(motif>1.5&&motif<2.5)mt=step(.68,fract(a*2.5465));
     else if(motif>2.5&&motif<3.5)mt=step(.25,e)*step(e,1.15)*step(abs(fract(a*4.4563)-.5)+abs((e-.7)/.9),.42);
     else if(motif>3.5)mt=step(e,.35+.55*abs(fract(a*4.4563)-.5)*2.);
     if(!strap)b=mix(b,belt,mt);float ao=1.,h=0.,stud=0.;
     if(strap&&g>=.5){float s=abs(fract(a*3.5014+.5)-.5);float gap=smoothstep(.10,.13,s);if(g>3.02&&s<.10||s<.085)b*=.25;ao*=mix(.35,1.,gap);h+=gap*.03-.02*smoothstep(.44,.5,s);vec2 q=vec2((s-.30)*1.8,mod(g,.95)-.5);float r=length(q);if(gap>.5){stud=smoothstep(.15,.135,r);h+=stud*.05*sqrt(max(0.,1.-r*r/.0225));ao*=mix(1.,.6,smoothstep(.20,.15,r)*(1.-stud));}}
     if(g<.5){b=belt;leather=1.;h=.03*smoothstep(0.,.06,g)*smoothstep(.5,.44,g);float st=smoothstep(.02,.012,min(abs(g-.07),abs(g-.43)))*step(.35,fract(a*22.));h+=st*.008;b*=1.+st*.35;}
     else ao*=.55+.45*smoothstep(.5,.95,g);
     mat3 M=cot(Ng,uv);vec3 tx=mix(texture2D(tLin,uv*3.1).rgb,texture2D(tCuir,uv*1.6).rgb,leather);vec2 m=(tx.rg-.5)*(leather>.5?1.5:1.7);vec3 N=normalize(M*vec3(m,1.));if(abs(h)>0.&&(strap||g<.5))N=bumpH(N,h,1.);
     if(!strap&&g>.5){float wv=a+.035*sin(g*.8+a*4.)+.05*(vb(vec2(a*3.,g*.6))-.5);float f1=.5+.5*sin(wv*13.+sin(a*5.)*1.2),f2=.5+.5*sin(wv*24.+1.7+sin(a*3.)*1.5);float fo=f1*f1*.68+f2*.32;float am=smoothstep(.45,1.9,g);h+=fo*am*.13;ao*=mix(1.,.62+.45*fo,am*.8);}
     if(h>0.&&!strap&&g>.5)N=bumpH(N,h,1.);
     float w1=vb(vec2(a*3.,g*1.3)),w2=vb(vec2(a*14.,g*6.));b*=mix(.80,1.08,w1)*mix(.90,1.06,w2)*mix(.62,1.12,tx.b);
     if(leather<.5){b=mix(b,vec3(.34,.20,.11),smoothstep(1.6,0.,e)*(.30+.35*w2)*.55);h=0.;float hm=smoothstep(.16,.13,e);if(model<4.5){b*=1.-.22*smoothstep(.02,.0,abs(e-.15));}ao*=1.-.25*back;}
     float s=sha(vP,Ng,1.);
     c=mate(b,N,V,s,ao*(1.-.45*back),leather>.5?.46:.88,leather>.5?.045:.035);
     if(leather<.5){float t=max(dot(-Ng,Ld),0.);c+=b*b*KEY*t*s*.20;}
     if(stud>.01)c=mix(c,metalP(vec3(.62,.40,.16),N,V,s,ao,.32),stud);
     if(g<.62){vec2 q=vec2(a*bk,g-.26);float r=length(q);if(r<.34){float an=atan(q.y,q.x);float hh_=.05*smoothstep(.335,.31,r)-.035*smoothstep(.27,.245,r)+.055*sqrt(max(0.,1.-r*r/.0225))*step(r,.15)+.014*smoothstep(.0,.6,sin(an*12.))*smoothstep(.16,.18,r)*smoothstep(.245,.225,r);vec3 n2=bumpH(Ng,hh_,1.);float pt=smoothstep(.02,.0,abs(r-.256))+smoothstep(.02,.0,abs(r-.155));c=mix(c,metalP(vec3(.80,.55,.24)*mix(1.,.45,min(pt,1.)),normalize(n2+.10*(vb(q*60.)-.5)),V,s,1.-.5*min(pt,1.),.27),smoothstep(.335,.325,r));}}
     if(abs(g-.5)<.02&&length(vec2(a*bk,g-.26))>.33)c*=.45;C=tone(c);
     if(model>5.5&&g>=.5){SHA=s;AOG=ao;C=jupe(clothS,g,H,a,N,0.);C*=1.-.45*smoothstep(.09,.0,e)-.35*back;}}
   else{float e=tedge(vA);if(e<0.)discard;float x=vA.x*5.2-2.6,y=vA.y*6.+2.,z=vA.z*4.-2.;if(couvre()||arm>.5&&cuir(x,y)<0.)discard;vec3 b=topc;vec2 uv=vec2(x+z*.8,y);float h=0.,ao=1.,lt=0.;
     if(top<3.5){float bd=step(e,.13);b=mix(b,belt,bd);h=.030*sin(y*13.+sin(x*2.2)*1.8+vb(vec2(x*2.,y*3.))*2.5)*step(.13,e)*step(y,6.1);}
     else{lt=1.;float s=abs(fract(x*1.35)-.5);h-=.03*smoothstep(.05,.0,s);ao*=mix(.55,1.,smoothstep(0.,.06,s));b=mix(b,belt,step(e,.14));}
     mat3 M=cot(Ng,uv);vec3 tx=mix(texture2D(tLin,uv*2.2).rgb,texture2D(tCuir,uv*1.2).rgb,lt);vec3 N=normalize(M*vec3((tx.rg-.5)*1.6,1.));N=bumpH(N,h,1.);b*=mix(.65,1.12,tx.b)*mix(.86,1.06,vb(uv*3.));
     if(e<.03)ao*=.6;float s=sha(vP,Ng,1.);c=mate(b,N,V,s,ao*(1.-.5*back),lt>.5?.45:.86,.04);
     if(lt>.5&&z>.2&&abs(x)<.34&&y<5.9){float k=abs(fract(y*2.2)-.5);float lc=smoothstep(.08,.06,abs(k-abs(x)*1.3))*step(abs(x),.30);vec3 n2=bumpH(N,lc*.03-.03*smoothstep(.06,.03,abs(x)),1.);c=mix(c*mix(1.,.25,smoothstep(.06,.04,abs(x))),mate(belt*1.1,n2,V,s,1.,.5,.04),lc);}}
   if(vK>1.5){C=tone(c);SHA=sha(vP,Ng,1.);float x=vA.x*5.2-2.6,y=vA.y*6.+2.;if(arm>.5)C=cuirasse(x,y,Ng);habille(vec3(x,y,vA.z*4.-2.),vec2(0.),Ng,C);}
#ifdef PEAU
   C=peau(C,Ng,3);
#endif
   gl_FragColor=vec4(vK>1.5?finit(C):C,1.);}`;
const OEIL=`uniform vec3 eye,skin;uniform float shut,fem;
#ifdef PEAU
uniform vec3 skinS;
${PEAUXB}
#endif
 varying vec3 vA,vV;
  float h1(float x){return fract(sin(x*12.9898)*43758.5453);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
  void main(){vec3 d=normalize(vA*2.-1.),n=normalize(vN),V=normalize(cameraPosition-vP),v=normalize(vV);const float RI=.50;float r=length(d.xy);
   vec2 p=d.xy-v.xy/max(v.z,.35)*.085*smoothstep(RI,RI*.4,r);float q=length(p)/RI,an=atan(p.y,p.x);
   float f1=ns(an*14.+sin(q*9.)*.6),f2=ns(an*37.+4.),f3=ns(an*80.);vec3 ir=eye*mix(.38,.92,f1*.5+f2*.5);ir=mix(ir,eye*vec3(1.15,.95,.70)+.012,smoothstep(.66,.42,q)*(.25+.35*f2));ir*=mix(.82,1.08,f3);ir*=mix(1.,.16,smoothstep(.80,1.0,q));ir=mix(ir,vec3(.006),smoothstep(.36,.32,q));
   float lum_=1.+.9*smoothstep(-.2,.8,dot(normalize(vec2(-Ld.x,-Ld.y)+1e-4),p/RI));ir*=lum_;
   vec3 w=vec3(.80,.74,.69);float ve=smoothstep(.55,.95,abs(d.x));float vl=smoothstep(.06,.0,abs(ns(d.y*16.+sin(d.x*22.)*.8+3.)-.5))*ve;w=mix(w,vec3(.72,.30,.24),vl*.35+ve*.18);
   vec3 b=mix(ir,w,smoothstep(RI*.95,RI*1.06,r));float lidA=smoothstep(.50,-.02,d.y)*smoothstep(-1.05,-.45,d.y)*mix(1.,.45,smoothstep(.45,.95,abs(d.x)));lidA=mix(.22,1.,lidA);
   float s=sha(vP+n*.05,n,.7);vec3 c=b*(KEY*(clamp(dot(n,Ld)*.8+.2,0.,1.))*s*.36+amb(n)*1.0)*lidA;
   vec3 nc=n;c+=env(reflect(-V,nc),.05)*fre(dot(nc,V),.035)*.9*lidA;vec3 h=normalize(V+Ld);c+=KEY*pow(max(dot(normalize(nc+vec3(0.,.0,0.)),h),0.),420.)*2.2*max(s,.35)*step(.2,lidA);
   vec2 hl=d.xy-vec2(.17,.20);c+=vec3(1.,.93,.84)*smoothstep(.085,.045,length(hl*vec2(1.,.8)))*1.3*smoothstep(-.1,.4,v.z);c+=vec3(.5,.42,.36)*smoothstep(.07,.02,length(d.xy-vec2(-.17,-.20)))*.35;
   if(shut>.02){float ld=mix(1.,-.30,shut)+.18*d.x*d.x;vec3 sk=mate(skin*vec3(.95,.80,.78),n,V,s,.8,.5,.03);float k=smoothstep(ld-.02,ld+.02,d.y);c=mix(c,sk,k);c=mix(c,vec3(.02),smoothstep(.07,.03,abs(d.y-ld))*step(.3,shut));}
   vec3 C=tone(c);
#ifdef PEAU
   if(shut<.5)C=peau(C,n,1);
#endif
   gl_FragColor=vec4(C,1.);}`;
const CIL=`uniform vec3 hair;uniform float fem;varying vec3 vA;varying float vK;
  float h1(float x){return fract(sin(x*12.9898)*43758.5453);}
  void main(){float a=0.,ds=1.;
   if(vK<2.5){float lo=vA.z,t=vA.x,v=vA.y;float N=mix(mix(30.,44.,fem),26.,lo),L=mix(mix(.45,.78,fem),.36,lo);for(int i=0;i<2;i++){float x=(t+(v*v)*.05*(t-.35))*N+float(i)*.47+float(i)*7.;float id=floor(x);float f=abs(fract(x)-.5+(h1(id)-.5)*.35);float l=L*(.62+.38*h1(id+3.))*(.75+.35*t)*mix(1.,smoothstep(1.02,.80,t),.75);float w=.36*(1.-v/l);float aa=fwidth(x)*.8+.02;a=max(a,smoothstep(w+aa,w-aa,f)*step(v,l));}a*=mix(.92,.5,lo)*mix(.7,1.,fem);a=max(a,smoothstep(.10,.02,v)*mix(.55,.85,fem)*(1.-lo));ds=.35;}
   else{float t=vA.x,q=vA.y*2.-1.;float dens=smoothstep(.03,.30,t+.05*q-.06*abs(q))*smoothstep(1.,.72,t);for(int i=0;i<6;i++){float k=float(i),sl=mix(.55,2.6,smoothstep(0.,.45,t));float x=(t-q*.022*sl)*46.+k*3.31;float id=floor(x);float r=h1(id+k*17.);float f=abs(fract(x)-.5+(h1(id*1.7+k)-.5)*.55);float y0=(r-.5)*1.1,ln=(.36+.22*h1(id*3.+k))*mix(.55,1.,smoothstep(0.,.25,t));float al=(q-y0)/ln;float w=.17*(1.-al*al);float aa=fwidth(x)*.75+.02;a=max(a,smoothstep(w+aa,w-aa,f)*min(1.,w/max(aa,.01)*1.2)*step(abs(al),1.)*step(h1(id+k*5.+2.),dens+.05));}
     float soft=(1.-smoothstep(.15,1.,abs(q)))*dens;a=clamp(a*.95+soft*mix(.52,.42,fem),0.,.97);ds=.8;}
   vec3 n=normalize(vN),V=normalize(cameraPosition-vP);if(a<.03)discard;vec3 b=hair*ds*.62;vec3 c=b*(KEY*(max(dot(n,Ld),0.)*.7+.15)*sha(vP+n*.04,n,1.)*.40+amb(n)*.8);gl_FragColor=vec4(tone(c),a);}`;
const HP=`uniform mat4 hM,hG;uniform vec3 sway;uniform float hang;vec3 hp_(vec3 q,out mat3 R){float w=hang*smoothstep(10.,7.4,q.y)*.9;vec3 p=mix((hM*vec4(q,1.)).xyz,(hG*vec4(q,1.)).xyz,w);p+=sway*pow(clamp((10.6-q.y)/3.6,0.,1.),1.4);p.y=max(p.y,.12+.02*fract(q.x*7.));R=mat3(hM)*(1.-w)+mat3(hG)*w;return p;}`;
const CHEVEU=`uniform vec3 hair;uniform sampler2D meches;varying vec3 vG;varying vec4 vQ;varying float vO;
  void main(){vec3 at=vO>.5?texture2D(meches,vec2(fract(vQ.x*3.)*.115+.005,.35+.5*vQ.y)).rgb:texture2D(meches,vec2(vQ.x,1.-vQ.y)).rgb;float al=1.;
   if(vO<.5){float a=at.r;vec2 dx=dFdx(vQ.xy)*vec2(1024.,512.),dy=dFdy(vQ.xy)*vec2(1024.,512.);float lod=max(0.,.5*log2(min(dot(dx,dx),dot(dy,dy))+1e-6));a*=1.+lod*.15;al=clamp((a-.40)/max(fwidth(a),.10)+.5,0.,1.);if(al<.02)discard;}
   vec3 V=normalize(cameraPosition-vP),T=normalize(vG),N=normalize(vN);if(vO<.5&&dot(N,V)<0.)N=-N;float g=at.g,p=clamp(vQ.w*(.62+.55*at.b),0.,1.15);if(vO>.5){g=mix(.42,g,.45);p=vQ.w*(.7+.4*at.r);}
   vec3 b=hair*mix(.50,1.50,g*.80+vQ.z*.20);b=mix(b,b*vec3(1.18,1.02,.84),smoothstep(.55,1.,vQ.y)*.5);
   T=normalize(T+N*(g-.5)*.30);float s=sha(vP+N*.05,N,1.5);float sl=mix(s,1.,.10);
   float tl=dot(T,Ld),sn=sqrt(max(0.,1.-tl*tl)),nl=clamp(dot(N,Ld)*.62+.38,0.,1.);vec3 dif=b*(KEY*sn*nl*sl*.46+amb(N)*(.25+.75*p)*1.0);
   vec3 H=normalize(V+Ld);float th=dot(normalize(T-N*.10),H),t2=dot(normalize(T+N*.16),H);float s1=pow(sqrt(max(0.,1.-th*th)),130.),s2=pow(sqrt(max(0.,1.-t2*t2)),26.);float k=smoothstep(-.15,.45,dot(N,Ld))*sl*(vO>.5?p*p:.25+.75*p);
   float lu=dot(hair,vec3(.3,.6,.1));vec3 c=dif*mix(.42,1.,p)+KEY*k*(mix(sqrt(hair)*1.5,vec3(1.,.94,.86),.45)*s1*(.10+.10*lu)*mix(.25,1.6,g)+sqrt(hair+.004)*b*s2*.55);
   float bt=pow(max(dot(-V,Ld),0.),2.)*s;c+=b*KEY*bt*.35;vec3 rd=RD;float tr=dot(T,normalize(V+rd));c+=RIM*(b*1.1+.02)*pow(sqrt(max(0.,1.-tr*tr)),14.)*smoothstep(-.3,.5,dot(N,rd))*.55*p;
   c+=RIM*b*pow(1.-abs(dot(N,V)),3.)*.35*p;gl_FragColor=vec4(tone(c),al);}`;
// le pagne suit la grille d'étoffe calculée dans moteur3d.js (classe Jupe) ; dr : colonnes, rangs, début et fin de la grille
const DRAP=`uniform sampler2D drap;uniform vec4 dr;
 vec4 cr_(float t){float a=t*t,b=a*t;return .5*vec4(-b+2.*a-t,3.*b-5.*a+2.,-3.*b+4.*a+t,b-a);}
 vec4 cd_(float t){float a=t*t;return .5*vec4(-3.*a+4.*t-1.,9.*a-10.*t,-9.*a+8.*t+1.,3.*a-2.*t);}
 void drap_(vec3 A,inout vec3 p,inout vec3 m){float g=A.x*12.;if(g<=dr.z)return;int C=int(dr.x),R=int(dr.y);float u=(atan(A.z*2.-1.,A.y*2.-1.)/6.2831853+.5)*dr.x,v=min((g-dr.z)/(dr.w-dr.z),1.)*(dr.y-1.);int i=int(floor(u)),j=min(int(floor(v)),R-2);vec4 a=cr_(u-float(i)),b=cr_(v-float(j)),da=cd_(u-float(i)),db=cd_(v-float(j));vec3 P=vec3(0.),U=P,V=P;
  for(int y=0;y<4;y++){int r=clamp(j+y-1,0,R-1);for(int x=0;x<4;x++){vec3 q=texelFetch(drap,ivec2((i+x-1+C)%C,r),0).xyz;P+=q*a[x]*b[y];U+=q*da[x]*b[y];V+=q*a[x]*db[y];}}
  float k=smoothstep(dr.z,dr.z+.5,g);p=mix(p,P,k);vec3 n=cross(V,U);m=normalize(mix(normalize(m),n/max(length(n),1e-5),k));}`;
const VET=`attribute vec2 zn;${HAB.FORME}float vet(float k,vec3 f,vec3 a,vec2 z){return k<.5?epais(f,z):k>6.5?epais(vec3(a.x*5.2-2.6,a.y*6.+2.,a.z*4.-2.),vec2(0.))+.02*step(.5,tT):0.;}`;
const BASEV=SKIN+`attribute float kind;attribute vec3 aux,fc;${DRAP}${CUI}${VET}vec3 corps(out mat4 s,out vec3 m){s=skin_();m=mat3(s)*normal;vec3 p=(s*vec4(position,1.)).xyz;if(abs(kind-1.)<.4){drap_(aux,p,m);return p;}return p+normalize(m)*(bosse(kind,fc,aux)+vet(kind,fc,aux,zn));}`;
const VS=BASEV+`attribute vec4 tgt;varying vec3 vN,vP,vA,vF,vV;varying vec4 vT;varying vec2 vU,vZ;varying float vK;
#ifdef PEAU
 varying vec3 vR;
#endif
 void main(){mat4 s;vec3 m;vec4 p=modelMatrix*vec4(corps(s,m),1.);mat3 W=mat3(modelMatrix)*mat3(s);vP=p.xyz;vN=mat3(modelMatrix)*m;vT=vec4(W*tgt.xyz,tgt.w);vA=aux;vF=fc;vK=kind;vU=uv;vZ=zn;vV=(cameraPosition-vP)*W;
#ifdef PEAU
  vR=position;
#endif
  vec4 q=viewMatrix*p;if(kind>4.5&&kind<6.5)q.z+=.03;else if(kind>6.5)q.z+=.05;gl_Position=projectionMatrix*q;if(abs(kind-1.)<.4){vec3 nv=normalize(mat3(viewMatrix)*vN);vec4 b=projectionMatrix*(q+vec4(0.,0.,.10+.30*smoothstep(0.,.45,nv.z)*smoothstep(.6,2.,aux.x*12.),0.));gl_Position.z=b.z/b.w*gl_Position.w;}}`;
const VO=BASEV+`varying vec3 vA;varying float vK,vS;void main(){mat4 s;vec3 m;vA=aux;vK=kind;vS=zn.x<.5?fc.y:0.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(corps(s,m),1.);}`,
 FO=CUT+HAB.FORME+`uniform float soul,arm;varying vec3 vA;varying float vK,vS;void main(){if(vK>6.5){if(tedge(vA)<0.||tT>1.5&&tT<3.5||tT>4.5&&tT<8.5||tT>9.5)discard;}else if(vK>.5){if(vA.x*12.>hem(ang(vA)))discard;}else if(soul>.5&&vS<-7.4)discard;gl_FragColor=vec4(1.);}`;
const HV=HP+`attribute vec3 tg;attribute vec4 qa;attribute float so;`,
 VC=HV+`varying vec3 vN,vP,vG;varying vec4 vQ;varying float vO;void main(){mat3 R;vec4 p=modelMatrix*vec4(hp_(position,R),1.);vP=p.xyz;mat3 m=mat3(modelMatrix)*R;vN=m*normal;vG=m*tg;vQ=qa;vO=so;gl_Position=projectionMatrix*viewMatrix*p;}`,
 VCO=HV+`varying vec4 vQ;varying float vO;void main(){mat3 R;vQ=qa;vO=so;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(hp_(position,R),1.);}`,
 FCO=`varying vec4 vQ;varying float vO;uniform sampler2D meches;void main(){if(vO<.5&&texture2D(meches,vec2(vQ.x,1.-vQ.y)).r<.45)discard;gl_FragColor=vec4(1.);}`;
return{CUT_:CUT,VS,VO,FO,VC,VCO,FCO,PEAU_,TISSU,OEIL,CIL,CHEVEU}});
// ---------- armes, pièces de tenue, parures : la matière est lue par sommet (voir MAT dans armes.js)
const TEMPS=()=>TENUES.TEMPS;
const ombM=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
let arme_=null;const arme=()=>arme_||(arme_=new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},uniforms:{...U,temps:TEMPS()},vertexShader:`attribute vec3 col;attribute float mt;varying vec3 vN,vP,vC,vO,vF;varying float vM;void main(){vF=normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vC=col;vM=mt;vO=position;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:LUM+`uniform sampler2D tGrain,tCuir,tLin;uniform float temps;varying vec3 vC,vO,vF;varying float vM;
 float h1(float x){return fract(sin(x*127.1)*43758.5);}float h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
 float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec2 h2(vec3 p){return fract(sin(vec2(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1))))*43758.5);}
 float fen(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(float(x),float(y),float(z));vec2 h=h2(i+g);vec3 r=g+.15+.7*vec3(h,fract(h.x*7.+h.y*3.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;pret(g);int m=int(vM+.5);vec3 b=li(vC),n=g,c,of=normalize(vF);float gb,s=SHA,ao=1.;
  float us=br(vO*1.7)*.6+br(vO*6.3)*.4;
  if(m==1||m==2){n=grain3(tGrain,vO*.55,of,g,m==1?.10:.13,gb);float ray=br(vec3(vO.x*3.,vO.y*22.,vO.z*3.));float ro=(m==1?.22:.27)+.26*smoothstep(.42,.80,us)+.10*(ray-.5);b=m==1?mix(b*1.25+.05,b*.55,smoothstep(.62,.92,us)*.7):mix(b*1.2+vec3(.04,.02,0.),b*vec3(.46,.36,.30),smoothstep(.58,.90,us)*.75);c=metalP(b,n,VV,s,ao*mix(.8,1.05,gb),clamp(ro,.14,.7));}
  else if(m==3){float a=atan(vO.z,vO.x),v=br(vec3(a*5.,vO.y*.55,2.)),f=br(vec3(a*22.,vO.y*1.1,5.)),k=br(vec3(a*60.,vO.y*3.,9.));float h=f*.6+k*.4;b*=mix(.42,1.25,v)*mix(.62,1.18,h);n=bumpH(g,(h-.5)*.05,1.);c=mate(b,n,VV,s,ao,.58,.04);}
  else if(m==4){n=grain3(tCuir,vO*.8,of,g,.75,gb);b*=mix(.45,1.25,gb)*mix(.75,1.1,us);c=mate(b,n,VV,s,ao,.48,.045);}
  else if(m==5){n=grain3(tCuir,vO*.45,of,g,.42,gb);b*=mix(.75,1.12,us)*mix(.86,1.06,gb);c=mate(b,n,VV,s,ao,.72,.04);}
  else if(m==6){float w=fract((vO.y+atan(vO.z,vO.x)*.35)*1.75),h=sqrt(max(0.,1.-pow(abs(w*2.-1.),2.)));n=grain3(tLin,vO*1.1,of,g,.55,gb);n=bumpH(n,h*.035,1.);b*=mix(.45,1.08,h)*mix(.8,1.1,gb);c=mate(b,n,VV,s,ao,.86,.035);}
  else if(m==7){float d=fen(vO*1.55),q=.75+.25*sin(temps*2.2+vO.x*2.+vO.y);n=bumpH(g,smoothstep(0.,.35,d)*.09+us*.03,1.);c=mate(b*mix(.6,1.3,us),n,VV,s,smoothstep(0.,.3,d)*.7+.3,.42,.05);c+=vec3(2.4,.45,.04)*smoothstep(.34,.05,d)*q*.22+mix(vec3(2.6,.48,.04),vec3(6.,2.6,.5),smoothstep(.045,.0,d))*smoothstep(.085,.02,d)*q;}
  else if(m==8){float k=sin(vO.x*17.+vO.y*3.)+sin(vO.z*19.-vO.y*2.),f=br(vec3(vO.x*16.,vO.y*3.,vO.z*16.));n=bumpH(g,(f*.7+k*.15)*.09,1.);b*=mix(.45,1.35,f)*(1.+.12*k);c=mate(b,n,VV,s,ao,.80,.035)+RIM*b*pow(1.-max(dot(g,VV),0.),2.5)*.5;}
  else if(m==9){n=grain3(tGrain,vO*.5,of,g,.12,gb);n=bumpH(n,us*.03,1.);b*=mix(.55,1.25,us);c=mate(b,n,VV,s,ao,.24,.06)+env(reflect(-VV,n),.24)*.05;}
  else if(m==10){float f=max(dot(g,VV),0.);c=b*(1.15+.75*f*f)*(1.+.12*sin(temps*2.4))+vec3(.10)*f*f*f;}
  else if(m==11){vec3 q=reflect(-VV,g);float f=pow(1.-max(dot(g,VV),0.),2.);c=b*(amb(g)*.8+KEY*(max(dot(g,Ld),0.)*.30+.10)*s)+env(refract(-VV,g,.72),.05)*b*.75+env(q,.04)*(.05+.6*f)+KEY*s*ggx(g,VV,Ld,.12)*.10;}
  else if(m==12)c=mate(b,g,VV,s,ao,.86,.035);
  else{n=grain3(tCuir,vO*.35,of,g,.20,gb);b*=mix(.80,1.10,us);c=mate(b,n,VV,s,ao,.62,.04);}
  gl_FragColor=vec4(tone(c),1.);}`}));
// objet d'une seule couleur ; shine : métal
const uni=(c,shine=0)=>new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},uniforms:{...U,base:{value:new T.Color(c)}},vertexShader:'varying vec3 vN,vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:LUM+`uniform vec3 base;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;pret(n);gl_FragColor=vec4(${shine?'metal(base,n,0.)':'toon(base,n,0.,0.)'},1.);}`});
// ombre douce posée au sol, sous un corps
const flou=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const u=i/10;g.addColorStop(u,`rgba(255,255,255,${Math.pow(1-u*u,1.7).toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)};
// sol invisible qui ne montre que les ombres (loge, vignettes)
const solM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,f:{value:.62}},vertexShader:'varying vec3 vN,vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:LUM+'uniform float f;void main(){float s=sha(vP,vec3(0.,1.,0.),4.5);gl_FragColor=vec4(.05,.025,.015,(1.-s)*f*smoothstep(12.,5.,length(vP.xz)));}'});
// ---------- la carte des ombres
let prets=new WeakSet();const M1=new T.Matrix4(),DEMI=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),Pc=V();
// taille de la carte des ombres : 2048, ou 1024 pour l'image fluide
const finesse=n=>{if(n===SM)return;SM=n;rt.setSize(n,n);rt.depthTexture.image.width=rt.depthTexture.image.height=n;rt.depthTexture.needsUpdate=true;prets=new WeakSet()};
const ombres=(R,scene,groupes,c,rad,flouS=.034)=>{const gl=R.getContext(),L=U.Ld.value,caches=[],mis=[];
 for(const o of scene.children)if(o.visible&&!groupes.includes(o)){o.visible=false;caches.push(o)}
 scene.updateMatrixWorld();for(const g of groupes)g.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isLine))return;mis.push(o)});
 for(const o of mis){const q=o.userData.omb;if(!q||o.isPoints){o.visible=false;o.userData.vu=1;continue}o.userData.m0=o.material;o.material=q.isMaterial?q:q.m;if(q.g){o.userData.g0=o.geometry;o.geometry=q.g}}
 cS.left=cS.bottom=-rad;cS.right=cS.top=rad;const D=Math.min(125,rad*2+30);cS.far=D*2;Pc.copy(c);
 // la carte avance par pas entiers : l'ombre ne scintille pas quand la caméra bouge
 cS.position.copy(Pc).addScaledVector(L,D);cS.lookAt(Pc);cS.updateMatrixWorld();{const p=Pc.clone().applyMatrix4(cS.matrixWorldInverse),u=2*rad/SM,dx=p.x,dy=p.y;const o=V(0,0,0).applyMatrix4(cS.matrixWorldInverse),ax=((o.x/u)%1)*u,ay=((o.y/u)%1)*u;const ex=V(1,0,0).transformDirection(cS.matrixWorld),ey=V(0,1,0).transformDirection(cS.matrixWorld);cS.position.addScaledVector(ex,ax).addScaledVector(ey,ay);cS.updateMatrixWorld()}
 cS.updateProjectionMatrix();U.shT.value=flouS/rad;U.shM.value.copy(DEMI).multiply(cS.projectionMatrix).multiply(cS.matrixWorldInverse);
 const auto=R.autoClear;R.autoClear=true;const cc=R.getClearColor(new T.Color),ca=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();const fond=scene.background;scene.background=null;R.render(scene,cS);scene.background=fond;R.setRenderTarget(null);R.setClearColor(cc,ca);R.autoClear=auto;
 for(const o of mis){const u=o.userData;if(u.vu){o.visible=true;delete u.vu;continue}o.material=u.m0;delete u.m0;if(u.g0){o.geometry=u.g0;delete u.g0}}for(const o of caches)o.visible=true;
 if(!prets.has(R)){const t=R.properties.get(rt.depthTexture).__webglTexture;if(t){prets.add(R);R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);R.state.unbindTexture()}}};
// ---------- le fond flou : l'arène au loin, hors de la mise au point
const plein=(fs,u)=>{const s=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;'+fs}));m.frustumCulled=false;s.add(m);s.autoUpdate=false;return{s,u:m.material.uniforms}},camP=new T.Camera();
let fA,fB,pF,pC;const taille=new T.Vector2;
// dessine le fond (o.dessine) en petit, le floute, puis le pose à l'écran ; k : force du flou, 1 pour un duel
const fond=(R,dessine,k=1)=>{R.getDrawingBufferSize(taille);const w=Math.max(2,Math.round(taille.x*.5)),h=Math.max(2,Math.round(taille.y*.5));
 if(!fA){const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter};fA=new T.WebGLRenderTarget(w,h,o);fB=new T.WebGLRenderTarget(w,h,{...o,depthBuffer:false});
  pF=plein(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float q=0.;for(int i=0;i<22;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/22.);vec3 x=texture2D(t,u+vec2(cos(a),sin(a))*r*d).rgb;float w=1.+2.5*smoothstep(.72,1.,dot(x,vec3(.33)));c+=x*w;q+=w;}gl_FragColor=vec4(c/q,1.);}`,{t:{value:null},d:{value:new T.Vector2}});
  pC=plein(`uniform sampler2D t;uniform vec2 d;uniform float v;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854+.4;c+=texture2D(t,u+vec2(cos(a),sin(a))*d).rgb;}c/=8.;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.88);c=mix(c,c*c*(3.-2.*c),.35)*.95;c*=1.-v*smoothstep(.35,.85,length((u-.5)*vec2(.9,1.)));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new T.Vector2},v:{value:.38}})}
 if(fA.width!==w||fA.height!==h){fA.setSize(w,h);fB.setSize(w,h)}
 const e=.0068*k,a=h/w;R.setRenderTarget(fA);R.clear();dessine();pF.u.t.value=fA.texture;pF.u.d.value.set(e*a,e);R.setRenderTarget(fB);R.render(pF.s,camP);R.setRenderTarget(null);R.clear();pC.u.t.value=fB.texture;pC.u.d.value.set(e*a*.38,e*.38);const auto=R.autoClear;R.autoClear=false;R.render(pC.s,camP);R.clearDepth();R.autoClear=auto};
// ---------- effets : éclat d'un coup, poussière
const eclat=()=>new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{k:{value:1},r:{value:0}},vertexShader:'varying vec2 u;uniform float r;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float c=cos(r),s=sin(r);p.xy+=mat2(c,s,-s,c)*position.xy*length(modelMatrix[0].xyz)*1.35;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec2 u;uniform float k;float h(float x){return fract(sin(x*91.7)*43758.5);}void main(){float a=atan(u.y,u.x),r=length(u),e=0.;for(int i=0;i<3;i++){float n=9.+float(i)*7.,q=(a/6.2832+.5)*n+float(i)*.37,j=floor(q),f=abs(fract(q)-.5)*2.,L=(.45+.55*h(j+float(i)*31.))*(.35+.75*sqrt(k));e+=smoothstep(1.,.2,f/(.10+.55*smoothstep(L,.0,r)*.35))*smoothstep(L,L*.55,r)*smoothstep(L*.9*k,L*k+.12,r+.10)*.8;}float c=exp(-r*r*(14.+40.*k))*(1.-k);float d=1.-k;vec3 l=vec3(1.,.72,.34)*e*d*1.5+vec3(1.,.93,.78)*c*2.+vec3(1.,.55,.2)*exp(-r*r*5.)*.35*d*d;gl_FragColor=vec4(l,clamp(max(l.r,.0)*.35,0.,1.));}'});
const poussiere=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:0},k:{value:0},g:{value:0},c:{value:new T.Color('#f5cc8f')}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*vec2(length(modelMatrix[0].xyz));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform float a,k,g;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(u),q=n(u*2.3+g)*.6+n(u*5.+g*2.)*.3+n(u*11.-g)*.1;float al=a*smoothstep(1.,.1,r+(.5-q)*.9)*(.45+.9*q);gl_FragColor=vec4(c*(.72+.42*q+.12*u.y),al);}'});
return{eclat,poussiere,LUM,POILS,U,tex,PEAUX,base,init,regle,corps,arme,uni,ombM,flou,solM,ombres,finesse,fond,V}})();
