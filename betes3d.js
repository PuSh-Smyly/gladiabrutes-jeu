/* Les animaux de « Sable et gnons » en 3D : un seul maillage par espèce (betes/*.json), plié par des os.
   BETES3D.charge([especes]) lit les modèles ; BETES3D.cree(espece, {leger, robe}) rend un animal :
     .o (objet 3D), .joue(geste), .vit (0 à l'arrêt, 1 au galop), .avance(secondes), .geste, .t
   Gestes : mord, patte (l'ours se dresse), rugit, touche, esquive, mort. IMPACT donne l'instant du choc de chacun.
   Les modèles sont fabriqués par etapes/sculpte.txt et etapes/especes.txt (programmes Python). */
window.BETES3D=(()=>{
const T=THREE,PI=Math.PI,{sin,cos,max,min,abs,exp}=Math;
const lisse=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},bosse=(a,b,c,d,x)=>lisse(a,b,x)*(1-lisse(c,d,x));
// ---------- lecture des modèles : g corps, r mèches (crinière, collerette, queue), l et q les mêmes en léger pour les raids
const M={},cours={},un=(s,Ty)=>new Ty(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const flot=(l,k)=>Float32Array.from(l,x=>x*k),att=(g,k,v,s)=>g.setAttribute(k,new T.BufferAttribute(v,s));
const geo=(d,C)=>{const g=new T.BufferGeometry(),F=un(d.f,Uint16Array),H=un(d.h,Uint8Array);
 att(g,'position',flot(un(d.p,Int16Array),.002),3);att(g,'normal',flot(un(d.v,Int8Array),1/127),3);att(g,'tg',flot(un(d.t,Int8Array),1/127),3);att(g,'col',flot(un(d.c,Uint8Array),1/255),3);att(g,'mt',Float32Array.from(un(d.m,Uint8Array)),1);att(g,'hl',flot(H,.01),1);att(g,'bi',Float32Array.from(un(d.i,Uint8Array)),4);att(g,'bw',flot(un(d.w,Uint8Array),1/255),4);g.setIndex(new T.BufferAttribute(F,1));
 // le pelage : les mêmes points, dessinés en couches de plus en plus hautes
 const f=[],Q=g.attributes.mt.array;for(let i=0;i<F.length;i+=3)if(Q[F[i]]===13&&H[F[i]]>2&&H[F[i+1]]>2&&H[F[i+2]]>2)f.push(F[i],F[i+1],F[i+2]);const p=C=>{const q=new T.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new T.BufferAttribute(Uint16Array.from(f),1));q.setAttribute('ly',new T.InstancedBufferAttribute(Float32Array.from({length:C},(_,i)=>(i+1)/C),1));q.instanceCount=C;return q};
 return{g,poil:f.length?C.map(p):null}};
const meche=d=>{if(!d)return null;const n=d.n,S=d.ns,m=S+1,v=n*m*2,P=un(d.p,Int16Array),N=un(d.v,Int8Array),D=un(d.t,Int8Array),C=un(d.c,Uint8Array),I=un(d.i,Uint8Array),W=un(d.w,Uint8Array),Q=un(d.q,Uint8Array),p=new Float32Array(v*3),nn=new Float32Array(v*3),tg=new Float32Array(v*3),qa=new Float32Array(v*4),co=new Float32Array(v*3),bi=new Float32Array(v*4),bw=new Float32Array(v*4),F=new Uint32Array(n*S*6);let k=0,f=0;const X=Array.from({length:m},()=>[0,0,0]);
 for(let c=0;c<n;c++){const l=Q[c*7]/255*4,lv=Q[c*7+1]/255*1.5,po=Q[c*7+2]/510,e=Q[c*7+3]/255,u0=Q[c*7+4]/255,r=Q[c*7+5],fl=r&1,cl=r/255,A=[0,1,2].map(j=>N[c*3+j]/127),B=[0,1,2].map(j=>D[c*3+j]/127);
  for(let j=0;j<m;j++){const t=j/S,dr=lisse(.45,.8,lv),h=l*lv*(sin(min(1,t*1.25)*PI*.62)*(1-dr)+t*(1-.1*t)*dr)+.01,g=l*t*(1-.15*t);for(let i=0;i<3;i++)X[j][i]=P[c*3+i]*.002+A[i]*h+B[i]*g;X[j][1]-=l*po*t*t}
  for(let j=0;j<m;j++){const t=j/S,a=X[max(0,j-1)],b=X[min(S,j+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ld=Math.hypot(...d)||1;d[0]/=ld;d[1]/=ld;d[2]/=ld;let o=[d[1]*A[2]-d[2]*A[1],d[2]*A[0]-d[0]*A[2],d[0]*A[1]-d[1]*A[0]];const lo=Math.hypot(...o)||1;o=o.map(x=>x/lo);const w=[o[1]*d[2]-o[2]*d[1],o[2]*d[0]-o[0]*d[2],o[0]*d[1]-o[1]*d[0]],hw=e*.5*(1-.45*t*t)*min(1,.7+t*2);
   for(let s=-1;s<2;s+=2){for(let i=0;i<3;i++){p[k*3+i]=X[j][i]+o[i]*hw*s;nn[k*3+i]=w[i]+o[i]*.28*s;tg[k*3+i]=d[i];co[k*3+i]=(C[c*6+i]+(C[c*6+3+i]-C[c*6+i])*t)/255}qa[k*4]=u0*(1-.16)+(fl?(s+1)/2:(1-s)/2)*.16;qa[k*4+1]=t;qa[k*4+2]=cl;qa[k*4+3]=Q[c*7+6]/255;for(let i=0;i<4;i++){bi[k*4+i]=I[c*4+i];bw[k*4+i]=W[c*4+i]/255}k++}
   if(j<S){const o=k-2;F[f++]=o;F[f++]=o+2;F[f++]=o+1;F[f++]=o+1;F[f++]=o+2;F[f++]=o+3}}}
 const g=new T.BufferGeometry();att(g,'position',p,3);att(g,'normal',nn,3);att(g,'tg',tg,3);att(g,'qa',qa,4);att(g,'col',co,3);att(g,'bi',bi,4);att(g,'bw',bw,4);g.setIndex(new T.BufferAttribute(F,1));return g};
const COUCHES={loup:[16,10,6],ours:[16,10,6],hyene:[12,8,5],chien:[8,6,4],lion:[8,6,4],serpent:[1]};
const charge=l=>Promise.all([...new Set(l)].filter(k=>k&&!M[k]).map(k=>cours[k]||=fetch(`betes/${k}.json`).then(r=>{if(!r.ok)throw Error(k);return r.json()}).then(d=>LUMIERE.tex('pelage.png',1).w.then(()=>LUMIERE.tex('meches.png').w).then(()=>{const zs=un(d.g.p,Int16Array);let a=1e9,b=-1e9;for(let i=2;i<zs.length;i+=3){a=min(a,zs[i]);b=max(b,zs[i])}M[k]={mi:k==='serpent'?0:(a+b)*.001,g:geo(d.g,COUCHES[k]),l:geo(d.l,[4]),r:meche(d.r),q:meche(d.q),os:d.os,pere:d.pere,n:d.os.length}})).catch(e=>{delete cours[k];throw e})));
// ---------- matières : pelage en couches, crinière en mèches, écailles, œil, truffe, crocs, cuir et métal ; lumière commune (lumiere.js)
const OS=19,pli=`attribute vec4 bi,bw;uniform vec4 B[${OS*3}];
 void os(out vec4 a,out vec4 b,out vec4 c){a=b=c=vec4(0.);for(int i=0;i<4;i++){float w=i==0?bw.x:i==1?bw.y:i==2?bw.z:bw.w;int k=int((i==0?bi.x:i==1?bi.y:i==2?bi.z:bi.w)+.5)*3;a+=w*B[k];b+=w*B[k+1];c+=w*B[k+2];}}`;
const VS=pli+`attribute vec3 col,tg;attribute float mt,hl;
 #ifdef POIL
 attribute float ly;varying float vL;
 #endif
 varying vec3 vN,vP,vC,vO,vG,vT;varying float vM,vH;void main(){vec4 a,b,c;os(a,b,c);vec3 q=position;
 #ifdef POIL
 vL=ly;q+=hl*(normal*.46*ly+tg*(.35*ly+.80*ly*ly));
 #endif
 vec4 u=vec4(q,1.);vec3 p=vec3(dot(a,u),dot(b,u),dot(c,u));vec4 v=modelMatrix*vec4(p,1.);vP=v.xyz;mat3 W=mat3(modelMatrix)*transpose(mat3(a.xyz,b.xyz,c.xyz));vN=W*normal;vG=normal;vT=W*tg;vC=col;vM=mt;vH=hl;vO=position;gl_Position=projectionMatrix*viewMatrix*v;
 #ifdef POIL
 if(hl<.02)gl_Position=vec4(2.,2.,2.,1.);
 #endif
 }`;
// un poil se lit dans la texture pelage, posée à plat selon la face de la peau : mêmes repères pour toutes les couches
const TOISON=`uniform sampler2D pelage;varying vec3 vC,vO,vG,vT;varying float vM,vH;uniform vec3 robe;uniform vec4 eclair;
  vec4 toison(vec3 o,vec3 g,float h,out float lod){vec3 w=abs(g);vec2 p,dx,dy;vec3 X=dFdx(o),Y=dFdy(o);if(w.x>w.y&&w.x>w.z){p=o.zy;dx=X.zy;dy=Y.zy;}else if(w.y>w.z){p=o.xz+7.3;dx=X.xz;dy=Y.xz;}else{p=o.xy+3.1;dx=X.xy;dy=Y.xy;}
   float K=SERRE;vec3 c=texture2DGradEXT(pelage,p*.115,dx*.115,dy*.115).rgb,c2=texture2DGradEXT(pelage,p*.115+.37,dx*.115,dy*.115).rgb;p+=(vec2(c.b,c2.b)-.5)*vH*h*1.5;p*=K;dx*=K*1.3;dy*=K*1.3;lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))*262144.+1e-6));
   // de loin, les brins grossissent pour rester nets : deux tailles mêlées
   float n=clamp(lod-.35,0.,.3+1.8*smoothstep(.12,.5,vH)),n0=floor(n),k0=exp2(-n0);vec3 q=texture2DGradEXT(pelage,p*k0,dx*k0,dy*k0).rgb;if(n>0.)q=mix(q,texture2DGradEXT(pelage,p*k0*.5+.21,dx*k0*.5,dy*k0*.5).rgb,n-n0);lod=max(0.,lod-n);float fl=smoothstep(1.4,3.6,lod);vec4 t=vec4(q,c.b);t.g=mix(t.g,.5,fl*.8);t.r=mix(t.r,.42,fl*.7);return t;}
  // lumière d'un brin : T le long du poil, h de la racine (0) à la pointe (1)
  vec3 brin(vec3 b,vec3 g,vec3 T,float h,float s,float ao){float sn=dot(T,Ld),k=sqrt(max(0.,1.-sn*sn)),nl=clamp(dot(g,Ld)*.70+.30,0.,1.),oc=mix(.16,1.,h);vec3 c=b*(KEY*nl*mix(1.,k,.45)*s*.50*mix(.35,1.,h)+amb(g)*ao*oc*1.15);
   vec3 H=normalize(VV+Ld);float th=dot(T,H),q=sqrt(max(0.,1.-th*th));c+=KEY*s*smoothstep(-.1,.5,dot(g,Ld))*h*(sqrt(b+.002)*b*pow(q,20.)*.62+vec3(1.,.95,.88)*sqrt(b+.01)*pow(q,90.)*.085);
   float ri=pow(1.-max(dot(g,VV),0.),2.4);return c+(RIM*(b+.02)*.65*smoothstep(-.4,.5,dot(g,RD))+amb(g)*b*.9)*ri*h;}
`;
const FS=LUMIERE.LUM+TOISON+`uniform sampler2D tGrain,tCuir;
  float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  void main(){vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;pret(g);int m=int(vM+.5);vec3 b=li(vC),n=g,of=normalize(vG),c;float s=SHA,gb,ao=clamp(.60+.40*smoothstep(-1.,.35,of.y),0.,1.);float di=length(cameraPosition-vP),pres=smoothstep(190.,45.,di);
   if(m==13){b*=robe*robe;float lod;vec4 t=toison(vO,of,.0,lod);float ras=smoothstep(.22,.06,vH);float h=mix(.5,t.r,pres);b*=mix(.75,1.22,t.g*pres+(1.-pres)*.5)*mix(.86,1.12,t.w);n=bumpH(g,h*mix(.012,.028,ras)*pres*smoothstep(3.6,1.4,lod),1.);n=normalize(mix(g,n,.8));vec3 T=normalize(vT+n*(h-.5)*.35*(1.-smoothstep(1.4,3.6,lod)));c=brin(b,n,T,mix(mix(mix(.10,.55,h),mix(.55,1.,h),ras),.62,smoothstep(1.4,3.6,lod)),s,ao);}
   else if(m==14){float gr=vH*10.;vec2 q=vec2(atan(vO.x,vO.y-.95)*5.2,vO.z*4.6)*gr;q.x+=.5*mod(floor(q.y),2.);if(of.y<-.42)q=vec2(.5+vO.x*.35,vO.z*3.4);vec2 f=fract(q)-.5;float e=length(f*vec2(1.,.82)+vec2(0.,-.10)),h=smoothstep(.60,.18,e),car=smoothstep(.10,.0,abs(f.x))*smoothstep(.5,.1,abs(f.y));float r0=hh(floor(q));b*=mix(.30,1.12,h)*(.84+.32*r0);n=bumpH(g,(h*.050+car*.012)/max(gr,.3)*pres,1.);n=grain3(tGrain,vO*1.5,of,n,.10,gb);c=mate(b,n,VV,s,ao*mix(.55,1.,h),mix(.62,.33,h),.05);float iri=pow(1.-max(dot(n,VV),0.),2.);c+=env(reflect(-VV,n),.32)*mix(vec3(.05),vec3(.03,.07,.06),iri)*h*.8;}
   // œil : iris rayonnant, pupille ronde (15) ou fendue (18), cornée brillante
   else if(m==15||m==18){vec3 G=normalize(vT);float cg=dot(g,G);vec3 ux=normalize(cross(vec3(0.,1.,0.),G)),uy=cross(G,ux);vec3 V2=normalize(VV);vec3 gp=normalize(g-V2*.10*(1.-cg));vec2 e=vec2(dot(gp,ux),dot(gp,uy));float r=length(e),an=atan(e.y,e.x);float R=.80,pu=m==18?length(e*vec2(4.2,1.05))*.55:r;float fib=.70+.30*sin(an*37.+sin(an*9.)*2.)*smoothstep(.2,.7,r)+.18*sin(an*71.);vec3 ir=b*fib*mix(1.25,.55,smoothstep(.45,R,r));ir=mix(ir,b*vec3(.55,.28,.10),smoothstep(.42,.28,r)*.6);c=mix(ir,vec3(.030,.020,.016),smoothstep(R-.10,R+.02,r));c=mix(vec3(.004),c,smoothstep(.27,.34,pu));if(cg<0.)c=vec3(.02,.014,.012);
    float d=clamp(dot(g,Ld)*.6+.4,0.,1.);c=c*(KEY*d*mix(.35,1.,s)*.62+amb(g)*1.1)*smoothstep(1.35,.2,e.y+.55);vec3 rf=reflect(-VV,g);c+=env(rf,.06)*mix(.05,.5,pow(1.-max(dot(g,VV),0.),4.))+KEY*mix(.3,1.,s)*pow(max(dot(g,normalize(VV+Ld)),0.),900.)*2.2+vec3(.9)*pow(max(dot(rf,normalize(vec3(-.25,.75,.55))),0.),220.)*.35;}
   else if(m==16){float gr;n=grain3(tGrain,vO*2.2,of,g,.10,gr);c=mate(b*mix(.80,1.12,gr),n,VV,s,ao,.26,.055);float bt=pow(clamp(1.-dot(g,VV),0.,1.),2.);c+=b*(KEY*s*.10+amb(g)*.5)*bt;}
   else if(m==17){float gr;n=grain3(tCuir,vO*2.6,of,g,.75,gr);c=mate(b*mix(.6,1.15,gr),n,VV,s,ao,.30,.05)+env(reflect(-VV,n),.25)*.05*gr;}
   else if(m==19){n=grain3(tGrain,vO*1.8,of,g,.22,gb);c=mate(b*mix(.8,1.1,gb),n,VV,s,ao*.8,.16,.045)+b*KEY*.05;}
   else if(m==2||m==1){n=grain3(tGrain,vO*.8,of,g,.16,gb);b=vec3(.62,.36,.13);c=metalP(b*mix(.7,1.2,gb),n,VV,s,ao,.27);}
   else{n=grain3(tCuir,vO*.55,of,g,.55,gb);b*=mix(.55,1.2,gb);c=mate(b,n,VV,s,ao,.45,.045);}
   gl_FragColor=vec4(mix(tone(c),eclair.rgb,eclair.a),1.);}`;
const FP=LUMIERE.LUM+TOISON+`varying float vL;
  void main(){vec3 of=normalize(vG);float lod;vec4 t=toison(vO,of,vL,lod);float l=mix(.62,1.,t.w)*mix(.72,1.,smoothstep(.02,.35,vH)),e=t.r*(1.+lod*.10)*l*1.12-vL*.92-smoothstep(3.6,4.6,lod)*smoothstep(.40,.10,vH)*1.2,al=clamp(e/max(fwidth(t.r)*.9,.05)+.5,0.,1.);if(al<.25)discard;
   vec3 g=normalize(vN);if(dot(g,cameraPosition-vP)<0.)g=normalize(g+normalize(cameraPosition-vP)*.6);pret(g);vec3 b=li(vC)*robe*robe;float fl=smoothstep(1.4,3.6,lod),ha=mix(clamp(vL/max(l,.2),0.,1.),.62,fl);b*=mix(mix(.62,1.38,t.g),mix(.75,1.22,t.g),fl)*mix(.86,1.12,t.w);
   vec3 T=normalize(vT*mix(.25+1.5*vL,1.,fl)+(g*.55+vec3(t.g-.5,t.w-.5,t.g-.5)*.35)*(1.-fl));float ao=clamp(.60+.40*smoothstep(-1.,.35,of.y),0.,1.);vec3 c=brin(b,normalize(g+vT*.22*vL*(1.-fl)),T,ha,SHA,ao);gl_FragColor=vec4(mix(tone(c),eclair.rgb,eclair.a),al);}`;
const VR=pli+`attribute vec3 col,tg;attribute vec4 qa;varying vec3 vN,vP,vG,vC;varying vec4 vQ;varying float vO;void main(){vec4 a,b,c;os(a,b,c);vec4 q=vec4(position,1.);vec3 p=vec3(dot(a,q),dot(b,q),dot(c,q));vec4 v=modelMatrix*vec4(p,1.);vP=v.xyz;mat3 W=mat3(modelMatrix)*transpose(mat3(a.xyz,b.xyz,c.xyz));vN=W*normal;vG=W*tg;vC=col;vQ=vec4(qa.xyz,mix(qa.w,1.08,smoothstep(0.,.75,qa.y)));vO=0.;gl_Position=projectionMatrix*viewMatrix*v;}`;
const unis=(B,o)=>({...LUMIERE.U,B,...o,pelage:{value:LUMIERE.tex('pelage.png',1)},meches:{value:LUMIERE.tex('meches.png')}});
// bords fondus sans percer l'image
const FR={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
const peau=(U,nbo)=>new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},defines:{NBO:nbo,SERRE:'.52'},uniforms:U,vertexShader:VS,fragmentShader:FS});
const poil=(U,nbo)=>new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:true,...FR,extensions:{derivatives:true},defines:{POIL:1,NBO:nbo,SERRE:'.52'},uniforms:U,vertexShader:VS,fragmentShader:FP});
const crin=(U,nbo)=>new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:true,...FR,extensions:{derivatives:true},defines:{NBO:nbo},uniforms:U,vertexShader:VR,fragmentShader:LUMIERE.LUM+'varying vec3 vC;uniform vec3 robe;uniform vec4 eclair;\n#define hair (li(vC)*robe*robe)\n'+LUMIERE.corps().CHEVEU.replace('uniform vec3 hair;','').replace('gl_FragColor=vec4(tone(c),al)','gl_FragColor=vec4(mix(tone(c),eclair.rgb,eclair.a),al)')});
const ombre=B=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{B},vertexShader:pli+'attribute vec3 tg;attribute float hl;void main(){vec4 a,b,c;os(a,b,c);vec4 q=vec4(position-normal*.07,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(dot(a,q),dot(b,q),dot(c,q),1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
const ombreR=(B,mc)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{B,meches:mc},vertexShader:pli+'attribute vec4 qa;varying vec2 u;void main(){vec4 a,b,c;os(a,b,c);u=qa.xy;vec4 q=vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(dot(a,q),dot(b,q),dot(c,q),1.);}',fragmentShader:'uniform sampler2D meches;varying vec2 u;void main(){if(texture2D(meches,vec2(u.x,1.-u.y)).r<.45)discard;gl_FragColor=vec4(1.);}'});
// ---------- tempérament : fréquence du galop, amplitude des pattes, demi-largeur couché, longueur devant et derrière le milieu
const ALLURE={chien:{f:15,a:.98,l:1.5,av:7.6,h:9.6},loup:{f:13,a:.92,l:1.5,av:9.4,h:11.6},hyene:{f:12.5,a:.80,l:1.6,av:8.4,h:11.6},ours:{f:9.5,a:.62,l:2.7,av:11.4,h:12},lion:{f:11,a:.86,l:2.1,av:10.2,h:14},serpent:{f:9,a:1,l:.7,av:8.5,h:6}};
const DUREE={mord:.62,patte:1.2,rugit:1.45,touche:.38,esquive:.46,mort:.6,coup:.62},IMPACT={mord:.27,patte:.62,rugit:.35};
const ROBES={chien:[[1,1,1],[.62,.60,.66],[1.30,1.36,1.42]],hyene:[[1,1,1],[.88,.84,.86]]};
class Animal{constructor(k,{leger=0,robe=0}={}){this.k=k;const m=this.m=M[k],U={value:Array.from({length:OS*3},(_,i)=>new T.Vector4(i%3===0?1:0,i%3===1?1:0,i%3===2?1:0,0))};this.B=U.value;this.o=new T.Group();const E=this.eclair={value:new T.Vector4(1,1,1,0)},R=this.robe={value:new T.Vector3(1,1,1)},X=unis(U,{eclair:E,robe:R}),L=leger?m.l:m.g,q=leger?m.q:m.r,n=leger?7:10,met=(g,mat,omb)=>{const b=new T.Mesh(g,mat);if(omb)b.userData.omb=omb;b.frustumCulled=false;this.o.add(b);return b};
  met(L.g,peau(X,n),ombre(U));this.poils=null;if(L.poil){this.poils=met(L.poil[0],poil(X,n>7?6:4));this.L=L}if(q)met(q,crin(X,n>7?8:5),ombreR(U,X.meches));
  this.mi=m.mi;const r=ROBES[k]?.[robe];if(r)R.value.set(...r);this.al=ALLURE[k];this.geste='';this.t=0;this.vie=Math.random()*9;this.ph=Math.random()*6;this.vit=0;this.v=0;this.mort=false;this.col=0;this.w=Array.from({length:m.n},()=>new T.Matrix4());this.rx=new Float32Array(m.n);this.ry=new Float32Array(m.n);this.rz=new Float32Array(m.n);this.avance(0)}
 // finesse du pelage : 0 toutes les couches, 1 moyenne, 2 légère
 finesse(i){if(this.L&&this.L.poil[i])this.poils.geometry=this.L.poil[i];return this}
 joue(n){if(this.mort&&n!=='mort')return this;if(n==='mort')this.mort=true;this.geste=n;this.t=0;return this}
 // éclat blanc quand il est touché, vert quand il est empoisonné
 teinte(c,k=.5,d=.18){const q=new T.Color(c);this.eclair.value.set(q.r,q.g,q.b,k);this.col=d;this.k0=k;this.d0=d}
 avance(ds){this.vie+=ds;this.t+=ds;this.v+=(this.vit-this.v)*(1-exp(-ds*14));this.ph+=ds*this.al.f*(.55+.45*this.v);if(this.geste&&this.geste!=='mort'&&this.t>DUREE[this.geste])this.geste='';if(this.col>0){this.col-=ds;this.eclair.value.w=max(0,this.k0*this.col/this.d0)}
  this.rx.fill(0);this.ry.fill(0);this.rz.fill(0);const p=this.p={x:0,y:0,z:0,rx:0,ry:0,rz:0};this.k==='serpent'?this.rampe(p):this.quatre(p);this.pose(p);return this}
 quatre(p){const{rx,ry,rz,al,t,geste:g,k}=this,v=this.v,a=this.vie,b=sin(a*2.4),F=this.ph;
  // au repos : il respire, tourne la tête, remue la queue
  const q=1-v,reg=sin(a*.7)*.5+sin(a*.31+1)*.5;p.y-=.07*(1+b)*q;rx[2]+=(.05*b-.02)*q;ry[2]+=.20*reg*q;ry[3]+=.26*reg*q;rx[3]+=.04*sin(a*1.3)*q;rx[4]+=(k==='chien'?.10+.05*b:.02+.02*b)*q;const rq=k==='chien'?[9,.42]:k==='loup'?[2,.14]:k==='lion'?[1.7,.24]:[3,.12];ry[5]+=sin(a*rq[0])*rq[1];ry[6]+=sin(a*rq[0]-.9)*rq[1]*1.2;for(const i of[7,10,13,16])rx[i]+=.012*b*q;
  // galop : les pattes arrière poussent, le dos se plie et se détend
  if(v>.01){const A=al.a*v,s=sin(F),c=cos(F);p.y+=v*(.55*al.a*(1+sin(F+.6)));p.rx+=v*.13*cos(F+.4);rx[1]+=v*.16*s;rx[2]+=v*(.18-.12*s);rx[3]-=v*(.10-.10*s);rx[4]+=v*.22;rx[5]-=v*.35;rx[6]+=v*.2*s;
   for(const[i,d,ar]of[[7,.0,0],[10,.65,0],[13,2.7,1],[16,3.3,1]]){const u=F+d,x=sin(u),pl=max(0,cos(u));rx[i]+=A*(x*1.0+(ar?-.10:.0));if(ar){rx[i+1]+=A*pl*1.1;rx[i+2]-=A*pl*.9-.25*A*x}else{rx[i+1]+=A*pl*1.5;rx[i+2]+=A*(pl*.7-.2)}}}
  if(g==='mord'||g==='coup'){const s=bosse(0,.09,.10,.18,t),e=bosse(.10,.24,.30,.50,t),o=bosse(.04,.20,.255,.285,t),sec=bosse(.27,.31,.42,.56,t);p.y-=s*.9;p.z-=s*.8;p.rx+=s*.12-e*.30;for(const i of[7,10]){rx[i]+=-e*1.15+s*.35;rx[i+1]+=e*.35-s*.5;rx[i+2]+=e*.35}for(const i of[13,16]){rx[i]+=e*.95-s*.35;rx[i+1]+=-e*.35+s*.5;rx[i+2]+=e*.45-s*.3}rx[2]+=-s*.25+e*.18;rx[3]+=-o*.42+e*.12;rx[4]+=o*.70;ry[2]+=sec*sin(t*46)*.24;ry[3]+=sec*sin(t*46+.5)*.26;rx[5]-=e*.4}
  if(g==='patte'){const m=bosse(.0,.42,.58,.95,t),h=bosse(.18,.44,.52,.63,t),b2=bosse(.53,.63,.70,1.05,t);p.rx-=m*1.02;p.y+=m*.4;p.z-=m*1.2;for(const i of[13,16]){rx[i]+=m*.95;rx[i+1]+=m*.15;rx[i+2]-=m*.08}rx[10]+=-h*1.75-b2*.55-m*.25;rx[11]+=-h*.10+m*.35;rx[12]+=h*.5;rz[10]+=h*.35;rx[7]+=-m*.75-h*.35;rx[8]+=m*.75;rx[2]+=m*.42;rx[3]+=m*.40-h*.25;rx[4]+=bosse(.12,.35,.7,1,t)*.58;ry[1]+=h*.22-b2*.30}
  if(g==='rugit'){const m=bosse(0,.28,1.05,1.42,t),f=sin(t*52)*.022*m;p.z-=m*.3;p.rx-=m*.06;rx[1]-=m*.07;rx[2]-=m*.42;rx[3]-=m*.12-f;ry[3]+=sin(t*7)*.16*m;rx[4]+=m*.72+f*2;for(const i of[7,10]){rx[i]-=m*.16;rx[i+1]+=m*.06}rz[7]+=m*.09;rz[10]-=m*.09;rx[5]-=m*.35;p.y-=m*.12}
  if(g==='touche'){const m=bosse(0,.06,.12,.36,t);p.z-=m*1.1;p.rx-=m*.10;p.y-=m*.35;rx[2]-=m*.32;ry[2]+=m*.45;rx[4]+=m*.5;for(const i of[7,10,13,16]){rx[i]-=m*.22;rx[i+1]+=m*.3}}
  if(g==='esquive'){const m=bosse(0,.16,.24,.44,t),s=sin(PI*min(1,t/.42));p.x+=m*3.4;p.y+=s*1.6;p.rz-=m*.16;ry[2]-=m*.3;for(const i of[7,10,13,16]){rx[i]-=s*.35;rx[i+1]+=s*.7}}
  if(this.mort){const u=g==='mort'?t:9,m=lisse(0,.42,u),e=u<.7?sin(max(0,u-.42)*22)*exp(-max(0,u-.42)*9)*.10:0;p.rz=(m*1.50+e);p.y=m*al.l*.98;p.x=m*this.m.os[0][1]*.55;rx[2]+=m*.35;ry[2]=ry[3]=0;rx[4]+=m*.4;ry[5]=ry[6]=0;for(const[i,s]of[[7,-.35],[10,-.12],[13,.30],[16,.08]]){rx[i]+=m*s;rx[i+1]+=m*.35}}}
 rampe(p){const{rx,ry,rz,t,geste:g}=this,v=this.v,a=this.vie,F=this.ph;let fr=0,dr=1;
  if(g==='mord'||g==='coup'){const s=bosse(0,.15,.17,.24,t);fr=bosse(.16,.255,.31,.55,t);this.arme=s}else this.arme=0;const rec=g==='touche'?bosse(0,.06,.14,.36,t):0,es=g==='esquive'?bosse(0,.12,.24,.44,t):0,mo=this.mort?lisse(0,.35,g==='mort'?t:9):0,ma=g==='rugit'?bosse(0,.2,1,1.4,t):0;
  dr=(1-.72*v)*(1-fr)*(1-mo)*(1-.75*es);const A=(1.12-.30*v)*(1-.80*fr)*(1-.35*mo);
  for(let i=1;i<12;i++){const u=i*1.02-(v>.02?F:sin(a*.5)*.25);ry[i]+=A*sin(u+.4)*(i>8?1-.75*dr:1)}
  const L=[[7,-.30],[8,-.62],[9,-.42],[10,.16],[11,.55],[12,.62]];for(const[i,x]of L)rx[i]+=x*dr*(1+.10*sin(a*1.6))*(1+.28*(this.arme||0)+.18*ma-.5*rec);
  if(fr){rx[7]-=.20*fr;rx[8]-=.16*fr;rx[10]+=.12*fr;rx[11]+=.22*fr}ry[11]+=.18*sin(a*.8)*dr;ry[12]+=.22*sin(a*1.1)*dr;
  const l=(g==='mord'?bosse(.12,.24,.262,.30,t):0)+ma*.8;rx[13]+=.05+l*1.05+mo*.35;rx[12]-=l*.42;p.x+=es*3;p.rz+=mo*2.6;p.y+=mo*.25;p.z+=fr*3.4-(this.arme||0)*1.1-rec*1.3}
 pose(p){const{m,B,w,rx,ry,rz}=this,E=this._e||=new T.Euler(),R=this._r||=new T.Matrix4(),D=this._d||=new T.Matrix4(),serp=this.k==='serpent';
  D.makeRotationFromEuler(E.set(p.rx,p.ry,p.rz));const c=serp?[0,.98,0]:this.mort?[0,0,0]:[0,m.os[0][1]*.92,m.os[0][2]*.95];
  const pivot=(M4,o)=>{const e=M4.elements;e[12]=o[0]-(e[0]*o[0]+e[4]*o[1]+e[8]*o[2]);e[13]=o[1]-(e[1]*o[0]+e[5]*o[1]+e[9]*o[2]);e[14]=o[2]-(e[2]*o[0]+e[6]*o[1]+e[10]*o[2])};
  if(serp){// la tête reste vers l'avant : la chaîne est recentrée sur le milieu du corps
   D.identity();for(let i=0;i<m.n;i++){R.makeRotationFromEuler(E.set(rx[i],ry[i],rz[i],'YXZ'));pivot(R,m.os[i]);w[i].copy(i?w[m.pere[i]]:D).multiply(R)}
   const P=j=>new T.Vector3(...m.os[j]).applyMatrix4(w[j]),q=P(3).add(P(4)).add(P(5)).add(P(6)).multiplyScalar(.25),d=P(8).sub(P(1)),y=-Math.atan2(d.x,d.z);R.makeRotationFromEuler(E.set(0,y*.9,p.rz,'YXZ'));D.makeTranslation(p.x,p.y+.98,p.z-1).multiply(R).multiply(new T.Matrix4().makeTranslation(-q.x,-.98,-q.z));for(let i=0;i<m.n;i++)w[i].premultiply(D);E.order='XYZ'}
  else{pivot(D,c);D.elements[12]+=p.x;D.elements[13]+=p.y;D.elements[14]+=p.z;for(let i=0;i<m.n;i++){R.makeRotationFromEuler(E.set(rx[i],ry[i],rz[i]));pivot(R,m.os[i]);w[i].copy(m.pere[i]<0?D:w[m.pere[i]]).multiply(R)}}
  for(let i=0;i<m.n;i++){const e=w[i].elements;B[i*3].set(e[0],e[4],e[8],e[12]);B[i*3+1].set(e[1],e[5],e[9],e[13]);B[i*3+2].set(e[2],e[6],e[10],e[14])}}
 jette(){for(const c of this.o.children){c.material.dispose();c.userData.omb?.dispose()}this.o.parent?.remove(this.o)}}
return{charge,pret:k=>!!M[k],cree:(k,o)=>new Animal(k,o),ALLURE,IMPACT,DUREE,M}})();
