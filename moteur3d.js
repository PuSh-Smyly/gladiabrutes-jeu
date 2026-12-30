// Moteur 3D de Gladiabrutes : gladiateurs et gladiatrices réalistes, mouvements continus, armes, animaux, arène.
// Version légère (st.bas) : gladiateurs des raids, quatre fois moins de triangles et formes partagées. Voir raid3d.js.
// Corps, visages et cheveux : repris de « Gladiateurs réalistes » ; lumière, ombres et matières : voir lumiere.js. Mouvements : voir mouvements.js.
{
// teinte donnée par l'arène aux gladiateurs, aux armes et aux animaux ; (1, 1, 1) hors du combat
const AMB={value:new THREE.Vector3(1,1,1)};
const OMBRE=new THREE.MeshBasicMaterial({color:'#1d0e07',map:LUMIERE.flou(),transparent:true,depthWrite:false,opacity:.62});
const LM=LUMIERE,V0=new THREE.Vector3,T=THREE,PI=Math.PI,un=(s,Ty)=>new Ty(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),C=h=>new T.Color(h),CL=Mouvements.CLIPS,MI=Mouvements.I;
const SKIN=[['Porcelaine','#f6d3ba'],['Claire','#edbd98'],['Beige','#dda377'],['Dorée','#c98755'],['Mate','#a9683f'],['Brune','#824b2f'],['Ébène','#57301f']],
 HAIRC=[['Noir','#1a171b'],['Brun','#43291a'],['Châtain','#704a2c'],['Roux','#9a4720'],['Blond','#c8a468'],['Blanc','#c9c5c2'],['Rouge','#661820'],['Turquoise','#1c7f80'],['Violet','#573078']],
 EYES=[['Marron','#7a4320'],['Noisette','#a8742a'],['Vert','#3b8a4a'],['Bleu','#2f78c4'],['Gris','#7f8b98'],['Ambre','#e09a1e'],['Rouge','#b8241f']],
 CLOTH=[['Lin','#d9c49a'],['Blanc','#efe9dc'],['Rouge','#a5342a'],['Bordeaux','#6b1f2b'],['Orange','#cf6a22'],['Jaune safran','#dba52c'],['Vert olive','#6d7a38'],['Vert sapin','#27594a'],['Turquoise','#2b8f93'],['Bleu','#35608c'],['Bleu nuit','#26304f'],['Violet','#674380'],['Gris','#83807f'],['Noir','#38343a']],
 BELT=[['Cuir brun','#5f3319'],['Cuir fauve','#a8642c'],['Cuir noir','#2e2828'],['Or','#d9a030'],['Rouge','#9c2820'],['Bleu','#2f5488'],['Blanc','#e8e0d0']];
const MODEL=['Court','Long','À pans','À lanières','Drapé','Déchiré'],MOTIF=['Uni','Liserés','Rayures','Losanges','Dents'];
const SCAR=['Aucune','Joue','Œil barré','Arcade','Nez','Croix','Griffes'],WAR=['Aucune','Bandeau','Trois traits','Demi-visage','Menton','Pointillés','Soleil'],PAINT=[['Rouge','#a3211c'],['Noir','#241d22'],['Blanc','#ece5d8'],['Bleu','#28599a'],['Ocre','#d08a24'],['Vert','#3b7048']];
const LIPS=[['Naturelles',null],['Rosées','#c9606a'],['Rouges','#b3202c'],['Prune','#7a2a48'],['Brunes','#7d3f2c'],['Noires','#2c1f27']],TOP=['Bandeau','Une épaule','Brassière','Dos nu','Corselet'];

const HAIR=['Chauve','Rasé','Crop texturé','Banane','Raie sur le côté','Crête','Rideau','Mulet','Plaqué arrière','Bouclé','Longs lâchés','Chignon','Queue de cheval','Tresses','Afro','Carré','Longs à frange','Très longs','Ondulés','Tresse','Deux tresses','Queue haute'],
 BEARD=['Sans','Naissante','Courte','Bouc','Moustache','Fournie','Longue'],CORPS=['Très mince','Mince','Normal','Musclé','Très musclé','Gros','Colosse'],FACE=['Classique','Carré','Anguleux','Rond','Cogneur','Aquilin','Vétéran','Fin'];
// L'ordre de ces listes est enregistré dans les sauvegardes : ajouter seulement à la fin.
const OPT={sex:['Homme','Femme'],corps:CORPS,skin:SKIN,face:FACE,hair:HAIR,hc:HAIRC,beard:BEARD,lips:LIPS,eye:EYES,scar:SCAR,war:WAR,paint:PAINT,freck:['Sans','Avec'],top:TOP,topc:CLOTH,model:MODEL,cloth:CLOTH,motif:MOTIF,belt:BELT};
const POIL={liste:{"Crop texturé":["hair","h00"],"Banane":["hair","h01"],"Raie sur le côté":["hair","h02"],"Crête":["hair","h03"],"Bouclé":["hair","h04"],"Plaqué arrière":["hair","h05"],"Rideau":["hair","h06"],"Mulet":["hair","h07"],"Longs lâchés":["hair","h08"],"Chignon":["hair","h09"],"Queue de cheval":["hair","h10"],"Tresses":["hair","h11"],"Afro":["hair","h12"],"Carré":["hair","h13"],"Longs à frange":["hair","h14"],"Très longs":["hair","h15"],"Ondulés":["hair","h16"],"Tresse":["hair","h17"],"Deux tresses":["hair","h18"],"Queue haute":["hair","h19"],"Courte":["beard","b00"],"Bouc":["beard","b01"],"Moustache":["beard","b02"],"Fournie":["beard","b03"],"Longue":["beard","b04"]},pret:{},cours:{}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D0,OSS,S7,LEGER=null;const DB=[null,null],json=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.json()};
// charge ce qu'il manque pour une allure : corps de femme, coiffure, barbe
const manque=l=>[l.sex&&!DB[1]&&'f',...[HAIR[l.hair],!l.sex&&BEARD[l.beard]].filter(n=>POIL.liste[n]&&!POIL.pret[n])].filter(Boolean);
const prep=l=>Promise.all(manque(l).map(n=>POIL.cours[n]||=(n==='f'?Promise.all([json('data-f.json'),LUMIERE.PEAUX[1].relief.w,LUMIERE.PEAUX[1].teinte.w]).then(([d])=>{DB[1]=d}):json('poils/'+POIL.liste[n][1]+'.json').then(d=>{POIL.pret[n]=d})).catch(e=>{delete POIL.cours[n];throw e})));
 // ---------- cheveux et barbes : lignes de mèches changées en rubans, à la première demande
// leger : pour les raids, moins de couches et des rubans plus larges
const GEO=new Map(),PORTE=new Set();
const rubans=(h,beard,leger,coq)=>{const KP=c=>{const k=c.m===9&&h.bc?[4,.40,.9]:beard?(c.m<6?[11,.105,1.7]:c.m<8?[9,.18,1.4]:[7,.20,.9]):c.m<5?[7,.26,1.1]:c.m<12?[5,.34,.66]:[4,.40,.62];return leger?[Math.max(2,Math.round(k[0]*.34)),k[1]*1.75,k[2]]:k};const S=h.s,nm=h.c.reduce((a,c)=>a+c.n,0),ens=h.c.map(c=>{const p=leger&&c.m>8?2:1,m=p>1?Math.ceil((c.m-1)/2)+1:c.m;return{q:KP(c),p:un(c.p,Int16Array),nn:un(c.nn,Int8Array),b:un(c.b,Int8Array),a:un(c.a,Uint8Array),at:beard&&un(c.bi,Uint16Array),m0:c.m,m,n:c.n,s:!leger?1:beard?2:nm>2400?3:nm>800?2:1,tip:c.tip}});let nv=S?S.nv:0,ni=0;for(const c of ens){const n=Math.ceil(c.n/c.s);nv+=n*c.q[0]*c.m*2;ni+=n*c.q[0]*(c.m-1)*6}const DU=beard?.05:.15;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const sf=S?un(leger&&coq?coq:S.f,Uint16Array):[];ni+=sf.length;const P=new Float32Array(nv*3),Nn=new Int8Array(nv*4),Tg=new Int8Array(nv*4),qa=new Uint16Array(nv*4),so=new Uint8Array(nv),ix=new Uint32Array(ni),bi=beard?new Uint16Array(nv*4):null;let v=0,w=0;
 if(S){const p=un(S.v,Int16Array),n=un(S.n,Int8Array),t=un(S.t,Int8Array),a=un(S.a,Uint8Array),b=beard&&un(S.bi,Uint16Array);for(let i=0;i<S.nv;i++){for(let c=0;c<3;c++){P[i*3+c]=p[i*3+c]/2600;Nn[i*4+c]=n[i*3+c];Tg[i*4+c]=t[i*3+c]}for(let c=0;c<4;c++){qa[i*4+c]=a[i*4+c]*257;if(b)bi[i*4+c]=b[i*4+c]}so[i]=1}ix.set(sf);v=S.nv;w=sf.length}
 // couche par couche : on peut n'en dessiner qu'une partie (ombre, téléphone qui peine)
 const parts=[];for(let kf=0;kf<12;kf++){for(const c of ens){const[KF,wf,ec]=c.q,{p,nn,b,a,at,m,m0}=c,ax=new Float32Array(m*3);if(kf>=KF)continue;
  for(let k=0;k<c.n;k+=c.s){const W=a[k*4]/255*.5,ce=a[k*4+1]&7,ox=(((kf*.618)%1+rnd()/KF)-.5)*2*W*ec,oz=(rnd()-.35)*W*.32,cl=.55+rnd()*.65,ln=.74+rnd()*.28,wv=(rnd()-.5)*W*.5,ph=rnd()*6.28,hw0=W*wf*(.7+rnd()*.6)/2*c.s,u0=ce+.05+rnd()*(.90-DU),fl=rnd()<.5,cc=Math.round(Math.min(1,Math.max(0,a[k*4+3]/255*.35+rnd()*.65))*65535),pr=a[k*4+2]/255*(.82+.18*rnd());
   for(let j=0;j<m;j++){const t=j/(m-1),s=t*ln*(m0-1),j0=Math.min(m0-2,Math.floor(s)),f=s-j0,i0=(k*m0+j0)*3,i1=i0+3,o=ox*(1+(cl-1)*t)+wv*Math.sin(t*4+ph)*t;for(let q=0;q<3;q++)ax[j*3+q]=(p[i0+q]*(1-f)+p[i1+q]*f)/2600+(b[i0+q]*(1-f)+b[i1+q]*f)/127*o+(nn[i0+q]*(1-f)+nn[i1+q]*f)/127*oz*Math.min(1,t*3)}
   for(let j=0;j<m;j++){const t=j/(m-1),s=t*ln*(m0-1),i=(k*m0+Math.round(s))*3,hw=hw0*(1-(1-c.tip)*t*t)*Math.min(1,.72+t*2),i0=Math.max(0,j-1)*3,i1=Math.min(m-1,j+1)*3;let tx=ax[i1]-ax[i0],ty=ax[i1+1]-ax[i0+1],tz=ax[i1+2]-ax[i0+2];const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
    for(let s=0;s<2;s++){const e=s?1:-1,rd=.20*e+ox/W*.4,nx=nn[i]+b[i]*rd,ny=nn[i+1]+b[i+1]*rd,nz=nn[i+2]+b[i+2]*rd,l=Math.hypot(nx,ny,nz)||1;P[v*3]=ax[j*3]+b[i]/127*hw*e;P[v*3+1]=ax[j*3+1]+b[i+1]/127*hw*e;P[v*3+2]=ax[j*3+2]+b[i+2]/127*hw*e;Nn[v*4]=nx/l*127;Nn[v*4+1]=ny/l*127;Nn[v*4+2]=nz/l*127;Tg[v*4]=tx*127;Tg[v*4+1]=ty*127;Tg[v*4+2]=tz*127;
     qa[v*4]=Math.round((u0+((s?1:0)^(fl?1:0)?DU:0))/8*65535);qa[v*4+1]=Math.round(t*65535);qa[v*4+2]=cc;qa[v*4+3]=Math.round(pr*(.62+.38*Math.min(1,t*2.2))*65535);if(at)for(let c_=0;c_<4;c_++)bi[v*4+c_]=at[k*4+c_];v++}
    if(j<m-1){const o=v-2;ix[w++]=o;ix[w++]=o+2;ix[w++]=o+1;ix[w++]=o+1;ix[w++]=o+2;ix[w++]=o+3}}}}parts.push(w)}
 const g=new T.BufferGeometry(),A=(n,a,s,z)=>g.setAttribute(n,new T.BufferAttribute(a,s,z));A('position',P,3);A('normal',Nn,4,true);A('tg',Tg,4,true);A('qa',qa,4,true);A('so',so,1);g.setIndex(new T.BufferAttribute(ix,1));const gs=new T.BufferGeometry();for(const n in g.attributes)gs.setAttribute(n,g.attributes[n]);gs.setIndex(g.index);const nk=ens.length?Math.max(...ens.map(c=>c.q[0])):1;gs.setDrawRange(0,parts[Math.ceil(nk*.5)-1]||w);
 return{g,gs,bi,P0:beard?P.slice():null,finesse:f=>g.setDrawRange(0,f||leger?Infinity:parts[Math.ceil(nk*.6)-1]||w)}};
// image choisie par le joueur (réglages) : « beau », tous les détails, ou « fluide », pour un téléphone qui peine. Gardée sur l'appareil
let fluide=false,lente=false;try{fluide=localStorage.sableEtGnonsImage==='fluide'}catch{}
let FIN=!fluide;
// la forme d'une coiffure sert à tous ceux qui la portent ; on ne garde que les dernières
const coiffure=(n,leger)=>{const id=n+(leger?':r':'');let o=GEO.get(id);if(o){GEO.delete(id);GEO.set(id,o);return o}const f=POIL.liste[n];o=rubans(POIL.pret[n],false,leger,LEGER?.poils[f[1]]);o.finesse(FIN);GEO.set(id,o);if(!leger){let q=0;for(const k of GEO.keys())if(!k.endsWith(':r'))q++;for(const[k,x]of[...GEO])if(q>9&&!k.endsWith(':r')&&![...PORTE].some(F=>F.gCheveux===x)){x.g.dispose();x.gs.dispose();GEO.delete(k);q--}}return o};
// ---------- le pagne : une vraie étoffe. Une grille de points pend à la ceinture, garde ses longueurs, glisse sur les cuisses
// et les mollets, puis le pagne fin du modèle suit cette grille dans le shader (drap_ dans lumiere.js).
// Longueur de chaque modèle, et tenue de l'étoffe (0 souple, 1 raide : lanières, plaques).
const OURLETS=[3.95,7.45,7.15,4.55,7.25,5.7,4.4,4.65,4.95,4.6,5.7,4.6,7.35,6.4,5.1],RAIDE=[.25,0,.05,.6,.05,.1,.5,.15,.3,.7,.3,.9,0,.1,.7],JG=.42;
class Jupe{constructor(leger){const C=this.C=leger?20:32,R=this.R=leger?7:11,n=this.n=C*R;for(const k of['p','q','c','r','o','a','b'])this[k]=new Float32Array(n*3);this.lv=new Float32Array(n);this.lh=new Float32Array(n);this.lb=new Float32Array(n);this.t=new T.DataTexture(new Float32Array(n*4),C,R,T.RGBAFormat,T.FloatType);this.t.minFilter=this.t.magFilter=T.NearestFilter;this.dr=new T.Vector4(C,R,JG,4);this.neuf=true;this.m=-1;this.leger=leger}
 // où tombe chaque point de la grille dans le maillage du pagne : trois sommets et leurs poids
 points(D,L){const c=D.c.jupe||={},id=this.C+':'+this.R+':'+L;if(c[id])return c[id];const s=D.ranges.find(r=>r[0]==='skirt'),ax=un(D.aux,Uint16Array),ix=un(D.idx,Uint16Array),{C,R}=this,V=new Uint16Array(C*R*3),W=new Float32Array(C*R*3),B=new Float32Array(C*R).fill(1e9),q=v=>[Math.atan2(ax[v*3+2]/65535*2-1,ax[v*3+1]/65535*2-1),ax[v*3]/65535*12];
  for(let f=s[3];f<s[3]+s[4];f+=3){const t=[ix[f],ix[f+1],ix[f+2]],P=t.map(q);for(let k=1;k<3;k++){while(P[k][0]-P[0][0]>PI)P[k][0]-=2*PI;while(P[k][0]-P[0][0]<-PI)P[k][0]+=2*PI}const[a,b,c2]=P,det=(b[0]-a[0])*(c2[1]-a[1])-(c2[0]-a[0])*(b[1]-a[1]);if(Math.abs(det)<1e-9)continue;const u0=Math.min(a[0],b[0],c2[0]),u1=Math.max(a[0],b[0],c2[0]),g0=Math.min(a[1],b[1],c2[1]),g1=Math.max(a[1],b[1],c2[1]);
   for(let j=0;j<R;j++){const g=JG+(L-JG)*j/(R-1);if(g<g0-.4||g>g1+.4)continue;for(let i=0;i<C;i++)for(const w of[-2*PI,0,2*PI]){const u=(i/C-.5)*2*PI+w;if(u<u0-.12||u>u1+.12)continue;let y=((u-a[0])*(c2[1]-a[1])-(c2[0]-a[0])*(g-a[1]))/det,z=((b[0]-a[0])*(g-a[1])-(u-a[0])*(b[1]-a[1]))/det,x=1-y-z;const e=-Math.min(x,y,z,0),o=j*C+i;if(e<B[o]){B[o]=e;x=Math.max(0,x);y=Math.max(0,y);z=Math.max(0,z);const l=x+y+z;V.set(t,o*3);W.set([x/l,y/l,z/l],o*3)}}}}
  return c[id]={V,W}}
 // forme au repos, pour ce corps et ce modèle
 forme(D,X0,mod){const L=(OURLETS[mod]??5)+.15;this.dr.w=L;this.raide=RAIDE[mod]??.2;const{V,W}=this.g=this.points(D,L),{C,R,n,r,lv,lh,lb}=this;for(let o=0;o<n;o++)for(let c=0;c<3;c++){let s=0;for(let k=0;k<3;k++)s+=X0[V[o*3+k]*3+c]*W[o*3+k];r[o*3+c]=s}
  const d=(a,b)=>Math.hypot(r[a*3]-r[b*3],r[a*3+1]-r[b*3+1],r[a*3+2]-r[b*3+2]);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const o=j*C+i;lv[o]=j?d(o,o-C):0;lh[o]=d(o,j*C+(i+1)%C);lb[o]=j>1?d(o,o-2*C):0}
  // rayon autour du bassin, dans le sens de chaque colonne
  this.rb=new Float32Array(n);this.cz=0;for(let i=0;i<C;i++)this.cz+=r[(C+i)*3+2]/C;for(let o=0;o<n;o++)this.rb[o]=Math.hypot(r[o*3],r[o*3+2]-this.cz)}
 pas(ds,F,{MM,WI,WG,X0,EP}){const{C,R,n,p,q,c:cib,r,a:at,b:at0,g:{V,W},lv,lh,lb}=this,e=F.root.scale.x,M=F.root.matrix.elements,inf=F.inf;F.root.updateMatrix();
  const mo=(x,y,z,d,o)=>{d[o]=M[0]*x+M[4]*y+M[8]*z+M[12];d[o+1]=M[1]*x+M[5]*y+M[9]*z+M[13];d[o+2]=M[2]*x+M[6]*y+M[10]*z+M[14]};
  // points tenus par la ceinture (la peau de la taille), et place voulue des autres (le bassin)
  for(let i=0;i<C;i++){let x=0,y=0,z=0;for(let k=0;k<3;k++){const v=V[i*3+k],w=W[i*3+k];if(!w)continue;const X=X0[v*3],Y=X0[v*3+1],Z=X0[v*3+2];for(let j=v*4;j<v*4+4;j++){const g=WG[j]/255*w;if(!g)continue;const m=WI[j]*12;x+=g*(MM[m]*X+MM[m+1]*Y+MM[m+2]*Z+MM[m+3]);y+=g*(MM[m+4]*X+MM[m+5]*Y+MM[m+6]*Z+MM[m+7]);z+=g*(MM[m+8]*X+MM[m+9]*Y+MM[m+10]*Z+MM[m+11])}}mo(x,y,z,at,i*3)}
  for(let o=C;o<n;o++){const X=r[o*3],Y=r[o*3+1],Z=r[o*3+2];mo(MM[0]*X+MM[1]*Y+MM[2]*Z+MM[3],MM[4]*X+MM[5]*Y+MM[6]*Z+MM[7],MM[8]*X+MM[9]*Y+MM[10]*Z+MM[11],cib,o*3)}
  const S=[['L',0],['R',1]].flatMap(([s,k])=>[[inf.hanche[s],inf.genou[s],EP[k]],[inf.genou[s],inf.cheville[s],EP[k+2]]]).map(([A,B,E],k)=>{const s=[0,0,0,0,0,0];mo(...A,s,0);mo(...B,s,3);return[...s,E[0]*e*.97,E[1]*e*.97,k%2===0]});
  // sens de la largeur, colonne par colonne
  const tg=this.tg||=new Float32Array(C*3);for(let i=0;i<C;i++){const o=(C*2+i)*3,x=-(r[o+2]-this.cz),z=r[o],l=Math.hypot(x,z)||1,X=x/l,Z=z/l,a=MM[0]*X+MM[2]*Z,b=MM[4]*X+MM[6]*Z,d=MM[8]*X+MM[10]*Z;tg[i*3]=(M[0]*a+M[4]*b+M[8]*d)/e;tg[i*3+1]=(M[1]*a+M[5]*b+M[9]*d)/e;tg[i*3+2]=(M[2]*a+M[6]*b+M[10]*d)/e}
  // axe et repère du bassin
  const ax=[0,1,2].map(k=>M[k]*MM[1]+M[4+k]*MM[5]+M[8+k]*MM[9]),al=Math.hypot(...ax);for(let k=0;k<3;k++)ax[k]/=al;const cb=[0,0,0];mo(MM[2]*this.cz+MM[3],MM[6]*this.cz+MM[7],MM[10]*this.cz+MM[11],cb,0);
  const saut=Math.hypot(at[0]-at0[0],at[1]-at0[1],at[2]-at0[2])>4*e;let N,h;if(this.neuf||saut){this.neuf=false;p.set(cib);p.set(at.subarray(0,C*3));q.set(p);at0.set(at);N=46;h=1/70}else{if(!ds)return;N=this.leger?Math.max(1,Math.min(3,Math.ceil(ds*60))):Math.max(1,Math.min(5,Math.ceil(ds*100)));h=ds/N}
  const fr=Math.exp(-h*3.4),gr=78*h*h*e,ra=this.raide,vm=70*h*e,it=this.leger?2:4;
  for(let s=1;s<=N;s++){const f=s/N;
   for(let o=0;o<C*3;o++)p[o]=q[o]=at0[o]+(at[o]-at0[o])*f;
   for(let j=1;j<R;j++){const k=(j===1?.22:j===2?.06:.012)*(1+ra*8);for(let i=0;i<C;i++){const o=(j*C+i)*3;let x=(p[o]-q[o])*fr,y=(p[o+1]-q[o+1])*fr-gr,z=(p[o+2]-q[o+2])*fr;const l=Math.hypot(x,y,z);if(l>vm){x*=vm/l;y*=vm/l;z*=vm/l}q[o]=p[o];q[o+1]=p[o+1];q[o+2]=p[o+2];p[o]+=x+(cib[o]-p[o])*k;p[o+1]+=y+(cib[o+1]-p[o+1])*k;p[o+2]+=z+(cib[o+2]-p[o+2])*k;const a=i*3,g=((cib[o]-p[o])*tg[a]+(cib[o+1]-p[o+1])*tg[a+1]+(cib[o+2]-p[o+2])*tg[a+2])*.16;p[o]+=tg[a]*g;p[o+1]+=tg[a+1]*g;p[o+2]+=tg[a+2]*g}}
   for(let t=0;t<it;t++){
    for(let j=1;j<R;j++)for(let i=0;i<C;i++){const o=j*C+i,O=o*3;
     // longueur dans la hauteur
     {const A=O-C*3,x=p[O]-p[A],y=p[O+1]-p[A+1],z=p[O+2]-p[A+2],d=Math.hypot(x,y,z)||1e-4,L=lv[o]*e,g=(d-L)/d,wa=j>1?.35:0,wb=1-wa;p[A]+=x*g*wa;p[A+1]+=y*g*wa;p[A+2]+=z*g*wa;p[O]-=x*g*wb;p[O+1]-=y*g*wb;p[O+2]-=z*g*wb}
     // le tissu ne se plie pas en deux
     if(j>1){const A=O-C*6,x=p[O]-p[A],y=p[O+1]-p[A+1],z=p[O+2]-p[A+2],d=Math.hypot(x,y,z)||1e-4,L=lb[o]*e*(.80+.17*ra);if(d<L){const g=(d-L)/d*.5;p[O]-=x*g;p[O+1]-=y*g;p[O+2]-=z*g}}
     // largeur : il se resserre un peu, s'étire à peine
     {const B=(j*C+(i+1)%C)*3,x=p[B]-p[O],y=p[B+1]-p[O+1],z=p[B+2]-p[O+2],d=Math.hypot(x,y,z)||1e-4,L=lh[o]*e,u=L*1.10,v=L*(.62+.25*ra),g=d>u?(d-u)/d*.5:d<v?(d-v)/d*.35:0;if(g){p[O]+=x*g;p[O+1]+=y*g;p[O+2]+=z*g;p[B]-=x*g;p[B+1]-=y*g;p[B+2]-=z*g}}}
    for(let j=1;j<R;j++){const pr=j/(R-1)*(this.dr.w-JG),kb=1-Math.min(1,Math.max(0,(pr-1.1)/1.9));for(let i=0;i<C;i++){const o=(j*C+i)*3;let x=p[o],y=p[o+1],z=p[o+2];
     // hanches et fesses
     if(kb>0){const u=x-cb[0],v=y-cb[1],w=z-cb[2],d=u*ax[0]+v*ax[1]+w*ax[2],X=u-ax[0]*d,Y=v-ax[1]*d,Z=w-ax[2]*d,l=Math.hypot(X,Y,Z)||1e-3,m=this.rb[j*C+i]*e*.985;if(l<m){const g=(m/l-1)*kb;x+=X*g;y+=Y*g;z+=Z*g}}
     // cuisses et mollets : il est repoussé vers le dehors
     for(const s of S){const dx=s[3]-s[0],dy=s[4]-s[1],dz=s[5]-s[2],wx=x-s[0],wy=y-s[1],wz=z-s[2],u0=(wx*dx+wy*dy+wz*dz)/(dx*dx+dy*dy+dz*dz);if(s[8]&&u0<0)continue;const u=Math.min(1,Math.max(0,u0)),X=wx-dx*u,Y=wy-dy*u,Z=wz-dz*u,l=Math.hypot(X,Y,Z)||1e-3,m=(s[6]+(s[7]-s[6])*u)*(s[8]?.60+.40*Math.min(1,u0/.30):1);if(l<m){const g=m/l-1;x+=X*g;y+=Y*g;z+=Z*g;q[o]+=(x-q[o])*.10;q[o+2]+=(z-q[o+2])*.10}}
     if(y<.12){y=.12;q[o]+=(x-q[o])*.4;q[o+2]+=(z-q[o+2])*.4}p[o]=x;p[o+1]=y;p[o+2]=z}}}}
  at0.set(at);
  // retour dans le repère du gladiateur
  const I=M1.copy(F.root.matrix).invert().elements,t=this.t.image.data;for(let o=0;o<n;o++){const x=p[o*3],y=p[o*3+1],z=p[o*3+2];t[o*4]=I[0]*x+I[4]*y+I[8]*z+I[12];t[o*4+1]=I[1]*x+I[5]*y+I[9]*z+I[13];t[o*4+2]=I[2]*x+I[6]*y+I[10]*z+I[14]}this.t.needsUpdate=true}}
const M1=new THREE.Matrix4;
const combattant=(st,monde)=>{let D=DB[st.sex]||D0;const root=new THREE.Group();root.sens=1;monde.add(root);const LM=LUMIERE,GL=LM.corps();
 let N,NB,Q,k1,G=[],BN,WI,WG,X0,MM,FI,FDL,TP,NH,N2,hp,hn,BT,SQ,RV,RN,Rp,Rn,Rt;
 // topologie fine : chaque quadrilatere du corps est coupe en quatre, sommets dédoublés le long des coutures de la texture
 const topo=()=>{const nt=D.ranges[0][4],id=un(D.idx,Uint16Array),nq=nt/6,q=new Uint16Array(nq*4);for(let i=0;i<nq;i++){q[i*4]=id[i*6];q[i*4+1]=id[i*6+1];q[i*4+2]=id[i*6+2];q[i*4+3]=id[i*6+5];}
  const M=new Map(),ea=[],eb=[],f1=[],f2=[],qe=new Uint16Array(nq*4);for(let f=0;f<nq;f++)for(let j=0;j<4;j++){const a=q[f*4+j],b=q[f*4+(j+1)%4],k=a<b?a*65536+b:b*65536+a;let e=M.get(k);if(e===undefined){e=ea.length;M.set(k,e);ea.push(a);eb.push(b);f1.push(f);f2.push(-1);}else f2[e]=f;qe[f*4+j]=e;}
  const ne=ea.length,nh=NB+nq+ne,val=new Uint8Array(NB),bd=new Uint8Array(NB),nf=new Uint8Array(NB);for(let e=0;e<ne;e++){val[ea[e]]++;val[eb[e]]++;if(f2[e]<0){bd[ea[e]]=1;bd[eb[e]]=1;}}for(let i=0;i<nq*4;i++)nf[q[i]]++;
  const rest=id.length-nt,o=new Uint32Array(nq*24+rest),oR=new Uint32Array(nq*24+rest);let w=0;
  const uv=un(D.uv,Uint16Array),MR=new Map(),rv=[],ru=[],rid=(v,a,b)=>{const k=v*4294967296+a*65536+b;let r=MR.get(k);if(r===undefined){r=rv.length;MR.set(k,r);rv.push(v);ru.push(a/65535,b/65535);}return r;};
  for(let f=0;f<nq;f++){const U_=j=>uv[(f*4+j%4)*2],V_=j=>uv[(f*4+j%4)*2+1],cu=(U_(0)+U_(1)+U_(2)+U_(3))>>2,cw=(V_(0)+V_(1)+V_(2)+V_(3))>>2;for(let j=0;j<4;j++){const p=(j+3)%4,v=q[f*4+j],e1=NB+nq+qe[f*4+j],e0=NB+nq+qe[f*4+p],c=NB+f;
   const a=rid(v,U_(j),V_(j)),b=rid(e1,(U_(j)+U_(j+1))>>1,(V_(j)+V_(j+1))>>1),g=rid(c,cu,cw),h=rid(e0,(U_(j)+U_(p))>>1,(V_(j)+V_(p))>>1);
   oR[w]=a;o[w++]=v;oR[w]=b;o[w++]=e1;oR[w]=g;o[w++]=c;oR[w]=a;o[w++]=v;oR[w]=g;o[w++]=c;oR[w]=h;o[w++]=e0;}}
  const nr=rv.length;for(let i=NB;i<N;i++){rv.push(nh+i-NB);ru.push(0,0);}
  for(let i=nt;i<id.length;i++){oR[w]=id[i]-NB+nr;o[w++]=id[i]-NB+nh;}
  // un maillage par matière : peau, tissus, yeux, cils et sourcils
  const PART={skirt:1,top:1,eyeL:2,eyeR:2,lash:3,browL:3,browR:3},ls=[oR.subarray(0,nq*24),[],[],[]];for(const r of D.ranges.slice(1)){const a=nq*24+r[3]-nt,p=PART[r[0]];for(let i=a;i<a+r[4];i++)ls[p].push(oR[i])}
  return{nq,ne,nh,nr,q,ea:Uint16Array.from(ea),eb:Uint16Array.from(eb),f1:Uint16Array.from(f1),f2:Int32Array.from(f2),val,bd,nf,idx:o,idR:oR,rv:Uint32Array.from(rv),ru:Float32Array.from(ru),nt:nq*24,ls:ls.map(l=>new T.BufferAttribute(Uint32Array.from(l),1))};};
 // version des raids : mêmes sommets que le modèle de base, triangles choisis d'avance (leger.json)
 const topoL=()=>{const L=LEGER[D===D0?'h':'f'],ls=['corps','tissu','yeux','cils'].map(k=>un(L[k],Uint16Array)),uv=un(L.ru,Uint16Array);return{leger:1,nq:0,ne:0,nh:NB,nr:L.nr,q:[],ea:[],eb:[],idx:Uint32Array.from(un(D.idx,Uint16Array)),idR:Uint32Array.from(ls[0]),rv:Uint32Array.from(un(L.rv,Uint16Array)),ru:Float32Array.from(uv,x=>x/65535),nt:ls[0].length,ls:ls.map(l=>new T.BufferAttribute(l,1))}};
 // etend une valeur par sommet ; sm : lisse la forme
 const fine=(s,k,d,sm)=>{if(TP.leger){d.set(s);return}const{nq,ne,nh,q,ea,eb,f1,f2,val,bd,nf}=TP;for(let f=0;f<nq;f++)for(let c=0;c<k;c++)d[(NB+f)*k+c]=(s[q[f*4]*k+c]+s[q[f*4+1]*k+c]+s[q[f*4+2]*k+c]+s[q[f*4+3]*k+c])/4;
  const o=(NB+nq)*k,sF=sm&&new Float32Array(NB*k),sR=sm&&new Float32Array(NB*k);if(sm)for(let f=0;f<nq;f++)for(let j=0;j<4;j++)for(let c=0;c<k;c++)sF[q[f*4+j]*k+c]+=d[(NB+f)*k+c];
  for(let e=0;e<ne;e++){const a=ea[e]*k,b=eb[e]*k,B=f2[e]<0;for(let c=0;c<k;c++){const m=(s[a+c]+s[b+c])/2;d[o+e*k+c]=sm&&!B?(m+(d[(NB+f1[e])*k+c]+d[(NB+f2[e])*k+c])/2)/2:m;if(sm){if(!bd[ea[e]]||B)sR[a+c]+=m;if(!bd[eb[e]]||B)sR[b+c]+=m;}}}
  for(let v=0;v<NB;v++)for(let c=0;c<k;c++){const i=v*k+c;if(!sm){d[i]=s[i];continue;}const n=val[v];d[i]=bd[v]?s[i]*.5+sR[i]*.25:(sF[i]/nf[v]+2*sR[i]/n+(n-3)*s[i])/n;}
  for(let i=NB*k,j=nh*k;i<s.length;i++,j++)d[j]=s[i];};
 // avancée le long du bras, pour les manches et les gants : (poids du bras, 1 au coude, 2 au poignet)
 const zones=()=>{const o=new Float32Array(N*2),J=[[2.301,7.794,.2],[4.2455,5.546,.223],[5.728,4.123,2.41],[6.55,2.75,3.6]],pr=(p,a,b)=>{let u=0,l=0;for(let i=0;i<3;i++){const d=b[i]-a[i];u+=(p[i]-a[i])*d;l+=d*d;}return u/l;};
  for(let v=0;v<NB;v++){const p=[Math.abs(XM[v*3]),XM[v*3+1],XM[v*3+2]],w=[0,0,0];for(let j=v*4;j<v*4+4;j++){const b=WI[j],q=WG[j]/255;if(b===17||b===18||b===24||b===25)w[0]+=q;else if(b===19||b===20||b===26||b===27)w[1]+=q;else if(b===21||b===28||(b>=22&&b<=65&&b!==23))w[2]+=q;}const t=w[0]+w[1]+w[2];if(t<.02)continue;o[v*2]=t;
   o[v*2+1]=(w[0]*Math.max(-.4,Math.min(1.15,pr(p,J[0],J[1])))+w[1]*(1+Math.max(-.15,Math.min(1.15,pr(p,J[1],J[2]))))+w[2]*(2+Math.max(-.2,Math.min(1.4,pr(p,J[2],J[3])))))/t;}return o;};
 // ce qui ne change pas d'un gladiateur à l'autre est calculé une fois par corps et partagé
 const load=()=>{N=D.n;NB=D.nb;k1=1/D.scale;BN=D.nbones;const c=D.c||(D.c={Q:un(D.pos,Int16Array),WI:un(D.wi,Uint8Array),WG:un(D.ww,Uint8Array),FI:un(D.fi,Uint16Array),FD:un(D.fd,Int16Array)});FI=c.FI;FDL=c.FD;Q=c.Q;WI=c.WI;WG=c.WG;const cs=st.bas?(c.leg||={TP:topoL()}):(c.fin||={TP:topo()});TP=cs.TP;NH=TP.nh;N2=NH+N-NB;RV=TP.rv;RN=RV.length;
  X0=new Float32Array(N*3);MM=new Float32Array(BN*12);hp=new Float32Array(N2*3);hn=new Float32Array(N2*3);Rp=new Float32Array(RN*3);Rn=new Float32Array(RN*3);Rt=new Float32Array(RN*4);for(let i=0;i<RN;i++){Rt[i*4]=1;Rt[i*4+3]=1;}
  if(!cs.at){const at=cs.at={},A=(n,a,s,z)=>at[n]=new T.BufferAttribute(a,s,z),ex=(s,k,Ty)=>{const d=new(Ty||s.constructor)(RN*k);for(let i=0;i<RN;i++)for(let c=0;c<k;c++)d[i*k+c]=s[RV[i]*k+c];return d;};A('uv',TP.ru,2);
   const kd=new Uint8Array(N2),k0=un(D.kind,Uint8Array);for(let i=NB;i<N;i++)kd[NH+i-NB]=k0[i];A('kind',ex(kd,1),1);
   const ax=new Float32Array(N2*3);fine(un(D.aux,Uint16Array),3,ax);A('aux',Uint16Array.from(ex(ax,3),Math.round),3,true);const fc=new Float32Array(N2*3);fine(XM,3,fc,1);A('fc',ex(fc,3),3);{const z=c.zn||(c.zn=zones()),zz=new Float32Array(N2*2);fine(z,2,zz);A('zn',ex(zz,2),2);}
   const si=new Uint8Array(N2*4),sw=new Uint8Array(N2*4),mix=(o,l)=>{const m={};for(const v of l)for(let j=v*4;j<v*4+4;j++)if(WG[j])m[WI[j]]=(m[WI[j]]||0)+WG[j]/l.length;const e=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4);let t=0;for(const x of e)t+=x[1];let r=255;e.forEach((x,j)=>{const w=j?Math.round(x[1]/t*255):0;si[o*4+j]=+x[0];sw[o*4+j]=w;r-=w;});sw[o*4]=r;};
   for(let v=0;v<NB;v++)mix(v,[v]);for(let f=0;f<TP.nq;f++)mix(NB+f,[TP.q[f*4],TP.q[f*4+1],TP.q[f*4+2],TP.q[f*4+3]]);for(let e=0;e<TP.ne;e++)mix(NB+TP.nq+e,[TP.ea[e],TP.eb[e]]);for(let v=NB;v<N;v++)mix(NH+v-NB,[v]);A('si',ex(si,4),4);A('sw',ex(sw,4),4,true);}
  const at={...cs.at,position:new T.BufferAttribute(Rp,3),normal:new T.BufferAttribute(Rn,3),tgt:new T.BufferAttribute(Rt,4)};G=TP.ls.map(l=>{const g=new T.BufferGeometry();for(const n in at)g.setAttribute(n,at[n]);g.setIndex(l);return g;});G.at=at;
  if(BT)BT.dispose();BT=new THREE.DataTexture(new Float32Array(BN*12),BN*3,1,THREE.RGBAFormat,THREE.FloatType);BT.minFilter=BT.magFilter=THREE.NearestFilter;if(U)U.bones.value=BT;dirty=true;};
 let dirty=true,U=null;
 const XM=Float32Array.from(un(D0.can,Int16Array),x=>x/D0.scale);
 const jupe=new Jupe(!!st.bas);let formeJ='';load();const v_=x=>({value:x}),c_=()=>({value:new T.Color});
 U={...LM.U,bones:{value:BT},drap:{value:jupe.t},dr:{value:jupe.dr},skin:c_(),skinS:c_(),hair:c_(),eye:c_(),cloth:c_(),clothS:c_(),belt:c_(),topc:c_(),lip:c_(),paint:c_(),tRel:v_(null),tTein:v_(null),rel:v_(1),bk:v_(1.3),stub:v_(0),stubB:v_(0),buzz:v_(0),fem:v_(0),scar:v_(0),war:v_(0),freck:v_(0),old:v_(0),shut:v_(0),model:v_(0),motif:v_(0),top:v_(0),
  arm:v_(0),teinte:{value:new T.Vector4(0,0,0,0)},tT:v_(0),tB:v_(0),tJ:v_(0),tC:v_(0),soul:v_(0),pal:{value:Array.from({length:9},()=>new T.Color())},gem2:c_(),gem3:c_(),tps:v_(0),lueur:{value:new T.Color('#fff')},temps:TENUES.TEMPS};
 const nbo=st.bas?{NBO:7}:{},mk=(f,o)=>new T.ShaderMaterial({uniforms:U,vertexShader:GL.VS,fragmentShader:f,extensions:{derivatives:true},defines:{...nbo},...o}),FR={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
 const mats=[mk(LM.LUM+GL.PEAU_),mk(LM.LUM+GL.CUT_+GL.TISSU,{side:T.DoubleSide}),mk(LM.LUM+GL.OEIL),mk(LM.LUM+GL.CIL,{side:T.DoubleSide,alphaToCoverage:true,...FR})],dBody=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:GL.VO,fragmentShader:GL.FO});
 const ms=mats.map((m,i)=>{const o=new T.Mesh(G[i],m);o.frustumCulled=false;if(i<2)o.userData.omb=dBody;root.add(o);return o});
 // cheveux
 const HV=()=>({hM:{value:new THREE.Matrix4()},hG:{value:new THREE.Matrix4()},sway:{value:new THREE.Vector3()},hang:{value:0}}),hv=HV(),bv=HV(),mch=LM.tex('meches.png');
 const mkH=hu=>new T.ShaderMaterial({uniforms:{...LM.U,hair:U.hair,meches:{value:mch},...hu},side:T.DoubleSide,alphaToCoverage:true,...FR,defines:{...nbo},extensions:{derivatives:true},vertexShader:GL.VC,fragmentShader:LM.LUM+GL.CHEVEU}),mkD=hu=>new T.ShaderMaterial({uniforms:{meches:{value:mch},...hu},side:T.DoubleSide,vertexShader:GL.VCO,fragmentShader:GL.FCO});
 const VIDE_=new T.BufferGeometry(),che=new T.Mesh(VIDE_,mkH(hv)),bar=new T.Mesh(VIDE_,mkH(bv));che.userData.omb={m:mkD(hv),g:VIDE_};bar.userData.omb={m:mkD(bv),g:VIDE_};
 const head=new THREE.Group(),jaw=new THREE.Group();head.matrixAutoUpdate=jaw.matrixAutoUpdate=false;root.add(head,jaw,che);jaw.add(bar);for(const o of[che,bar]){o.frustumCulled=false;o.visible=false}let nomC='',nomB='',barbe=null;
 const coiffe=(n,b)=>{const pret=n in POIL.liste&&POIL.pret[n];
  if(!b){che.visible=!!pret&&!F.casque;if(!pret){F.gCheveux=null;nomC='';return}const o=coiffure(n,st.bas);if(F.gCheveux!==o){F.gCheveux=o;che.geometry=o.g;che.userData.omb.g=o.gs}return}
  bar.visible=!!pret;if(nomB===(pret?n:''))return;nomB=pret?n:'';if(barbe){barbe.g.dispose();barbe.gs.dispose();barbe=null}if(!pret)return;barbe=rubans(POIL.pret[n],true,st.bas,LEGER?.poils[POIL.liste[n][1]]);barbe.finesse(FIN);bar.geometry=barbe.g;bar.userData.omb.g=barbe.gs;dirty=true};
 const sh=new THREE.Mesh(new THREE.CircleBufferGeometry(1,48),OMBRE);sh.rotation.x=-Math.PI/2;sh.position.y=.02;root.add(sh);
 // etat
 const W=new Float32Array(S7),NF=8,FW=new Float32Array(NF);let ff=FW.slice(),ft=FW.slice();let from=W.slice(),to=W.slice(),p=1;const m4=new THREE.Matrix4();
 let key='',hr=new Float32Array(12);const HP=new THREE.Vector3(),SP=new THREE.Vector3(),SV=new THREE.Vector3();
 // force des reliefs selon la corpulence, hommes puis femmes
 const REL=[[.55,.85,1,1.2,1.45,.35,.95],[.40,.55,.60,.85,1.05,.22,.65]];
 const normales=full=>{const ix=TP.idx,ir=TP.idR,n=hn,L=ix.length;n.fill(0);for(let f=0;f<L;f+=3){const a=ix[f]*3,b=ix[f+1]*3,c=ix[f+2]*3,ax=hp[a],ay=hp[a+1],az=hp[a+2],ux=hp[b]-ax,uy=hp[b+1]-ay,uz=hp[b+2]-az,vx=hp[c]-ax,vy=hp[c+1]-ay,vz=hp[c+2]-az,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[c]+=x;n[c+1]+=y;n[c+2]+=z;}
  for(let i=0;i<N2*3;i+=3){const l=1/(Math.hypot(n[i],n[i+1],n[i+2])||1);n[i]*=l;n[i+1]*=l;n[i+2]*=l;}
  for(let i=0;i<RN;i++){const s=RV[i]*3,d=i*3;Rp[d]=hp[s];Rp[d+1]=hp[s+1];Rp[d+2]=hp[s+2];Rn[d]=n[s];Rn[d+1]=n[s+1];Rn[d+2]=n[s+2];}
  if(full){const uv=TP.ru,t=new Float32Array(RN*3),h=new Float32Array(RN);for(let f=0;f<TP.nt;f+=3){const a=ir[f],b=ir[f+1],c=ir[f+2],u1=uv[b*2]-uv[a*2],v1=uv[b*2+1]-uv[a*2+1],u2=uv[c*2]-uv[a*2],v2=uv[c*2+1]-uv[a*2+1],r=u1*v2-u2*v1,s=r<0?-1:1;if(Math.abs(r)<1e-14)continue;let x0,x1,x2;{const A=a*3,B=b*3,C=c*3;x0=((Rp[B]-Rp[A])*v2-(Rp[C]-Rp[A])*v1)*s;x1=((Rp[B+1]-Rp[A+1])*v2-(Rp[C+1]-Rp[A+1])*v1)*s;x2=((Rp[B+2]-Rp[A+2])*v2-(Rp[C+2]-Rp[A+2])*v1)*s;}const l=1/(Math.hypot(x0,x1,x2)||1);for(let k=0;k<3;k++){const q=ir[f+k];t[q*3]+=x0*l;t[q*3+1]+=x1*l;t[q*3+2]+=x2*l;h[q]+=s;}}
   for(let i=0;i<TP.nr;i++){Rt[i*4]=t[i*3];Rt[i*4+1]=t[i*3+1];Rt[i*4+2]=t[i*3+2];Rt[i*4+3]=h[i]<0?-1:1;}G.at.tgt.needsUpdate=true;}
  G.at.position.needsUpdate=G.at.normal.needsUpdate=true;};
 const build=()=>{const nk=W.join()+FW.join();
  if(dirty||nk!==key){const full=dirty||p>=1;key=p<1?nk:nk;dirty=false;X0.fill(0);const h=hr,sx=D===D0?0:1;h.fill(0);let rel=0,bk=0;
  for(let s=0;s<S7;s++){const w=W[s];if(w<.001)continue;rel+=w*REL[sx][s];bk+=w*D.bk[s];const o=s*N*3;for(let i=0;i<N*3;i++)X0[i]+=Q[o+i]*w*k1;for(let i=0;i<12;i++)h[i]+=D.hm[s][i]*w;}U.rel.value=rel;U.bk.value=bk;
  for(let f=1;f<NF;f++){const w=FW[f];if(w<.001)continue;const L_=FI.length,o=f*L_*3;for(let i=0;i<L_;i++){const v=FI[i]*3;X0[v]+=FDL[o+i*3]*w*k1;X0[v+1]+=FDL[o+i*3+1]*w*k1;X0[v+2]+=FDL[o+i*3+2]*w*k1;}for(let i=0;i<12;i++)h[i]+=D.fhm[f][i]*w;}
  fine(X0,3,hp,1);normales(full);
  if(barbe){const P=barbe.g.attributes.position.array,b=barbe.P0,i=barbe.bi,ap=(x,y,z,k)=>h[k]*x+h[k+1]*y+h[k+2]*z+h[k+3];for(let v=0;v<b.length/3;v++)for(let c=0;c<3;c++){let e=0;for(let j=v*4;j<v*4+4;j++){const m=i[j]*3;e+=X0[m+c]-ap(XM[m],XM[m+1],XM[m+2],c*4);}P[v*3+c]=ap(b[v*3],b[v*3+1],b[v*3+2],c*4)+e/4;}barbe.g.attributes.position.needsUpdate=true;}}
  SQ=Mouvements.squelette(OSS[D===D0?'h':'f'],W);U.old.value=FW[6];
  // epaisseur des jambes, mesuree sur le corps
  const J=SQ.J;EP=[['hipL','knL',68],['hipR','knR',74],['knL','anL',69],['knR','anR',75]].map(([a,b,o])=>{const A_=J[a],d=J[b].map((x,i)=>x-A_[i]),l2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],m=[0,0,0,0,0];for(let v=0;v<NB;v++){let w=0;for(let j=v*4;j<v*4+4;j++){const i=WI[j];if(i===o||(o===68&&i===67)||(o===74&&i===73)||(o===69&&i===70)||(o===75&&i===76))w+=WG[j];}if(w<200)continue;const p=[X0[v*3]-A_[0],X0[v*3+1]-A_[1],X0[v*3+2]-A_[2]],t=(p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/l2;if(t<.15||t>1)continue;const e=Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t),k=Math.min(4,Math.floor(t*5));if(e>m[k])m[k]=e;}return[Math.max(m[1],m[2],m[3])+.24,Math.max(m[3],m[4])+.20];});};
 let EP=null;
 // chaque image : les os, puis tout ce qui les suit
 const hB=new THREE.Matrix4(),L4=new THREE.Matrix4(),c0_=new THREE.Vector3(0,10.3,.1);let inf=null;
 let sq=0;const A=Mouvements.acteur();
 const mem={dt:0};const anime=()=>{inf=Mouvements.pose(SQ,A.c,MM,mem);BT.image.data.set(MM);BT.needsUpdate=true;U.shut.value=A.c[Mouvements.I.yeux];
  hB.set(...MM.subarray(D.hb*12,D.hb*12+12),0,0,0,1);L4.set(...hr,0,0,0,1);m4.copy(L4).premultiply(hB);jaw.matrix.copy(hB);jaw.matrixWorldNeedsUpdate=true;head.matrix.copy(m4);
  hv.hM.value.copy(m4);const be=hB.elements,yaw=Math.atan2(be[8],be[10]),wc=c0_.clone().applyMatrix4(m4),lc=c0_.clone().applyMatrix4(L4);hv.hang.value=Math.max(0,Math.min(1,be[5]*1.6-.3));
  hv.hG.value.copy(L4).premultiply(new THREE.Matrix4().makeTranslation(-lc.x,-lc.y,-lc.z)).premultiply(new THREE.Matrix4().makeRotationY(yaw)).premultiply(new THREE.Matrix4().makeTranslation(wc.x,wc.y,wc.z));HP.copy(wc);
  // ombre au sol, sous le bassin et les pieds
  const a=inf.ball.L,b=inf.ball.R,g=inf.bassin,wl=.5/(1+a[1]*.5),wr=.5/(1+b[1]*.5),wt=wl+wr+.55;const T=inf.tete,bs=1-Math.min(1,Math.max(0,(T[1]-2)/9));sh.position.x=(a[0]*wl+b[0]*wr+g[0]*.55+T[0]*bs*.8)/(wt+bs*.8);sh.position.z=(a[2]*wl+b[2]*wr+g[2]*.55+T[2]*bs*.8)/(wt+bs*.8);
  const k=SQ.k,dz=Math.hypot(a[2]-b[2],1)*.30*(wl+wr),dx=Math.hypot(a[0]-b[0],1)*.30*(wl+wr);sh.scale.set((2.1+dx)*k+bs*Math.abs(T[0]-g[0])*.75,(2.1+dz)*k+bs*Math.abs(T[2]-g[2])*.75,1);};
 const goal=now=>{from=W.slice();to=new Float32Array(W.length);to[st.corps]=1;ff=FW.slice();ft=new Float32Array(NF);ft[st.face]=1;p=now?1:0;if(now){W.set(to);FW.set(ft);build();anime();}};
 const lin=(u,h)=>u.value.set(h).convertSRGBToLinear();
 const look=()=>{F.coiffeOk?.();const sx=D===D0?0:1;lin(U.skin,SKIN[st.skin][1]);U.skinS.value.set(SKIN[st.skin][1]);lin(U.hair,HAIRC[st.hc][1]);lin(U.eye,EYES[st.eye][1]);lin(U.cloth,CLOTH[st.cloth][1]);U.clothS.value.set(CLOTH[st.cloth][1]);U.scar.value=st.scar;U.war.value=st.war;U.freck.value=st.freck;lin(U.paint,PAINT[st.paint][1]);lin(U.belt,BELT[st.belt][1]);U.model.value=st.model;U.motif.value=st.motif;U.fem.value=sx;U.top.value=st.top;lin(U.topc,CLOTH[st.topc][1]);const lp=LIPS[st.lips][1];lp?lin(U.lip,lp):U.lip.value.copy(U.skin.value).multiply(new T.Color(.84,.46,.44));U.tRel.value=LM.PEAUX[sx].relief;U.tTein.value=LM.PEAUX[sx].teinte;
  U.stub.value=st.hair==='Chauve'?0:st.hair==='Crête'?.85:1;U.buzz.value=st.hair==='Rasé'?.6:1;const brd=sx?'Sans':st.beard;U.stubB.value=({Sans:0,Naissante:.70,Moustache:0,Bouc:.30})[brd]??.85;coiffe(st.hair);coiffe(brd,1);F.habille?.()};
 // le personnage regarde vers +z (sens 1) ou vers -z (sens -1) ; x0, z0 : sa place dans l'arene
 const place=()=>{if(F.libre){root.rotation.y=F.cap+A.tour*Math.PI/180;root.position.set(F.x0,F.y0||0,F.z0);return}root.rotation.y=(root.sens>0?0:Math.PI)+F.yaw;root.position.set(F.x0,0,F.z0+root.sens*A.z*SQ.k);};
 // l'étoffe du pagne, après la pose et la place du gladiateur
 const etoffe=(ds,neuf)=>{const k=key+U.model.value;if(k!==formeJ){formeJ=k;jupe.forme(D,X0,U.model.value);if(p>=1)jupe.neuf||=jupe.m!==U.model.value;jupe.m=U.model.value}if(neuf)jupe.neuf=true;jupe.pas(ds,F,{MM,WI,WG,X0,EP})};
 const F={U,etoffe,jupe,peau:n=>{for(const m of mats.slice(0,3)){m.defines={...nbo,...(n?{PEAU:n}:{})};m.needsUpdate=true}},gCheveux:null,tetiere:head,casque:false,mem,st,A,root,yaw:0,x0:0,z0:0,look,goal,place,get inf(){return inf;},get S(){return SQ;},get D(){return D;},tete:()=>head.matrix,brut:()=>({MM,X0,WI,WG,NB,XM}),EP:()=>EP,
  // un point du personnage, dans l'arene
  pt:v=>{if(F.libre){const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y),e=root.scale.x;return[root.position.x+(c*v[0]+s*v[2])*e,root.position.y+v[1]*e,root.position.z+(c*v[2]-s*v[0])*e]}return[root.position.x+root.sens*v[0],v[1],root.position.z+root.sens*v[2]]},
  // charge un autre corps (homme ou femme)
  corps:()=>{const nd=DB[st.sex]||D0;if(nd===D)return;D=nd;const old=G;load();ms.forEach((m,i)=>m.geometry=G[i]);for(const g of old){for(const n in g.attributes)if(!/^(position|normal|tgt)$/.test(n))g.deleteAttribute(n);g.setIndex(null);g.dispose()}},
  tout:()=>{F.corps();look();goal(true);place();},
  fondu:(dt,calm)=>{if(p<1){p=calm?1:Math.min(1,p+dt/.32);const e=p*p*(3-2*p);for(let i=0;i<W.length;i++)W[i]=from[i]+(to[i]-from[i])*e;for(let i=0;i<NF;i++)FW[i]=ff[i]+(ft[i]-ff[i])*e;build();}},
  anime:()=>{anime();place();},
  // cheveux : ressort, en sous-pas pour rester stable
  barbeFine:f=>barbe?.finesse(f),cheveux:ds=>{
   if(SP.distanceTo(HP)>30)SP.copy(HP);for(let i=0;i<4&&ds>0;i++){SV.addScaledVector(HP.clone().sub(SP),ds/4*90).multiplyScalar(Math.exp(-ds/4*7));SP.addScaledVector(SV,ds/4*1.6);}
   sq+=ds;hv.sway.value.copy(SP).sub(HP).clampLength(0,1.5).multiplyScalar(.75);const vt=Math.min(1,A.vitesse/38);hv.sway.value.z-=vt*(1.9+.30*Math.sin(sq*17));hv.sway.value.x+=.045*Math.sin(sq*1.1)+.02*Math.sin(sq*2.7)+vt*.12*Math.sin(sq*9.5);hv.sway.value.z+=.03*Math.sin(sq*.9+1.);hv.sway.value.y+=vt*.7;}};
 PORTE.add(F);return F;};

// ---------- petits objets : armes et animaux
const RES={value:new T.Vector2(400,400)},INKW={value:1};
const part=(g,geo,col,fl,p=[0,0,0],r=[0,0,0],s=[1,1,1],shine=0)=>{const o=new T.Group(),q=new T.Mesh(geo,LUMIERE.uni(col,shine));q.userData.omb=LUMIERE.ombM;o.add(q);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);g.add(o);return o};
const cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n), sph=(r=1)=>new T.SphereGeometry(r,18,14), slab=(pts,d=.22)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s[p.length===2?'lineTo':'quadraticCurveTo'](...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.09,bevelSize:.09,bevelSegments:1,curveSegments:14});g.translate(0,0,-d/2);return g};
const GOLD='#d9a030';
// ---------- armes et pièces de tenue : matières dans lumiere.js
const armeM=LUMIERE.arme(),maille=g=>{const o=new T.Group(),b=new T.Mesh(g,armeM);b.frustumCulled=false;b.userData.omb=LUMIERE.ombM;o.add(b);return o};
const fiche=k=>ARMES3D.arme(k).i;
// ---------- fouet et chaînes : une suite de points reliés, avec leur poids
const HAUT=new T.Vector3(0,1,0);
class Corde{constructor(d,monde){const n=this.n=d.n;this.d=d;this.pas=d.l/n;this.p=[];this.q=[];for(let i=0;i<=n;i++){this.p.push(new T.Vector3);this.q.push(new T.Vector3)}
  this.S=d.chaine?n*4:n*2;this.R=7;const N=(this.S+1)*this.R,g=this.g=new T.BufferGeometry(),f=k=>new T.BufferAttribute(new Float32Array(N*k),k);g.setAttribute('position',f(3));g.setAttribute('normal',f(3));g.setAttribute('nl',g.attributes.normal);const c=f(3),m=f(1),C0=new T.Color(d.col||'#66747f');for(let i=0;i<N;i++){c.setXYZ(i,C0.r,C0.g,C0.b);m.setX(i,d.chaine?1:4)}g.setAttribute('col',c);g.setAttribute('mt',m);
  const ix=[];for(let i=0;i<this.S;i++)for(let j=0;j<this.R;j++){const a=i*this.R+j,b=i*this.R+(j+1)%this.R;ix.push(a,a+this.R,b,b,a+this.R,b+this.R)}g.setIndex(ix);this.o=maille(g);if(d.masse){this.b=maille(ARMES3D.objet(d.masse).g);this.o.add(this.b)}monde.add(this.o);this.neuf=true}
 raz(b,dir){for(let i=0;i<=this.n;i++){this.p[i].copy(b).addScaledVector(dir,i*this.pas*.3);this.p[i].y=Math.max(.3,this.p[i].y-i*this.pas*.8);this.q[i].copy(this.p[i])}this.neuf=false}
 // guide : [cible, force de 0 à 1] pour amener le bout sur la cible au moment du coup
 pas_(dt,b,dir,guide){if(this.neuf)this.raz(b,dir);const h=1/120;let m=Math.max(1,Math.min(6,Math.round(dt/h)));const e=dt/m,b0=this.b0||b.clone(),t=new T.Vector3,D=this.d,sol=D.masse==='boulet'?1.5:D.masse?1.1:.2;
  for(let s=1;s<=m;s++){const B=t.copy(b0).lerp(b,s/m).clone();for(let i=1;i<=this.n;i++){const p=this.p[i],q=this.q[i],lourd=i===this.n&&D.masse,fr=Math.exp(-e*(lourd?1.1:D.chaine?2:3.4));const x=p.x,y=p.y,z=p.z;p.x+=(p.x-q.x)*fr;p.y+=(p.y-q.y)*fr-e*e*105;p.z+=(p.z-q.z)*fr;q.set(x,y,z)}
   if(guide&&guide[1]>0)for(let i=1;i<=this.n;i++){const u=i/this.n;t.copy(B).lerp(guide[0],u);t.y+=Math.sin(PI*u)*guide[2];this.p[i].lerp(t,guide[1]*(D.masse?.25+.75*u:1)*(1-Math.exp(-e*60)))}
   for(let k=0;k<(D.masse?14:18);k++){this.p[0].copy(B);for(let i=0;i<this.n;i++){const a=this.p[i],c=this.p[i+1],l=t.copy(c).sub(a).length()||1e-3,f=(l-this.pas)/l,wa=i===0?0:1,wc=i+1===this.n&&D.masse?.15:1,w=wa+wc;if(l>this.pas||k%3===0){a.addScaledVector(t,f*wa/w);c.addScaledVector(t,-f*wc/w)}}}
   // la première partie du fouet garde la direction du manche
   if(!D.chaine)for(let i=1;i<4;i++){t.copy(B).addScaledVector(dir,i*this.pas);this.p[i].lerp(t,.30/i)}
   for(let i=1;i<this.n;i++){t.copy(this.p[i-1]).add(this.p[i+1]).multiplyScalar(.5);this.p[i].lerp(t,D.chaine?.10:.30);this.q[i].lerp(t,D.chaine?.06:.22)}
   for(let i=1;i<=this.n;i++){const p=this.p[i],y=i===this.n?sol:.2;if(p.y<y){p.y=y;this.q[i].x+=(p.x-this.q[i].x)*.35;this.q[i].z+=(p.z-this.q[i].z)*.35;this.q[i].y=y}}}
  this.b0=b.clone();this.dessine()}
 dessine(){const n=this.n,P=this.g.attributes.position,N=this.g.attributes.normal,D=this.d,cv=this.cv||=new T.CatmullRomCurve3(this.p,false,'catmullrom',.5),a=new T.Vector3,tg=new T.Vector3,u=new T.Vector3(1,0,0),v=new T.Vector3,z=new T.Vector3;let w=0;for(let i=0;i<=this.S;i++){const f=i/this.S;cv.getPoint(f,a);cv.getTangent(f,tg);u.addScaledVector(tg,-u.dot(tg));if(u.lengthSq()<1e-4)u.set(tg.y,-tg.x,.1);u.normalize();v.copy(tg).cross(u);
   let rx,ry;if(D.chaine){const c=i%4,b=c===0?.45:c===2?1.3:1.05,alt=(i>>2)%2;rx=D.r*b*(alt?1.35:.62);ry=D.r*b*(alt?.62:1.35)}else rx=ry=D.r+(D.r1-D.r)*Math.pow(f,.8);
   for(let j=0;j<this.R;j++){const t=j/this.R*PI*2,c=Math.cos(t),s=Math.sin(t);z.copy(u).multiplyScalar(c).addScaledVector(v,s);N.setXYZ(w,z.x,z.y,z.z);P.setXYZ(w,a.x+u.x*c*rx+v.x*s*ry,a.y+u.y*c*rx+v.y*s*ry,a.z+u.z*c*rx+v.z*s*ry);w++}}P.needsUpdate=N.needsUpdate=true;
  if(this.b){const e=this.p[n],k=this.p[n-1];tg.copy(k).sub(e).normalize();this.b.quaternion.setFromUnitVectors(HAUT,tg);this.b.position.copy(e).addScaledVector(tg,D.masse==='boulet'?-1.6:-.9)}}
 ote(){this.o.parent?.remove(this.o);this.g.dispose()}}
// ---------- traînée laissée par l'arme pendant le coup
class Trace{constructor(monde){this.n=22;this.h=[];const N=(this.n+1)*2,g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('a',new T.BufferAttribute(new Float32Array(N),1));g.setAttribute('b',new T.BufferAttribute(Float32Array.from({length:N},(_,i)=>i%2),1));const ix=[];for(let i=0;i<this.n;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix);
  this.o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:C('#fff6dc')}},vertexShader:'attribute float a,b;varying float vA,vB;void main(){vA=a;vB=b;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vA,vB;uniform vec3 c;void main(){float e=smoothstep(0.,.9,vB),k=min(.7,vA*(.10+.75*e*e));k*=smoothstep(1.02,.96,vB);gl_FragColor=vec4(mix(vec3(1.,.80,.45),c,e),k);}'}));this.o.frustumCulled=false;this.o.visible=false;this.o.renderOrder=5;monde.add(this.o)}
 // a : pied de la traînée, b : bout de l'arme ; actif pendant la frappe
 suit(ds,a,b,actif){for(const x of this.h)x.t+=ds;this.h=this.h.filter(x=>x.t<.15);if(actif)this.h.unshift({a:a.clone(),b:b.clone(),t:0});const h=this.h;this.o.visible=h.length>2;if(!this.o.visible)return;const P=this.g.attributes.position,A=this.g.attributes.a,cr=(k,f,ax)=>{const i=Math.floor(f),t=f-i,g=j=>h[Math.max(0,Math.min(h.length-1,j))][k][ax],p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)};
  for(let i=0;i<=this.n;i++){const f=i/this.n*(h.length-1),j=Math.floor(f),t0=h[j].t+((h[Math.min(h.length-1,j+1)].t)-h[j].t)*(f-j);for(const[q,k]of[[0,'a'],[1,'b']]){P.setXYZ(i*2+q,cr(k,f,'x'),cr(k,f,'y'),cr(k,f,'z'));A.setX(i*2+q,Math.max(0,1-t0/.15)*(1-i/this.n)*.9)}}P.needsUpdate=A.needsUpdate=true}
 vide(){this.h=[];this.o.visible=false}}
// ---------- objets en l'air ou au sol : armes lancées, jetées, éclats d'amphore
const VOL=[],SOL=[];
const lache=(g,M,v,rot,o={})=>{const m=maille(g),p=new T.Vector3,q=new T.Quaternion,s=new T.Vector3;M.decompose(p,q,s);m.position.copy(p);m.quaternion.copy(q);(o.monde||mDu).add(m);SOL.push({m,v:new T.Vector3(...v),w:new T.Vector3(...rot),t:0,rebond:0,vie:o.vie||1e9,y:o.y??.32,son:o.son});if(SOL.length>16){const x=SOL.shift();x.m.parent?.remove(x.m)}return m};
const chute=ds=>{for(const x of[...SOL]){x.t+=ds;if(x.t>x.vie){x.m.parent?.remove(x.m);SOL.splice(SOL.indexOf(x),1);continue}if(x.pose)continue;x.v.y-=95*ds;x.m.position.addScaledVector(x.v,ds);const a=x.w.length();if(a>1e-3)x.m.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(x.w.clone().divideScalar(a),a*ds));
  const d=new T.Vector3(0,1,0).applyQuaternion(x.m.quaternion),bas=x.m.position.y-Math.abs(d.y)*2.2;if(bas<x.y&&x.v.y<0){x.rebond++;x.m.position.y+=x.y-bas;x.v.multiplyScalar(.35);x.v.y=Math.abs(x.v.y)*.8;x.w.multiplyScalar(.45);if(x.rebond===1&&x.son)son('tombe',x.son,cote(x.m.position.z));if(x.rebond===1)poudre?.([x.m.position.x,0,x.m.position.z],2,.7)}
  if(x.rebond){// il se couche à plat
   const plat=d.clone();plat.y=0;if(plat.lengthSq()<.01)plat.set(1,0,0);plat.normalize();x.m.quaternion.premultiply(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(d,plat),1-Math.exp(-ds*9)))}
  if(x.rebond>3&&Math.abs(d.y)<.04){x.pose=true;x.m.position.y=x.y}}};
const VIT={shuriken:92,couteau:80,javelot:84,hachette:72,pierre:88,amphore:56,filet:58};
// lance un objet de p vers c ; rend une promesse tenue à l'arrivée
// l'arme qu'il tenait, lancée sur l'adversaire : elle pivote autour de son milieu, puis reste dans le sable
const DROITES=/^(lance|trident|hallebarde|javelots|dague|epee|glaive)$/;
const posee=(x,v,rot)=>{const i=x.m.children[0];x.m.updateMatrix();i.updateMatrix();const m=lache(ARMES3D.arme(x.arme).g,new T.Matrix4().multiplyMatrices(x.m.matrix,i.matrix),v,rot,{son:x.arme});if(fiche(x.arme).corde)drape(x.arme,m);mDu.remove(x.m);VOL.splice(VOL.indexOf(x),1)};
const lancerArme=(k,p,c,o={})=>{const i=fiche(k),mi=Math.min(5,i.L*.42),m=new T.Group(),u=maille(ARMES3D.arme(k).g);if(i.corde)drape(k,u);u.position.y=-mi;m.add(u);mDu.add(m);m.position.set(...p);if(o.M)m.quaternion.setFromRotationMatrix(o.M);const s=Math.sign(c[2]-p[2])||1,droit=DROITES.test(k),L=ARMES[k].s>=1.4,q=c.slice();const dv=c.map((v,j)=>v-p[j]),dl=Math.hypot(...dv),dir=dv.map(v=>v/dl);if(droit)for(let j=0;j<3;j++)q[j]-=dir[j]*Math.min(dl-2,(i.Lp||i.L)-mi-.6);else q[2]-=s*2.2;const D=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),x={m,k:'arme',arme:k,p,c:q,d:D/(droit?44:L?56:72),t:0,dir,arc:droit?0:L?2.6:1.2,sens:s,droit,tourne:L?11:19,...o};return new Promise(r=>{x.r=r;VOL.push(x)})};
const lancer=(k,p,c,o={})=>{const g=k==='filet'?ARMES3D.objet('filetOuvert').g:k==='pierre'?ARMES3D.objet('pierre').g:k==='shuriken'?ARMES3D.objet('shuriken').g:ARMES3D.arme({couteau:'couteaux',hachette:'hachettes',javelot:'javelots',amphore:'amphore'}[k]).g,m=maille(g);mDu.add(m);const dz=c[2]-p[2],D=Math.hypot(c[0]-p[0],c[1]-p[1],dz),d=D/VIT[k],x={m,k,p,c,d,t:-(o.retard||0),arc:{amphore:3.4,filet:2.6,hachette:1.6,pierre:1,javelot:.9}[k]??.4,sens:Math.sign(dz)||1,...o};m.visible=false;return new Promise(r=>{x.r=r;VOL.push(x)})};
const vole=ds=>{for(const x of[...VOL]){x.t+=ds;if(x.t<0)continue;const m=x.m,u=x.t/x.d,rate=x.rate;m.visible=true;
  if(x.k==='filet'&&x.colle){x.colle+=ds;const f=x.colle;const b=x.cible?x.cible():x.c;m.quaternion.identity();const e=Mouvements.smooth(0,.16,f),G=x.gros||1,q=(.8-.24*e)*G,h=(.8+4.4*e)*(G>1?1.12:1);m.scale.set(q,h,q);m.position.set(b[0],b[1]+1.5-1.3*h,b[2]);if(f>(x.tient||.75)){mDu.remove(m);VOL.splice(VOL.indexOf(x),1)}continue}
  const L=v=>x.p.map((a,i)=>a+(x.c[i]-a)*v),pos=L(u);pos[1]+=Math.sin(PI*Math.min(1.3,u))*x.arc;m.position.set(...pos);const s=x.sens,t=x.t;
  if(x.droit)m.quaternion.setFromUnitVectors(HAUT,new T.Vector3(x.dir[0],x.dir[1]-(u>1?(u-1)*.25:0),x.dir[2]).normalize());
  else if(x.k==='javelot'){const vy=(x.c[1]-x.p[1]+Math.cos(PI*u)*PI*x.arc)/x.d-(u>1?(u-1)*40:0),v=new T.Vector3((x.c[0]-x.p[0])/x.d,vy,(x.c[2]-x.p[2])/x.d).normalize();m.quaternion.setFromUnitVectors(HAUT,v)}
  else if(x.k==='shuriken'){m.quaternion.setFromEuler(new T.Euler(PI/2-.5*s,0,t*34))}
  else if(x.k==='filet'){const e=Math.min(1,t/x.d*1.15);m.scale.setScalar((.18+.62*e)*(x.gros||1));m.quaternion.setFromEuler(new T.Euler(s*(1.15+.15*Math.sin(t*9)),t*3.2,0))}
  else if(x.k==='pierre')m.rotation.set(t*14,t*9,0);
  else{m.quaternion.setFromEuler(new T.Euler(0,s>0?-PI/2:PI/2,0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-((t-x.d)*(x.tourne||(x.k==='amphore'?9:21))+PI/2)))}
  if(u>=1&&!x.fait){x.fait=true;x.r();if(x.arme&&!rate){posee(x,[alea(-7,7),ARMES[x.arme].s>=1.4?5:14,-s*alea(3,8)],[alea(-7,7),3,alea(4,9)]);continue}if(!rate){if(x.k==='filet'){x.colle=.001;continue}mDu.remove(m);VOL.splice(VOL.indexOf(x),1);if(x.k==='amphore')brise(x.c,s);else if(x.k==='pierre'||x.rebond)lache(g0(x),m.matrixWorld0||new T.Matrix4().compose(m.position,m.quaternion,m.scale),[alea(-7,7),16,-s*12],[9,3,6],{vie:2.2});continue}}
  // manqué : il file, puis se plante ou roule dans le sable
  if(x.arme&&u>=1){pos[1]-=(x.t-x.d)**2*70;m.position.y=pos[1];if(pos[1]<2){poudre?.([pos[0],0,pos[2]],3,1);posee(x,[alea(-3,3),9,s*9],[s*6,2,0])}continue}
  if(u>=1){pos[1]-=(x.t-x.d)**2*70;m.position.y=pos[1];if(pos[1]<(x.k==='filet'?.4:1.1)){mDu.remove(m);VOL.splice(VOL.indexOf(x),1);poudre?.([pos[0],0,pos[2]],2,.8);son('joue',x.k==='amphore'?'amphore':x.k==='filet'?'filet':x.k==='pierre'?'appel':'plante',{pan:cote(pos[2]),vol:.75});if(x.k==='amphore')brise([pos[0],.6,pos[2]],s);else if(x.k!=='filet'){const e=maille(g0(x));if(x.k==='pierre')e.position.set(pos[0],.4,pos[2]);else{e.position.set(pos[0],{javelot:7,couteau:2.6,hachette:2.2}[x.k]||.9,pos[2]);e.quaternion.setFromEuler(new T.Euler(PI-s*.55,s>0?0:0,0))}mDu.add(e);SOL.push({m:e,t:0,vie:5,pose:true});if(SOL.length>16){const q=SOL.shift();q.m.parent?.remove(q.m)}}}}}};
const g0=x=>x.m.children[0].geometry,brise=(p,s)=>{for(let i=0;i<7;i++)lache(ARMES3D.objet('eclat').g,new T.Matrix4().makeTranslation(p[0],p[1],p[2]),[alea(-14,14),alea(6,24),-s*alea(-4,16)],[alea(-12,12),alea(-12,12),alea(-9,9)],{vie:1.6+Math.random(),y:.2})};
const balaye=()=>{for(const l of[VOL,SOL])while(l.length){const x=l.pop();x.m.parent?.remove(x.m);x.r?.()}};
// ---------- Décor ----------
// Les arènes sont dans arenes.js. Une seule est en mémoire à la fois.
let AR=null,vue='duel',RT=.5,HT=.62,POUDRE='#f5cc8f';

// ---------- un gladiateur du jeu : corps + arme
// point de la peau le plus proche d'un point du corps de référence, suivi dans la pose du moment
const PEAU=new Map,ancre=({MM,X0,WI,WG,NB,XM},x,y,z)=>{const c=x.toFixed(2)+y.toFixed(2)+z.toFixed(2);let v=PEAU.get(c);if(v===undefined){let m=1e9;v=0;for(let i=0;i<NB;i++){const d=(XM[i*3]-x)**2+(XM[i*3+1]-y)**2+(XM[i*3+2]-z)**2;if(d<m){m=d;v=i}}PEAU.set(c,v)}
 const p=[X0[v*3],X0[v*3+1],X0[v*3+2]],o=[0,0,0];for(let j=v*4;j<v*4+4;j++){const w=WG[j]/255;if(!w)continue;const b=WI[j]*12;for(let i=0;i<3;i++)o[i]+=w*(MM[b+i*4]*p[0]+MM[b+i*4+1]*p[1]+MM[b+i*4+2]*p[2]+MM[b+i*4+3])}return o};
const vers=l=>({...l,t:TENUES.propre(l.t),hair:HAIR[l.hair]||'Chauve',beard:BEARD[l.beard]||'Sans'});
const nouveau=(monde,vite,plus)=>{const st={...vers(Object.fromEntries(Object.keys(OPT).map(k=>[k,0]))),corps:2,vite,...plus};const F=combattant(st,monde);F.tout();
const main=new T.Group();main.matrixAutoUpdate=false;F.root.add(main);let k0=null,corde=null,trace=null,cle='';const P=new T.Vector3,B=new T.Vector3,Z=new T.Vector3,D=new T.Vector3;F.main=main;F.arme='';F.monde=monde;
 F.mesureMain=()=>{};
 // prend une arme (ou aucune)
 F.porte=k=>{k=ARMES[k]?k:'';if(k===F.arme&&main.children.length)return F;F.arme=k;main.clear();corde?.ote();corde=null;trace?.vide();if(k){const a=ARMES3D.arme(k),W=ARMES[k];k0=a.i;main.add(maille(a.g));main.scale.set(1,1,1);F.A.armer(Gestes.TEN[W.tenue]);F.A.rythme=W.rythme||1;if(k0.corde&&!vite)corde=new Corde(k0.corde,monde);trace||=vite?null:new Trace(monde);F.tiens(0)}else{k0=null;F.A.armer(null);F.A.rythme=1}return F};
 // l'arme suit la main ; la corde suit l'arme
 F.tiens=ds=>{if(!F.arme)return;const q=F.inf.arme;if(!q)return;const c=CL[F.A.nom],y=D.set(...q.d),x=B.set(...q.k),z=Z.copy(x).cross(y);main.matrix.makeBasis(x,y,z).setPosition(P.set(...q.P));main.matrixWorldNeedsUpdate=true;
  const parti=c.lance&&F.A.t>=c.impact&&F.A.t<c.impact+.30;main.visible=!parti||F.arme==='fronde';if(!ds)return;
  F.root.updateMatrixWorld();const M=new T.Matrix4().multiplyMatrices(F.root.matrix,main.matrix),pt=(u,v)=>new T.Vector3(u,v,0).applyMatrix4(M),dir=new T.Vector3(0,1,0).transformDirection(M);F.Mw=M;
  if(corde){const b=new T.Vector3(...k0.corde.base).applyMatrix4(M);let g=null;if(c.ronde&&F.A.t>c.ronde[0]&&F.A.t<c.ronde[1]){const h=dir.clone();h.y=0;h.normalize();const w=Mouvements.smooth(c.ronde[0],c.ronde[0]+.3,F.A.t);g=[b.clone().addScaledVector(h,k0.corde.l*.97).add(new T.Vector3(0,.6,0)),w*.8,0]}else if(c.arme&&c.impact&&!F.A.nom.endsWith('.sort')){const u=(F.A.t-c.impact)/F.A.rythme,w=u<0?Mouvements.smooth(-.13,-.01,u):1-Mouvements.smooth(.02,.10,u);if(w>0){const cib=F.cib?new T.Vector3(...F.cib):new T.Vector3(...F.pt([0,F.S.k*(c.recu==='jambes'?5:c.recu==='ventre'?11:15.5),b.clone().distanceTo(b)+F.S.k*8+k0.L*.8])),v=cib.clone().sub(b),l=k0.corde.l*.985;if(v.length()>l)cib.copy(b).addScaledVector(v.normalize(),l);g=[cib,w,k0.corde.chaine?.4:1.4*(1-Mouvements.smooth(-.13,0,u))]}}corde.pas_(ds,b,dir,g)}
  if(trace){const imp=c.impact/F.A.rythme,t=F.A.t/F.A.rythme,act=c.arme&&c.impact&&!c.lance&&!F.A.nom.endsWith('.sort')&&t>imp-(c.tour?.45:.20)&&t<imp+.13&&!c.pointe;let a,b;if(corde){a=corde.p[Math.floor(corde.n*.72)];b=corde.p[corde.n]}else{const L=c.talon?-(k0.Lb||3):k0.L;a=pt(0,L*.55);b=pt(k0.cote||0,L)}trace.suit(ds,a,b,act)}};
 // lâche l'arme : elle tombe dans le sable
 F.lacher=(v=[0,8,0],rot=[4,2,7])=>{if(!F.arme)return;const g=ARMES3D.arme(F.arme).g;F.tiens(1e-4);const M=F.Mw;if(M&&main.visible){const m=lache(g,M,v,rot,{monde,son:F.arme,vie:F.libre?4.5:0});if(k0.corde)drape(F.arme,m)}F.porte('')};
 // équipement des capacités : cuirasse, casque, bouclier. sk : liste de ses capacités
 let bou=null,cas=null,fio=null,et=null,halo=null;const tn={c:new T.Vector4,k:0,t:0,d:1};
 // les pièces de la tenue passent devant la cuirasse et le casque des capacités
 F.equipe=sk=>{sk=sk||[];F.capA=sk.includes('armure');F.capC=sk.includes('casque');if(F.capC&&!cas){cas=maille(ARMES3D.objet('casque').g);F.tetiere.add(cas)}F.look();
  const b=sk.includes('bouclier');if(b&&!bou){bou=maille(ARMES3D.objet('bouclier').g);bou.matrixAutoUpdate=false;F.root.add(bou)}if(bou)bou.visible=b;F.bou=b;if(et)et.visible=false;tn.k=0;F.U.teinte.value.w=0;return F};
 F.perdBouclier=()=>{if(!F.bou)return;F.bou=false;bou.visible=false;F.root.updateMatrixWorld();lache(ARMES3D.objet('bouclier').g,new T.Matrix4().multiplyMatrices(F.root.matrix,bou.matrix),[alea(-9,9),26,-F.root.sens*8],[5,3,9],{monde,vie:6,y:.4,son:'bouclier'})};
 // couleur passagère de la peau : poison, rage…
 F.teinte=(col,k,d)=>{const q=C(col);tn.c.set(q.r,q.g,q.b,0);tn.k=k;tn.t=0;tn.d=d};
 F.etoiles=v=>{if(v&&!et){et=new T.Group();for(let i=0;i<4;i++){const s=[];for(let j=0;j<10;j++){const a=j/10*PI*2+PI/2,r=j%2?.26:.62;s.push([Math.cos(a)*r,Math.sin(a)*r])}part(et,slab(s,.1),i%2?'#ffd257':'#fff0b0')}F.root.add(et)}if(et)et.visible=v};
 F.halo=col=>{if(!halo){halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:C(col)},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float k;void main(){float r=length(u),q=mix(.25,.92,sqrt(k)),a=1.3*smoothstep(.20,.04,abs(r-q))+.5*smoothstep(q,0.,r);gl_FragColor=vec4(c,min(1.,a)*(1.-k*k));}'}));halo.rotation.x=-PI/2;halo.position.y=.06;halo.scale.setScalar(7);F.root.add(halo)}halo.material.uniforms.c.value.set(col);halo.t=0};
 F.fiole=k=>{if(fio){F.root.remove(fio);fio=null}if(k){fio=maille(ARMES3D.objet(k).g);F.root.add(fio)}};
 const bx=new T.Vector3,by=new T.Vector3,bz=new T.Vector3,bo=new T.Vector3;
 F.accessoires=ds=>{const i=F.inf;if(F.bou){const c=i.coude.L,p=i.poignet.L;by.set(p[0]-c[0],p[1]-c[1],p[2]-c[2]).normalize();bz.set(.62,.12,.85).addScaledVector(by,-bz.set(.62,.12,.85).dot(by)).normalize();bx.crossVectors(by,bz);bo.set(c[0]*.35+p[0]*.65,c[1]*.35+p[1]*.65,c[2]*.35+p[2]*.65).addScaledVector(bz,.62*F.S.k);bou.matrix.makeBasis(bx,by,bz).setPosition(bo);bou.matrixWorldNeedsUpdate=true}
  if(fio){const c=i.coude.L,p=i.poignet.L,t=i.tete;by.set(p[0]-c[0],p[1]-c[1],p[2]-c[2]).normalize();fio.position.set(p[0]+by.x*.9,p[1]+by.y*.9,p[2]+by.z*.9);bz.set(t[0]-p[0],t[1]+.4-p[1],t[2]+1.6-p[2]).normalize();fio.quaternion.setFromUnitVectors(HAUT,bz);fio.position.addScaledVector(bz,-.7)}
  if(et&&et.visible){et.t=(et.t||0)+ds;et.position.set(i.tete[0],i.tete[1]+2.9*F.S.k,i.tete[2]+.4);et.children.forEach((o,j)=>{const a=et.t*4.2+j*PI/2;o.position.set(Math.cos(a)*1.9,Math.sin(a*2)*.18,Math.sin(a)*1.9);o.rotation.y=et.t*5+j})}
  if(tn.k){tn.t+=ds;const u=tn.t/tn.d;if(u>=1){tn.k=0;F.U.teinte.value.w=0}else{F.U.teinte.value.copy(tn.c);F.U.teinte.value.w=tn.k*Math.min(1,tn.t/.12)*(1-Mouvements.smooth(.6,1,u))}}
  if(halo){halo.t+=ds;const u=Math.min(1,halo.t/.8);halo.visible=u<1;halo.material.uniforms.k.value=u}};
 // ---------- tenues de guerre (voir parures.js) : tête, dos, cape, aura. Décor seulement.
 let cosC='',cTete=null,cDos=null,cape=null,aura=null,dosZ=-1.6,large=2.2,hautE=7.8,mesC='';const mB=new T.Matrix4(),v0=new T.Vector3,v1=new T.Vector3;
 // profondeur du dos et largeur des épaules, selon la corpulence
 const mesureDos=()=>{if(mesC===cle)return;mesC=cle;const{X0,NB}=F.brut();let z=0;for(let i=0;i<NB;i++){const x=X0[i*3],y=X0[i*3+1];if(Math.abs(x)<1.9&&y>3.6&&y<8)z=Math.min(z,X0[i*3+2])}dosZ=z;large=Math.abs(F.S.J.shL[0]);hautE=F.S.J.shL[1];if(cape)cape.neuf=true};
 class Cape{constructor(o,monde){this.R=9;this.K=11;this.p=[0,1].map(()=>Array.from({length:this.R},()=>new T.Vector3));this.o=this.p.map(l=>l.map(()=>new T.Vector3));const n=this.R*this.K,g=this.g=new T.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));this.P=new Float32Array(n*6);this.N=new Float32Array(n*6);const c=new Float32Array(n*6),a=C(o[0]),b=C(o[1]);
   for(let l=0;l<2;l++)for(let i=0;i<this.R;i++)for(let j=0;j<this.K;j++){const q=j===0||j===this.K-1||i===this.R-1?b:a;c.set([q.r,q.g,q.b],(l*n+i*this.K+j)*3)}A('position',this.P,3);A('normal',this.N,3);A('nl',this.N,3);A('col',c,3);A('mt',new Float32Array(n*2).fill(12),1);
   const ix=[];for(let i=0;i<this.R-1;i++)for(let j=0;j<this.K-1;j++){const q=i*this.K+j,s=q+this.K;ix.push(q,q+1,s,q+1,s+1,s, n+q,n+s,n+q+1,n+q+1,n+s,n+s+1)}g.setIndex(ix);this.m=maille(g);this.monde=monde;monde.add(this.m);this.neuf=true}
  pas(ds){const k=F.S.k,L=11.6*k/(this.R-1);
   F.root.updateMatrix();const M=v=>v.applyMatrix4(mB).applyMatrix4(F.root.matrix),att=[-1,1].map(s=>M(new T.Vector3(s*(large*1.12),hautE+.15,dosZ*.55))),ar=new T.Vector3(0,0,-1).transformDirection(mB).applyQuaternion(F.root.quaternion);ar.y*=.25;ar.normalize();const bas=[-1,1].map(s=>M(new T.Vector3(s*(large*.8),0,dosZ-.5)));
   const run=(h,n)=>{for(let q=0;q<n;q++)for(let s=0;s<2;s++){const p=this.p[s],o=this.o[s];for(let i=1;i<this.R;i++){const v=v0.copy(p[i]).sub(o[i]).multiplyScalar(Math.exp(-h*4.5));o[i].copy(p[i]);p[i].add(v);p[i].y-=62*h*h}p[0].copy(att[s]);
     for(let it=0;it<5;it++)for(let i=1;i<this.R;i++){v0.copy(p[i]).sub(p[i-1]);const d=v0.length()||1,e=(d-L)/d;if(i===1)p[i].addScaledVector(v0,-e);else{p[i-1].addScaledVector(v0,e*.5);p[i].addScaledVector(v0,-e*.5)}
      // elle reste derrière le dos et les jambes, et ne passe pas sous le sable
      const f=Math.min(1,i*L/(8*k)),q0=v1.copy(bas[s]).sub(att[s]).multiplyScalar(f).add(att[s]),z=(p[i].x-q0.x)*ar.x+(p[i].y-q0.y)*ar.y+(p[i].z-q0.z)*ar.z,mi=.25*k+.16*i*k*.55;if(z<mi){p[i].addScaledVector(ar,mi-z);o[i].addScaledVector(ar,mi-z)}if(p[i].y<.18)p[i].y=.18}}
    // les deux bords gardent leur écart
    for(let i=1;i<this.R;i++){const a=this.p[0][i],b=this.p[1][i],w=(2.3*large+.13*i)*(1),d=v0.copy(b).sub(a).length()||1,e=(d-w)/d*.4;v0.copy(b).sub(a);a.addScaledVector(v0,e);b.addScaledVector(v0,-e)}};
   if(this.neuf||this.p[0][0].distanceTo(att[0])>12){this.neuf=false;for(let s=0;s<2;s++)for(let i=0;i<this.R;i++){this.p[s][i].copy(att[s]).addScaledVector(ar,.2+i*.12);this.p[s][i].y-=i*L;this.o[s][i].copy(this.p[s][i])}run(1/60,40)}else if(ds>0)run(Math.min(ds,.034),1);
   const n=this.R*this.K,a=v0,X=this.P,N=this.N;for(let i=0;i<this.R;i++)for(let j=0;j<this.K;j++){const u=j/(this.K-1),t=i/(this.R-1),q=(i*this.K+j)*3;a.copy(this.p[0][i]).lerp(this.p[1][i],u);const pli=Math.sin(u*PI*6+.6)*.34*t+Math.sin(u*PI)*(.55-.15*t);X[q]=a.x+ar.x*pli;X[q+1]=Math.max(.12,a.y+ar.y*pli+(i===0?Math.sin(u*PI)*.35*k:0));X[q+2]=a.z+ar.z*pli}
   const K=this.K,R=this.R,g=(i,j,c)=>X[(Math.max(0,Math.min(R-1,i))*K+Math.max(0,Math.min(K-1,j)))*3+c];for(let i=0;i<R;i++)for(let j=0;j<K;j++){const ux=g(i,j+1,0)-g(i,j-1,0),uy=g(i,j+1,1)-g(i,j-1,1),uz=g(i,j+1,2)-g(i,j-1,2),wx=g(i+1,j,0)-g(i-1,j,0),wy=g(i+1,j,1)-g(i-1,j,1),wz=g(i+1,j,2)-g(i-1,j,2);let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;if(x*ar.x+y*ar.y+z*ar.z<0){x=-x;y=-y;z=-z}const l=Math.hypot(x,y,z)||1,q=(i*K+j)*3;x/=l;y/=l;z/=l;N[q]=x;N[q+1]=y;N[q+2]=z;N[n*3+q]=-x;N[n*3+q+1]=-y;N[n*3+q+2]=-z;for(let c=0;c<3;c++)X[n*3+q+c]=X[q+c]-[x,y,z][c]*.12}
   for(const k of['position','normal'])this.g.attributes[k].needsUpdate=true;this.g.attributes.nl.needsUpdate=true}
  ote(){this.monde.remove(this.m);this.g.dispose()}}
 const auraM=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:C(c[0])},b:{value:C(c[1])},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 a,b;uniform float t;void main(){float r=length(u),q=atan(u.y,u.x),w=.70+.05*sin(q*7.+t*2.1)+.03*sin(q*13.-t*3.),k=smoothstep(.11,.03,abs(r-w)),f=smoothstep(w,.15,r)*.0+.42*smoothstep(.98,.55,r)*smoothstep(.1,.6,r),e=step(.0,sin(q*3.+t*.9))*smoothstep(.03,.01,abs(r-.88))*.9;gl_FragColor=vec4(mix(b,a,k+e),max(max(k,e),f)*smoothstep(1.,.95,r));}'});
 const brasM=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:C(c[0])},b:{value:C(c[1])},t:{value:0},h:{value:300}},vertexShader:'attribute vec4 s;uniform float t,h;varying float v;varying float m;void main(){float k=fract(t*s.w+s.x);v=k;m=s.z;float q=s.y+k*1.6;vec3 p=vec3(cos(q)*(3.2+s.z*1.6),.3+k*13.,sin(q)*(3.2+s.z*1.6));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=(.34+.3*s.z)*(1.-k*.6)*h*projectionMatrix[1][1]/gl_Position.w;}',fragmentShader:'uniform vec3 a,b;varying float v;varying float m;void main(){vec2 u=abs(gl_PointCoord*2.-1.);if(u.x+u.y>1.)discard;gl_FragColor=vec4(mix(a,b,step(.5,u.x+u.y)),smoothstep(0.,.08,v)*smoothstep(1.,.7,v));}'});
 F.orne=cos=>{cos=window.PARURES?.propre(cos)||{};const c=[cos.t,cos.d,cos.a,cos.b?.e,cos.b?.c1,cos.b?.c2,cos.b?.c3].join();if(!!cos.t!==!!F.cosT){F.cosT=!!cos.t;F.look()}if(c===cosC){if(cTete)cTete.visible=!F.casque;if(cape)cape.neuf=true;return F}cosC=c;if(cTete)F.tetiere.remove(cTete);if(cDos)F.root.remove(cDos);cape?.ote();if(aura){F.root.remove(aura);aura.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}cTete=cDos=cape=aura=null;
  const o=PARURES.objets,ge=k=>{try{return PARURES.modele(k,cos.b)}catch(e){console.warn(e);return null}};if(cos.t){const g=ge(cos.t);if(g){cTete=maille(g);cTete.visible=!F.casque;F.tetiere.add(cTete)}}
  if(cos.d){const q=o[cos.d];if(q.cape){cape=new Cape(q.cape,monde);cDos=new T.Group();for(const s of[-1,1])part(cDos,sph(.42),GOLD);if(q.col)for(let i=0;i<13;i++)part(cDos,sph(.52),i%2?'#ffffff':'#dfe8ee')}else{const g=ge(cos.d);if(g){cDos=new T.Group();cDos.add(maille(g))}}if(cDos){cDos.matrixAutoUpdate=false;F.root.add(cDos)}}
  if(cos.a){aura=new T.Group();const m=new T.Mesh(new T.PlaneGeometry(2,2),auraM(o[cos.a].c));m.rotation.x=-PI/2;m.position.y=.07;m.scale.setScalar(5.6);const g=new T.BufferGeometry(),n=26,s=new Float32Array(n*4);for(let i=0;i<n;i++)s.set([(i*.7548)%1,i*2.4,(i*.5698)%1,.16+.12*((i*.71)%1)],i*4);g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new T.BufferAttribute(s,4));const p=new T.Points(g,brasM(o[cos.a].c));p.frustumCulled=false;aura.add(m,p);F.root.add(aura)}return F};
 F.capes=v=>{if(capeT)capeT.o.visible=v;if(cape)cape.m.visible=v};
 F.tenue=ds=>{if(!cDos&&!cape&&!aura)return;if(cDos||cape){mesureDos();mB.set(...F.brut().MM.subarray(36,48),0,0,0,1)}
  if(cDos){cDos.matrix.copy(mB);if(cape){const l=cDos.children;for(const s of[0,1])l[s].position.set((s?1:-1)*(large*.62),hautE+.62,.15);for(let i=2;i<l.length;i++){const a=(i-2)/12*PI;l[i].position.set(Math.cos(a)*(large*.9),hautE+.5,dosZ*.2-Math.sin(a)*1.15)}}else cDos.matrix.multiply(new T.Matrix4().makeTranslation(0,0,dosZ-.12));cDos.matrixWorldNeedsUpdate=true}
  cape?.pas(ds);if(aura){const i=F.inf.bassin;aura.position.set(i[0],0,i[2]);for(const o of aura.children){o.material.uniforms.t.value+=ds;if(o.material.uniforms.h)o.material.uniforms.h.value=RES.value.y*(cv?.width&&cv.clientWidth?cv.width/cv.clientWidth:1)*.5}}};
 // ---------- tenue : matières peintes (réglages du shader), pièces en 3D et cape. Rien n'est créé tant que rien n'est porté.
 const tn3={},pose3=new T.Matrix4;let capeT=null,cles='';
 const mis=k=>TENUES.items[st.t?.[k]];
 F.coiffeOk=()=>{const i=mis('tete');const n=!i&&!F.cosT&&!!F.capC;F.casque=i?!!i.cache:n;if(cas)cas.visible=n;F.U.arm.value=F.capA&&!mis('torse')?1:0};
 F.habille=()=>{const U=F.U,peint=(s,u,o)=>{const i=mis(s);U[u].value=i?i.m:0;if(i)i.c.forEach((c,j)=>U.pal.value[o+j].set(c))};peint('torse','tT',0);peint('bras','tB',3);peint('jambes','tJ',6);
  const b=mis('bas');if(b){U.model.value=b.m;U.motif.value=0;U.clothS.value.set(b.c[0]);U.cloth.value.set(b.c[0]).convertSRGBToLinear();U.gem2.value.set(b.c[1]);U.gem3.value.set(b.c[2]);U.belt.value.set({6:'#4a2b1a',7:'#e9e2cf',8:'#d7b45a',9:'#5a201c',10:'#4a2b1a',11:'#4b2d1c',12:'#c9d6e8',13:'#241b1e',14:'#dca437'}[b.m]).convertSRGBToLinear()}
  const d=mis('dos'),dr=d&&typeof d.m==='number';U.tC.value=dr?1:0;const j=mis('jambes'),sl=j&&{2:1,5:1,8:1}[j.m];U.soul.value=sl?1:0;
  const cl=JSON.stringify([st.t?.tete,st.t?.epaules,st.t?.dos,sl&&st.t.jambes]);if(cl===cles)return;cles=cl;
  const met=(k,g,par)=>{if(tn3[k]){tn3[k].parent.remove(tn3[k]);delete tn3[k]}if(g){const o=tn3[k]=maille(g);if(par!==F.tetiere)o.matrixAutoUpdate=false;par.add(o)}};
  const h=mis('tete'),e=mis('epaules');met('tete',h&&TENUES.piece('tete',h.m,h.c),F.tetiere);for(const s of[1,-1])met('ep'+s,e&&TENUES.piece('epaules',e.m,e.c,e.m==='coquille'?s:1),F.root);
  met('dos',d&&!dr&&TENUES.piece('dos',d.m,d.c),F.root);for(const s of[1,-1])met('so'+s,sl&&TENUES.piece('soulier',j.m,j.c),F.root);
  if(!dr){capeT?.ote();capeT=null}else{capeT||=new TENUES.Cape(monde,AMB);capeT.regle(d.m,d.c)}};
 const ax_=new T.Vector3,ay_=new T.Vector3,az_=new T.Vector3,ao_=new T.Vector3,sub3=(o,a,b)=>o.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 F.suitTenue=ds=>{const q=['ep1','ep-1','dos','so1','so-1'].some(k=>tn3[k]);if(!q&&!capeT)return;const B=F.brut(),a=(x,y,z)=>ancre(B,x,y,z);
  for(const s of[1,-1]){const o=tn3['ep'+s];if(!o)continue;const h=a(1.75*s,8.35,.05),c=a(3.15*s,7.0,.2),f=a(2.45*s,7.55,1.0),r=a(2.45*s,7.55,-.7);sub3(az_,f,r);const k=az_.length()/1.70;az_.normalize();sub3(ax_,c,h);ax_.addScaledVector(az_,-ax_.dot(az_)).normalize();ay_.crossVectors(az_,ax_).multiplyScalar(s);ao_.set((h[0]+c[0]+f[0]+r[0])/4,(h[1]+c[1]+f[1]+r[1])/4,(h[2]+c[2]+f[2]+r[2])/4);
   o.matrix.makeBasis(ax_.multiplyScalar(k),ay_.multiplyScalar(k),az_.multiplyScalar(k)).setPosition(ao_);o.matrixWorldNeedsUpdate=true}
  if(tn3.dos){const c=a(0,6.9,-.8),h=a(0,7.9,-.6),l=a(1.2,6.9,-.9),r=a(-1.2,6.9,-.9);sub3(ax_,r,l);const k=ax_.length()/2.4;ax_.normalize();sub3(ay_,h,c);ay_.addScaledVector(ax_,-ay_.dot(ax_)).normalize();az_.crossVectors(ax_,ay_);tn3.dos.matrix.makeBasis(ax_.multiplyScalar(k),ay_.multiplyScalar(k),az_.multiplyScalar(k)).setPosition(...c);tn3.dos.matrixWorldNeedsUpdate=true}
  for(const s of[1,-1]){const o=tn3['so'+s];if(!o)continue;const n=s>0?71:77,J=F.S.J,b=J[s>0?'baL':'baR'],an=J[s>0?'anL':'anR'],k=(b[2]-an[2])/1.575,M=B.MM,m=n*12;pose3.set(...M.subarray(m,m+12),0,0,0,1);const loc=new T.Matrix4().makeScale(k*s,k,k);loc.setPosition(b[0]-2.264*k*s,b[1]+8.007*k,b[2]-1.671*k);o.matrix.multiplyMatrices(pose3,loc);o.matrixWorldNeedsUpdate=true}
  if(capeT){F.root.updateMatrix();const M=F.root.matrix,v=new T.Vector3,w=p=>{v.set(p[0],p[1],p[2]).applyMatrix4(M);return[v.x,v.y,v.z]},dv=(p,q)=>{const d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],l=Math.hypot(...d);return[d.map(x=>x/l),l]},k=F.S.k;
   const fr=w(a(0,5.5,1.48)),bk=w(a(0,5.5,-.65)),lf=w(a(1.62,5.5,.3)),rt=w(a(-1.62,5.5,.3)),up=w(a(0,7.9,-.6)),lo=w(a(0,3.5,-.6)),[X,wx]=dv(lf,rt),[Y]=dv(up,lo);let Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];const df=[fr[0]-bk[0],fr[1]-bk[1],fr[2]-bk[2]],prof=Math.abs(df[0]*Z[0]+df[1]*Z[1]+df[2]*Z[2]),c=[0,1,2].map(i=>(fr[i]+bk[i])/2);const back=Z.map(x=>-x);
   const E={c,x:X,y:Y,z:back,h:3.3*k,a:wx/2+.75*k,b:prof/2+.62*k};const pts=Array.from({length:TENUES.NX},(_,i)=>{const t=i/(TENUES.NX-1)*2-1,p=w(a(2.0*t,8.45-.30*t*t,-.42+.25*t*t)),n=.42*k;return[p[0]+back[0]*n+Y[0]*.10,p[1]+back[1]*n+.12*k,p[2]+back[2]*n+Y[2]*.10]});
   const i=F.inf,ep=F.EP(),jb=[];for(const[s,n]of[['L',0],['R',1]]){jb.push([w(i.hanche[s]),w(i.genou[s]),ep[n][0]*1.1+.45],[w(i.genou[s]),w(i.cheville[s]),ep[n+2][0]*1.0+.15])}const h0=w(i.bassin),qx=X.map(v=>v*.75*k),jp=1.78*k;for(const s of[1,-1])jb.push([h0.map((v,j)=>v+s*qx[j]+Y[j]*.6*k),h0.map((v,j)=>v+s*qx[j]*1.25-(j===1?2.9*k:0)),jp]);for(const s of[1,-1]){const o=tn3['ep'+s];if(!o)continue;const e=o.matrix.elements,q=Math.hypot(e[0],e[1],e[2]),c=w([e[12]-e[4]*.1,e[13]-e[5]*.1,e[14]-e[6]*.1]);jb.push([c,[c[0],c[1]-.2,c[2]],1.52*q])}capeT.pas(ds,pts,E,jb,back,k)}};
 F.range=()=>{F.porte('');trace?.vide()};
 // change l'allure ; ne recalcule le corps que s'il change
 F.allure=(l,doux)=>{const c=[l.sex,l.corps,l.face,l.sex?0:l.beard].join(),neuf=c!==cle,sx=l.sex!==st.sex;Object.assign(st,vers(l));if(neuf){cle=c;if(doux&&!sx&&!calm){F.look();F.goal();F.enCours=.4}else F.tout();F.mesureMain()}else F.look();return F};
 F.avance=ds=>{F.A.avance(ds);F.yaw+=(F.A.tour-(F.tour||0))*PI/180;F.tour=F.A.tour;F.mem.dt=ds;F.anime();F.etoffe(ds,vite&&ds<=.0101);F.accessoires(ds);F.suitTenue(ds);F.tenue(ds);F.tiens(ds)};
 return F};
// ---------- animaux : modèles et gestes dans betes3d.js, réglages dans animaux.js
let large=0; // le plus grand nombre d'animaux d'un côté : la caméra recule
// leur place derrière ou à côté du maître, selon leur nombre : [côté, recul]. Côté négatif : devant lui, vers le public qui regarde
const COIN={1:[[8,12.5]],2:[[8,11.5],[-9.5,12.5]],3:[[8,10.5],[12,17.5],[-9.5,12.5]],4:[[8,10],[13,16.5],[-8.5,9.5],[-12.5,15.5]],5:[[7.5,9.5],[13,14.5],[17,19.5],[-8.5,9.5],[-12.5,15.5]]};
class Bete{constructor(k,sens,monde,i=0,n=1,ech=1,j=0){this.k=k;this.P=ANIMAUX[k];this.ech=ech;this.i=i;this.an=BETES3D.cree(k,{robe:j});const L=this.al=this.an.al;this.root=new T.Group();this.root.scale.setScalar(ech);this.root.add(this.an.o);
  const o=new T.Mesh(new T.CircleGeometry(1,32),OMBRE);o.rotation.x=-PI/2;o.position.y=.03;o.scale.set(L.l*1.5,L.av*.92,1);this.root.add(o);this.o=o;this.sens=sens;this.cap=this.cap0=sens>0?0:PI;const[x,z]=COIN[n][i],g=k==='ours'||k==='lion'?1.5:0;this.base=[x+(x>0?g:-g*1.6),-sens*(z+(x>0?g:0))];
  this.root.position.set(this.base[0],0,-sens*(40+i*5));this.root.rotation.y=this.cap;this.mv=null;this.long=L.av*ech;this.haut=L.h*ech;monde.add(this.root)}
 // va en (x, z) en d secondes. h : hauteur du saut ; tourne : il se retourne vers là où il va
 va(x,z,d,{h=0,tourne=false}={}){const p=this.root.position,l=Math.hypot(x-p.x,z-p.z);this.mv?.r();return new Promise(r=>{this.mv={a:[p.x,p.z],b:[x,z],t:0,d:Math.max(.05,d),h,r,vit:l>2.5&&!h?1:0};if(tourne&&l>4)this.vers=Math.atan2(x-p.x,z-p.z)})}
 // vitesse de course en unités par seconde
 get allure(){return this.P.court*2.15}
 rentre(){if(this.mort)return Promise.resolve();const p=this.root.position,l=Math.hypot(this.base[0]-p.x,this.base[1]-p.z);if(l<.5)return Promise.resolve();return this.va(...this.base,Math.max(.3,l/this.allure+.1),{tourne:true})}
 teinte(c,k,d){this.an.teinte(c,k,d)}
 avance(ds){const m=this.mv,p=this.root.position;let v=0;if(m){m.t=Math.min(1,m.t+ds/m.d);const e=m.h?m.t:m.t*m.t*(3-2*m.t)*.45+m.t*.55;p.x=m.a[0]+(m.b[0]-m.a[0])*e;p.z=m.a[1]+(m.b[1]-m.a[1])*e;p.y=Math.sin(PI*m.t)*m.h;v=m.vit;if(m.t>=1){this.mv=null;p.y=0;m.r()}}
  this.an.vit=v;const but=m&&this.vers!==undefined&&v?this.vers:this.cap0;if(!m)this.vers=undefined;const e=((but-this.cap+PI)%(2*PI)+2*PI)%(2*PI)-PI;this.cap+=e*(1-Math.exp(-ds*16));this.root.rotation.y=this.cap;this.an.avance(ds);this.o.scale.x=this.al.l*(this.an.mort?2.2:1.5)}
 ote(){this.root.parent?.remove(this.root);this.an.jette()}}
// ---------- scènes
let ryT=null,R,cv,sSolo,mSolo,fSolo,camS,sTh,mTh,fTh,sDu,mDu,camD,F0,F1,bt=[],acts={},mode='solo',last=0,ry=.62,drag=null,moved=0,repos=0,ralenti=0,choc=0,ecT=9,sq=0,CZ=0,CD=0,tick_=[],passe=false,lent=0,nim=0,ec,pousse,poudre,monde;
const PLACE=14.5,cl01=x=>Math.max(0,Math.min(1,x)),pioche=l=>l[Math.random()*l.length|0],alea=(a,b)=>a+Math.random()*(b-a);
// ---------- sons (voir sons.js) : rien ne se joue quand le combat est passé
const cote=f=>Math.max(-.7,Math.min(.7,(f?.libre?f.root.position.x:f?.root?f.root.position.z:f||0)/26)),son=(q,...a)=>{if(!passe&&window.SON)try{SON[q](...a)}catch(e){console.warn(e)}},dernier=n=>n.split('.').pop();
// à chaque image : le souffle du coup part assez tôt pour finir sur le choc, les pas quand le pied se pose
const ouie=f=>{const A=f.A,c=CL[A.nom];if(f.sN!==A.nom||A.t<f.sT){f.sN=A.nom;f.sE=false}f.sT=A.t;if(!c?.impact||f.sE||A.nom==='jetteSable'||A.nom.endsWith('.sort')||!window.SON)return;const g=dernier(A.nom),v=(c.arme?A.rythme:1)*API.speed*(ralenti>0?.32:1);
 if((c.impact-A.t)/v<=SON.avance(SON.nomElan(f.arme,g))){f.sE=true;son('elan',f,g,cote(f))}};
// attendre, dans le temps du combat (suit la vitesse et le ralenti)
const quand=(f,max=6)=>new Promise(r=>{if(passe)return r();tick_.push({f,t:0,max,r})}),pause=s=>quand((ds,t)=>t>=s,s+1);
const OU={face:[0,.15,1.7],droite:[-1.2,.3,1.0],gauche:[1.2,.3,1.0],menton:[0,-.45,1.6]};
const vise=(f,z)=>{const k=f.S.k,i=f.inf,o=OU[z];return o?[i.tete[0]+o[0]*k,i.tete[1]+o[1]*k,i.tete[2]+o[2]*k]:[i.bassin[0],i.bassin[1]+2.6*k,i.bassin[2]+2*k]};
const eclat=(p,g)=>{AR?.clameur(.25+g*.35);ec.position.set(...p);ecT=0;ec.g=g};
const but=(d,n)=>d.k?[d.root.position.x,d.haut*.52,d.root.position.z+d.sens*d.long*.62]:CL[n].recu==='jambes'?d.pt([d.inf.bassin[0],5*d.S.k,d.inf.bassin[2]+1.6*d.S.k]):d.pt(vise(d,CL[n].arme?CL[n].recu:CL[Mouvements.RECU[n]].recu));
// distance qui manque pour toucher. Avec une arme, c'est sa pointe ou son tranchant qui doit arriver sur la cible.
const mesure=(a,d,n,cib)=>{const c=CL[n],k=a.S.k,pr=a.A.prevoir(a.S,n,c.impact),pied=!!c.membre,s=pied||n==='poing'||n==='saute'||n.endsWith('D')?'R':'L',arme=!!c.arme,sens=a.root.sens;let m,bras=0;
 if(arme){const i=fiche(a.arme),q=pr.arme;bras=c.talon?-(i.Lb||3)*.96:i.corde?i.L:c.pointe?(i.Lp||i.L)*.98:i.L*.84;m=q.P.map((v,j)=>v+q.d[j]*bras+(c.pointe||c.talon?0:q.k[j]*(i.cote||0)*.5))}
 else{m=(pied?pr.ball[s]:pr.poignet[s]).slice();const dir={poing:[0,0,1],directG:[0,0,1],saute:[0,0,1],crochetG:[-.85,0,.5],crochetD:[.85,0,.5],upperG:[0,1,0],upperD:[0,1,0],piedFace:[0,.1,.55],piedHaut:[.2,0,.5]}[n],b=pied?1:.95;if(dir)for(let i=0;i<3;i++)m[i]+=dir[i]*b*k}
 const vol=c.vol?c.vol[2]*(Mouvements.smooth(c.vol[0],c.vol[1],c.impact)):0,loc=[(cib[0]-a.root.position.x)*sens,cib[1],(cib[2]-a.root.position.z)*sens],dk=d.k?0:d.S.k,gros=(a.st.corps===5||d.st?.corps===5)?.8:0,mini=d.k?3*k+d.long*.95:5.15*(k+dk)+gros;
 if(c.lance)return{m,s,pied,loc,av:0,vol:0,arme,bras};
 const Lb=a.S.bras,dy=pied||arme?0:Math.min(.85,Math.abs(loc[1]-m[1])/Lb),av=Math.min((loc[2]-m[2]+(1-Math.sqrt(1-dy*dy))*Lb)/k-vol,(Math.abs(d.root.position.z-a.root.position.z)-mini)/k-vol);return{m,s,pied,loc,av,vol,arme,bras}};
const prepare=(a,d,n,v0,fixe)=>{const c=CL[n],k=a.S.k,cib=but(d,n),{m,s,pied,loc,av,vol,arme,bras}=mesure(a,d,n,cib),ry=arme?a.A.rythme:1,dz=fixe||Math.abs(av)<.5?0:av;if(dz)a.A.depl(dz,c.impact*.96/ry,v0);const e=[loc[0]-m[0],loc[1]-m[1],loc[2]-m[2]-(dz+vol)*k],lim=(v,q)=>Math.max(-q,Math.min(q,v));a.cib=cib;if(fixe)cib[2]=a.root.position.z+a.root.sens*m[2];
 if(arme){const L=Math.max(3,Math.abs(bras))*Math.sign(bras||1);a.A.vise=c.lance?null:[['ayR',lim(e[1]*.5/a.S.bras,.3)],['wy',lim(e[1]*.55/L,.5)],['wx',lim(e[0]*.7/L,.35)]]}else if(pied)a.A.vise=[['fxR',lim(e[0]/k,3)],['fyR',lim(e[1]/k,4.5)],['fzR',lim(e[2]/k,1.5)]];else{const B=a.S.bras,g=s==='R'?-1:1;a.A.vise=[['ax'+s,lim(e[0]/B*g,.85)],['ay'+s,lim(e[1]/B,.8)],['az'+s,lim(e[2]/B,.55)]]}return cib};
// une arme longue touche l'adversaire pendant sa charge : le coup part à temps pour que la pointe l'attende au passage
const devance=async({a,d,issue,crit,ko,reste,impact,bloc,chute})=>{const W=ARMES[a.arme],n=W?W.tenue+'.'+(W.avant?W.avant[1]:W.coups[0]):'poing',c=CL[n],ry=a.A.rythme=W?W.rythme||1:1,ti=c.impact/ry;
 await quand(()=>a.A.nom==='garde'&&d.A.nom==='garde'&&!d.A.bouge(),1.2);if(passe)return impact('');
 // s'il est déjà à portée, l'attaqué recule en armant son coup : on voit l'autre arriver
 const av=mesure(a,d,n,but(d,n)).av*a.S.k,recul=Math.max(0,Math.min(4.5,6.5-av)),need=Math.max(0,av)+(av<0?Math.max(0,av+recul):recul),V=CL.charge.vitesse*d.S.k,e=CL.charge.elan;let tr=0;while(tr<2&&V*(tr-(1-Math.exp(-e*tr))/e)<need)tr+=.01;
 const frappe=()=>{a.A.jouer(n);prepare(a,d,n,0,true);if(recul>.5){a.A.depl(-recul/a.S.k,ti*.85);a.cib[2]-=a.root.sens*recul}},court=()=>{d.A.court=true;d.A.jouer('charge')};let parti=0,lance=0,t=0;const t0=Math.max(0,ti-tr),t1=Math.max(0,tr-ti);
 await quand(ds=>{t+=ds;if(!parti&&t>=t0){parti=1;court()}if(!lance&&t>=t1){lance=1;frappe()}return lance&&a.A.t>=c.impact-.012},3);
 d.A.court=false;let mot='';if(passe)return impact('');
 if(issue==='rate'){const q=bloc?'parade':pioche(['esquiveG','esquiveD','esquiveBas']);mot=bloc?'Bloqué':'Esquive';d.A.jouer(q);d.A.depl(-.8,.3);if(bloc)son('pare',{a:a.arme,d:d.arme,bloc,pan:cote(d)});else son('joue','esquive',{pan:cote(d)})}
 impact(mot);if(passe)return;if(issue==='touche')son('choc',{a,d,arme:a.arme,geste:dernier(n),crit,ko,pan:cote(d)});
 if(issue==='touche'){eclat(but(d,n),d.S.k*(crit?1.45:1.1));choc=crit?.7:.45;ralenti=ko?.55:crit?.22:.1;window.APPLI?.vibre?.(ko?'ko':crit?'fort':'doux');if(ko){if(d.arme&&!chute)d.lacher([alea(-9,9),24,-d.root.sens*alea(6,16)],[alea(-6,6),4,alea(5,9)]);d.A.jouer(Mouvements.KO[n]);await pause(.9);return}d.A.jouer(Mouvements.RECU[n]);d.A.depl(-3.4,.42)}
 await quand(()=>a.A.nom==='garde'||(reste&&a.A.t>c.impact+.3),2.4);a.cib=null};
// geste d'arme au hasard, sans refaire le même deux fois de suite
const gesteArme=(a,veut)=>{const W=ARMES[a.arme],l=W.coups;let n=veut&&l.includes(veut)?veut:pioche(l.length>1?l.filter(x=>x!==a.dern):l);a.dern=n;return W.tenue+'.'+n};
const PROJ={shuriken:'shuriken',couteaux:'couteau',javelots:'javelot',hachettes:'hachette',fronde:'pierre',amphore:'amphore',filet:'filet'};
const chez=f=>-f.root.sens*PLACE*f.S.k,loin=f=>(f.root.position.z-chez(f))*f.root.sens/f.S.k,autre=a=>a===F0?F1:F0;
// un animal attaque : il court, bondit et mord ; l'ours se dresse et frappe de la patte. bond : le grand bond du lion
const morsure=async({a,d,issue,crit,ko,reste,impact,bloc,suit,bond,cote2=0})=>{const G=a.P.lourd?'patte':'mord',imp=BETES3D.IMPACT[G],rate=issue==='rate',port=(a.P.port-1.2)*a.ech+(d.k?d.long*.72:(d.S.k-1)*3.5+(d.st?.corps===5?.8:0));
 const vise=()=>[(d.k?d.root.position.x:0)+cote2,d.root.position.z-a.sens*port],elan=a.P.lourd?0:(bond?13:a.k==='serpent'?1.5:6)*a.ech;if(cote2)d.occupe=1;
 await quand(()=>!d.mv,.22);let[x,z]=vise();const p=a.root.position,l=Math.hypot(x-p.x,z-p.z);if(!suit)son('criBete',a.k,{pan:cote(a),vol:.85});
 if(l>elan+1.5){const f=(l-elan)/l;await a.va(p.x+(x-p.x)*f,p.z+(z-p.z)*f,Math.max(.18,(l-elan)/a.allure),{tourne:false})}if(passe)return impact('');
 a.an.joue(G);if(bond)a.teinte('#ffd257',.35,.5);const parti=G==='patte'?imp-.22:.08;await quand(()=>a.an.t>=parti||a.an.geste!==G,1);[x,z]=vise();a.va(x,z,imp-parti,{h:elan?bond?5:G==='mord'&&a.k!=='serpent'?1.6:0:0});
 if(rate){await quand(()=>a.an.t>=imp-.15||a.an.geste!==G,1);if(!passe){if(d.k)d.an.joue('esquive');else{d.A.jouer(bloc?'parade':pioche(['esquiveG','esquiveD','esquiveArr']));d.A.depl(bloc?-.6:-1.6,.3);if(!bloc)son('joue','esquive',{pan:cote(d)})}}}
 await quand(()=>a.an.t>=imp-.01||a.an.geste!==G,1);impact(rate?bloc?'Bloqué':'Esquive':'');if(passe)return;son('bete',{k:a.k,rate,bloc,crit,ko,d,pan:cote(d)});
 if(!rate){const g=(a.P.lourd?1.35:bond?1.3:.85)*(crit?1.3:1);eclat([cote2*.5,d.k?d.haut*.5:a.P.lourd?12:a.k==='serpent'?5:bond?11:7,d.root.position.z-a.sens*(d.k?d.long*.5:1.6)],g);choc=a.P.lourd?.75:bond?.6:crit?.5:.25;if(crit||a.P.lourd&&!ko)ralenti=.16;if(a.P.lourd)poudre([0,0,d.root.position.z],4,1.1);
  if(d.k){d.teinte('#ffffff',.5,.16);if(!ko)d.an.joue('touche');son('criBete',d.k,{pan:cote(d),vol:.6,retard:.12,vitesse:ko?.85:1.08});d.va(d.root.position.x,d.root.position.z-d.sens*(a.P.lourd?5:2),.22,{h:.5})}
  else if(ko){ralenti=.55;if(d.arme)d.lacher([alea(-9,9),24,-d.root.sens*alea(6,16)],[alea(-6,6),4,alea(5,9)]);d.A.jouer('koDos')}else{d.A.jouer(a.P.lourd?pioche(['toucheD','toucheG']):bond?'toucheFace':a.k==='ours'?'toucheFace':'toucheVentre');d.A.depl(a.P.lourd?-4.6:bond?-4.4:-1.5,a.P.lourd||bond?.46:.32)}}
 await pause(reste?.12:a.P.lourd?.36:.16);if(reste)return;a.rentre();if(d.k&&!ko)pause(.2).then(()=>!d.mort&&d.rentre());await pause(ko&&!d.k?.8:.1)};
const API=window.A3D={OPT,ok:false,speed:1,prep,manque:l=>manque(l).length,
 random(r=Math.random,sex){const q=k=>r()*OPT[k].length|0,l={v:3};for(const k in OPT)l[k]=q(k);const p=(k,c)=>{l[k]=r()<c?1+(r()*(OPT[k].length-1)|0):0};l.sex=sex??(r()<.45?1:0);p('scar',.4);p('war',.35);p('freck',.25);l.model=[0,0,2,3,5][r()*5|0];if(r()<.7)l.hc=r()*6|0;if(l.sex){l.beard=0;l.hair=2+(r()*20|0)}else l.lips=0;return l},
 async mount(el,m,g){mode=m;if(!API.ok)return;if(mDu)mDu.visible=m!=='raid';API.raid?.montre(m==='raid');el.append(cv);if(m==='arme'){montre(g);cv.style.opacity=1}if(m==='bete'){cv.style.opacity=0;await BETES3D.charge([g]).catch(()=>{});if(mode!=='bete'||!BETES3D.pret(g))return;montreBete(g);cv.style.opacity=1}if(m==='solo'&&g){const j=API.jeton=(API.jeton||0)+1;await prep(g.look).catch(()=>{});if(j!==API.jeton||mode!=='solo')return;fSolo.equipe(g.sk).allure(g.look,true).orne(g.cos).porte('');{const n=fSolo.base=g.pose==='Repos'?'repos':'garde';if(/^(garde|repos)$/.test(fSolo.A.nom)&&fSolo.A.nom!==n)fSolo.A.jouer(n)}cv.style.opacity=1}},
 // ---------- combat
 async begin(A,B){passe=false;tick_=[];balaye();for(const b of bt)b.ote();bt=[];acts={};const MT=[REGLES.troupe(A),REGLES.troupe(B)];await Promise.all([prep(A.look),prep(B.look),BETES3D.charge(MT.flat().map(m=>m.k))]).catch(()=>{});
  for(const[f,g,s]of[[F0,A,1],[F1,B,-1]]){f.equipe(g.sk).allure(g.look).orne(g.cos).porte('');f.fiole('');f.root.sens=s;f.yaw=0;f.tour=0;f.dern='';f.mort=false;f.A.z=0;f.A.dec=s>0?0:2.3;f.A.file=[];f.A.vise=null;f.z0=-s*38;f.x0=0;f.A.court=true;f.A.jouer('charge',true);f.A.vitesse=50;f.anime()}
  acts={m0:F0,m1:F1};MT.forEach((l,i)=>l.forEach((q,j)=>{if(BETES3D.pret(q.k))bt.push(acts['p'+i+j]=new Bete(q.k,i?-1:1,mDu,j,l.length,q.ech,q.j))}));for(const b of bt)b.an.finesse(bt.length>1||!FIN||b.k==='chien'||b.k==='lion'?2:1);large=Math.max(...MT.map(l=>l.length+(l.length>1&&l.some(q=>q.k==='ours'||q.k==='lion')?1.5:0)));ralenti=0;choc=0;ecT=9;CZ=0;CD=0;cv.style.opacity=1},
 async entree(){bt.forEach((b,i)=>{b.va(...b.base,.95+.12*b.i);if(i%2===0||i<2)pause(.5+i*.2).then(()=>b.k!=='lion'&&son('criBete',b.k,{pan:cote(b),vol:.6}))});await Promise.all([F0,F1].map(async f=>{await quand(()=>Math.abs(f.root.position.z)<PLACE*f.S.k+7,2.5);if(passe)return;f.A.court=false;f.A.jouer('garde');f.A.depl((Math.abs(f.root.position.z)-PLACE*f.S.k)/f.S.k,.5,f.A.vitesse)}));await pause(.75)},
 // un coup : u frappe v. issue : touche, rate. reste : il enchaînera sans reculer
 async coup({u,v,issue,crit,ko,reste,impact,geste,jette,suit,contre,avant,bloc,chute,bond,cote2=0}){const a=acts[u],d=acts[v];if(!a||!d||passe)return impact('');
  if(avant&&!d.k&&!a.k)return devance({a,d,issue,crit,ko,reste,impact,bloc,chute});
  if(d.k&&!d.mort&&!d.mv&&Math.abs(d.root.position.x)>1)d.va(0,-d.sens*(PLACE-7.5),.34);
  if(a.k)return morsure({a,d,issue,crit,ko,reste,impact,bloc,suit,bond,cote2});
  const arme=a.arme,n=arme&&jette?ARMES[arme].tenue+'.jette':arme?gesteArme(a,geste):d.k?pioche(['piedFace','poing']):pioche([...Mouvements.COUPS,...Mouvements.COUPS,...Mouvements.PIEDS,'saute']),c=CL[n],ry=arme?(a.A.rythme=(ARMES[arme].rythme||1)*(suit?1.15:1)):1;let v0=0;
  if(a.A.nom!=='garde')await quand(()=>a.A.nom==='garde'||(contre&&a.A.t>.36)||(c.impact&&CL[a.A.nom].impact&&a.A.t>CL[a.A.nom].impact+(suit?.17:arme?.34:.2)),2);
  if(mesure(a,d,n,but(d,n)).av>6){a.A.court=true;a.A.jouer('charge');await quand(()=>mesure(a,d,n,but(d,n)).av<=Math.max(1.5,a.A.vitesse*c.impact/ry*.96*.55),2.5);a.A.court=false;v0=a.A.vitesse}
  if(passe)return impact('');a.A.jouer(n,false,[],!v0);prepare(a,d,n,v0);let mot='';
  const defend=()=>{if(bloc){mot='Bloqué';d.A.jouer('parade');return}const l=Mouvements.DEFENSE[n],e=(d.arme&&!c.lance)||(!arme&&Math.random()<.6)?l:l.filter(x=>x!=='parade'),q=pioche(e.length?e:l);mot=q==='parade'?'Paré':'Esquive';if(q==='parade'&&d.arme){const t=Gestes.TEN[ARMES[d.arme].tenue];d.A.jouer(t.id+'.parade'+(t.parades.length*Math.random()|0))}else d.A.jouer(q);if(q!=='parade')son('joue','esquive',{pan:cote(d)})};
  // arme de lancer : l'objet vole jusqu'à la cible
  if(jette&&arme){await quand(()=>a.A.t>=c.impact,1.8);if(passe){a.porte('');return impact('')}
   const q=a.inf.arme,mi=Math.min(5,fiche(arme).L*.42),p=a.pt([0,1,2].map(i=>q.P[i]+q.d[i]*mi)),g=but(d,n),rate=issue==='rate',vol=Math.abs(g[2]-p[2])/(ARMES[arme].s>=1.4?56:72);if(rate){g[0]+=(Math.random()<.5?-1:1)*3;g[1]+=.6}
   const l=lancerArme(arme,p,g,{rate,M:a.Mw&&a.Mw.clone()});a.porte('');son('joue','tournoie',{pan:cote(a)});if(rate&&!d.k){await quand((ds,t)=>t>vol-.24,1);if(!passe)defend()}await Promise.race([l,quand(()=>false,1.5)])}
  else if(c.lance){const k=PROJ[a.arme],p0=()=>{const q=a.inf.arme;return a.pt([0,1,2].map(i=>q.P[i]+q.d[i]*(k==='pierre'?4:k==='amphore'||k==='filet'?2:.8)))},vol=(Math.abs(but(d,n)[2]-a.root.position.z)-({javelot:14,amphore:7}[k]||6))/VIT[k];let esq=issue!=='rate'||!!d.k;const t0=c.impact-Math.max(0,.20-vol)*ry;
   if(!esq&&vol<.20){await quand(()=>a.A.t>t0,1.5);if(!passe){defend();esq=true}}
   await quand(()=>a.A.t>=c.impact,1.6);if(passe)return impact('');son('joue',a.arme==='hachettes'||a.arme==='fronde'?'tournoie':'jet',{pan:cote(a)});const nb=c.nb||1,l=[];for(let i=0;i<nb;i++){const p=p0(),g=but(d,n);if(nb>1)g[1]+=[.9,-1.6,-3.6][i];g[2]-=a.root.sens*({javelot:10.4,couteau:2.4,hachette:2,amphore:2}[k]||0);if(issue==='rate'){g[0]+=(Math.random()<.5?-1:1)*2.6;g[1]+=.6}l.push(lancer(k,p,g,{retard:i*.075,rate:issue==='rate',rebond:k!=='filet'&&k!=='javelot',cible:k==='filet'?()=>d.k?but(d,n):d.pt([d.inf.tete[0],d.inf.tete[1]+.6,d.inf.tete[2]]):null}))}
   if(!esq){await quand((ds,t)=>t>vol-.12,1);if(!passe)defend()}
   await Promise.race([l[0],quand(()=>false,1.5)]);if(k==='amphore')choc=Math.max(choc,.3)}
  else{if(issue==='rate'){await quand(()=>a.A.t>c.impact-.19*ry,1.8);if(!passe){if(d.k)d.an.joue('esquive');else defend()}}
   await quand(()=>a.A.t>=c.impact-.012,1.8)}
  impact(mot);if(passe)return;const p=but(d,n);
  if(issue==='touche'){son('choc',{a,d,arme:arme,geste:dernier(n),crit,ko,jette,pan:cote(d)});if(d.k)son('criBete',d.k,{pan:cote(d),vol:.7,retard:.1,vitesse:ko?.85:1.08})}else if(mot==='Paré'||mot==='Bloqué')son('pare',{a:arme,d:d.arme,bloc:mot==='Bloqué',gros:c.gros,pan:cote(d)});else if(arme==='fouet')son('joue','fouet',{pan:cote(d),vol:.7});
  if(issue==='touche'){eclat(p,(d.k?.8:d.S.k)*(crit?1.45:c.lance?.8:1));choc=crit?.7:c.gros?.5:jette?.42:c.lance?.18:arme?.38:.3;if(crit)ralenti=.22;if(c.gros&&/marteau|enclume|massue|boulet/.test(arme))poudre([p[0],0,p[2]],4,1.2);
   if(d.k){d.teinte('#ffffff',.5,.16);if(!ko)d.an.joue('touche');d.va(d.root.position.x,d.root.position.z-d.sens*(c.gros||crit?4:2.4),.25,{h:.6})}else{const gros=c.membre||n==='saute'||c.gros,r=Mouvements.RECU[n];if(ko){ralenti=.55;if(d.arme&&!chute)d.lacher([alea(-9,9),24,-d.root.sens*alea(6,16)],[alea(-6,6),4,alea(5,9)]);d.A.jouer(Mouvements.KO[n])}else{d.A.jouer(r);d.A.depl(gros?-4.2:reste?-.9:jette?-3:c.lance?-1.3:-2.6,gros?.46:.34)}}}
  else if(mot==='Paré'||mot==='Bloqué'){eclat(d.pt([0,d.inf.tete[1]-(arme?1.5:0),d.inf.tete[2]+2.6*d.S.k]),d.S.k*(arme?.75:.6));choc=c.gros?.3:.16;d.A.depl(c.gros?-2:-.9,.28)}else if(d.k&&d.an.geste!=='esquive')d.an.joue('esquive');
  if(ko&&!d.k){await pause(.9);return}
  await quand(()=>a.A.nom==='garde'||(reste&&a.A.t>c.impact+(arme?.17:.3)),2.4);a.cib=null;if(d.k&&!ko&&!reste)d.rentre()},
 // deux hyènes : celle qu'on attaque a une compagne, qui se jette sur l'attaquant avant qu'il n'arrive
 async defend(u,v,p){const a=acts[u],d=acts[v],q=acts[p];if(!a||!d||!q||passe)return;q.va(0,-q.sens*(PLACE-7.5),.3);const B=()=>Math.abs(d.root.position.z-q.root.position.z);son('criBete',a.k,{pan:cote(a)});
  if(d.k){const z=d.root.position.z+(q.root.position.z-d.root.position.z)*.45;await d.va(0,z,.32)}else{await quand(()=>d.A.nom==='garde',1);if(passe)return;d.A.court=true;d.A.jouer('charge');await quand(()=>B()<q.long+9*d.S.k,.42);d.A.court=false;if(!passe)d.A.jouer('garde')}pause(.5).then(()=>!q.mort&&q.rentre())},
 // le lion rugit : les adversaires reculent d'un pas
 async rugit(u,l){const a=acts[u];if(!a?.an||passe)return;a.an.joue('rugit');await quand(()=>a.an.t>.22,1);if(passe)return;son('joue','rugit',{pan:cote(a)});AR?.clameur(1);const f=quand((ds,t)=>{choc=Math.max(choc,.35);return t>.75},1);await pause(.25);for(const v of l){const d=acts[v];if(!d||passe)continue;if(d.k){d.an.joue('touche');d.va(d.root.position.x,d.root.position.z-d.sens*2,.3)}else{d.A.jouer('toucheFace');d.A.depl(-2,.4)}}await f;await pause(.3);for(const v of l)acts[v]?.k&&acts[v].rentre()},
 // chacun reprend sa place
 async retour(){await Promise.all([F0,F1].map(async f=>{if(f.mort)return;await quand(()=>f.A.nom==='garde'||f.A.nom==='agenou',1.6);if(passe)return;const e=loin(f);if(e>5){f.A.elan=Math.min(17,e);f.A.jouer('bond');await quand(()=>f.A.nom!=='bond',1.4)}else if(Math.abs(e)>1){f.A.depl(-e,Math.max(.34,Math.min(.9,Math.abs(e)*.12)));await quand(()=>!f.A.bouge(),1)}}))},
 arme(u,k){acts[u]?.porte?.(k)},
 // sort une arme de l'armurerie ; celle qu'il tenait est jetée dans le sable
 async sortir(u,k){const a=acts[u];if(!a?.A)return;if(passe){a.porte(k);return}const t=Gestes.TEN[ARMES[k].tenue],jette=!!a.arme;if(jette){a.lacher([alea(10,18)*(a===F0?1:-1),20,-a.root.sens*alea(6,12)],[3,6,8]);await pause(.18)}a.A.jouer(t.id+'.sort');await quand(()=>a.A.t>.12,1);son('sort',k,cote(a));await quand(()=>a.A.t>.20,1);a.porte(k);if(passe)return;await quand(()=>a.A.nom==='garde',1.4)},
 // l'arme lui échappe (désarmé)
 perd(u){const a=acts[u];if(!a?.lacher)return;if(passe)a.porte('');else a.lacher([alea(8,16)*(Math.random()<.5?1:-1),30,-a.root.sens*alea(4,14)],[alea(-8,8),5,12])},
 async geste(u,n,s){const a=acts[u];if(passe||!a?.A)return;a.A.jouer(n);await pause(s);if(!passe)a.A.jouer('garde')},
 // ---------- mise en scène des capacités
 halo(u,col){const a=acts[u];if(!passe&&a?.halo)a.halo(col)},
 teinte(u,col,k=.4,d=.8){const a=acts[u];if(!passe&&a?.teinte){a.teinte(col,k,d)}},
 etoiles(u,v){acts[u]?.etoiles?.(v&&!passe)},
 // des bulles ou de la poussière de couleur autour de lui
 nuage(u,col,n=5,f=1){const a=acts[u];if(passe||!a)return;const p=a.k?[a.root.position.x,a.haut*.45,a.root.position.z]:a.pt([a.inf.bassin[0],a.inf.bassin[1]+2,a.inf.bassin[2]+1.4]);for(let i=0;i<n;i++)poudre([p[0]+alea(-1.6,1.6),0,p[2]+alea(-1.6,1.6)],1,f*.7,{col,y:p[1]+alea(-2.5,2.5),v:[alea(-1.5,1.5),alea(2,6),alea(-1.5,1.5)]})},
 async boire(u,k){const a=acts[u];if(passe||!a?.A)return;a.A.jouer('boire');a.fiole(k);son('joue','boit',{pan:cote(a),retard:.25});await quand(()=>a.A.nom!=='boire'||a.A.t>1.22,1.8);a.fiole('');await quand(()=>a.A.nom==='garde',.6)},
 async sable(u,v){const a=acts[u],d=acts[v];if(passe||!a?.A||!d?.A)return;a.A.jouer('jetteSable');const t=CL.jetteSable.impact;await quand(()=>a.A.t>=t-.1,1);son('joue','jet_sable',{pan:cote(a)});await quand(()=>a.A.t>=t,1);if(passe)return;const h=a.inf.poignet.L,p=a.pt(h),g=d.pt([d.inf.tete[0],d.inf.tete[1],d.inf.tete[2]+1]);for(let i=0;i<9;i++)poudre(p,1,.75,{col:'#f0cf8c',y:p[1],v:[(g[0]-p[0])*2.2+alea(-3,3),(g[1]-p[1])*2.2+alea(-2,4),(g[2]-p[2])*alea(1.7,2.5)]});await pause(.38);if(passe)return;d.A.jouer('toucheFace');for(let i=0;i<4;i++)poudre(g,1,.8,{col:'#f0cf8c',y:g[1],v:[alea(-4,4),alea(0,4),alea(-3,3)]});await pause(.5)},
 async filet(u,v,ok){const a=acts[u],d=acts[v];if(passe||!a?.A||!d)return;a.A.jouer('jetteSable');await quand(()=>a.A.t>=CL.jetteSable.impact,1);if(passe)return;son('joue','jet',{pan:cote(a)});const p=a.pt(a.inf.poignet.L),g=but(d,'poing');if(!ok){g[0]+=3;g[1]+=1}const l=lancer('filet',p,g,{rate:!ok,tient:2.4,gros:1.35,cible:()=>d.pt([d.inf.tete[0],d.inf.tete[1]+.6,d.inf.tete[2]])});if(!ok){await pause(.3);if(!passe)d.A.jouer('esquiveBas')}await Promise.race([l,quand(()=>false,1.4)]);if(ok&&!passe){son('joue','filet',{pan:cote(d)});d.A.jouer('toucheVentre');choc=.2}await pause(ok?.35:.5)},
 // la foule lance une amphore depuis les gradins
 async foule(v,impact,ko,chute){const d=acts[v];if(passe||!d?.A)return impact();const g=but(d,'poing'),l=lancer('amphore',[g[0]-30,30,g[2]-d.root.sens*-16],g,{arc:3});await Promise.race([l,quand(()=>false,1.6)]);impact();if(passe)return;son('choc',{a:null,d,arme:'amphore',geste:'jete',crit:false,ko,pan:cote(d)});choc=.4;eclat(g,1);if(ko){if(d.arme&&!chute)d.lacher();d.A.jouer('koDos');await pause(.9)}else{d.A.jouer('toucheFace');d.A.depl(-1,.3);await quand(()=>d.A.nom==='garde',1);if(!passe)d.A.depl(-loin(d),.3)}},
 // le miraculé se relève
 async releve(u){const a=acts[u];if(passe||!a?.A)return;if(!a.A.nom.startsWith('ko')){a.A.jouer('koDos')}await pause(1);if(passe)return;son('joue','miracle');a.halo('#ffd257');a.teinte('#ffe08a',.45,2.4);a.A.jouer(a.A.nom==='koVentre'?'releveVentre':'releveDos');await quand(()=>a.A.nom==='garde',3.2)},
 perdBouclier(u){acts[u]?.perdBouclier?.()},
 // il arrache l'arme de l'autre
 async vole(u,v,k){const a=acts[u],d=acts[v];if(!a||!d)return;d.porte?.('');a.porte?.(k);if(!passe){son('joue','chipe',{pan:cote(a)});a.halo('#ffd257');await pause(.3)}},
 // change d'arène : identifiant et numéro d'ambiance (voir ARENES.liste)
 arene(id,ton=0){API.choix=[id,ton];if(!R||(AR&&AR.id===id&&AR.indice===ton))return;AR?.jette();AR=ARENES.cree(id,ton);sDu.add(AR.g);OMBRE.color.set(AR.ton.ombre).multiplyScalar(.45);POUDRE=AR.ton.poudre},
 arenePrete:()=>AR?AR.pret:Promise.resolve(),
 // la foule réagit, de 0 à 1
 clameur(k){AR?.clameur(k)},
 // « duel » : au bord du sable ; « tour » : vue d'en haut, à faire tourner du doigt
 vue(v){vue=v;cv.style.cursor=v==='tour'?'grab':'default'},
 tourne(v){ryT=v},
 pause,passer(){passe=true;window.SON?.coupe(x=>/bruit|voix|magie/.test(x.c));for(const t of tick_)t.r();tick_=[]},
 tombe(u){const a=acts[u];if(!a)return;if(a.k&&!a.mort){a.an.joue('mort');a.mort=true;if(passe)a.an.t=9;a.mv?.r();a.mv=null;if(passe)a.root.position.set(8,0,a.root.position.z);else a.va(a.base[0]<0?-8:8,a.root.position.z-a.sens*3,.55,{h:.01});son('criBete',a.k,{pan:cote(a),vitesse:.8})}a.mort=true;if(a.arme)a.lacher?.();if(a.A&&!a.A.nom.startsWith('ko')){a.A.court=false;a.A.jouer('koDos',true)}},
 fin(g){AR?.clameur(1.3);const w=acts[g],l=acts[g==='m0'?'m1':'m0'];if(!w)return;for(const f of[F0,F1]){f.A.court=false;f.A.file=[];f.etoiles(false);f.fiole('')}if(passe){balaye();for(const f of[F0,F1]){f.A.z=0;f.z0=chez(f)*(f===l?.6:1)}l.A.jouer('koDos',true);l.A.avance(2.4);w.A.jouer('garde',true)}l.mort=true;passe=false;tick_=[];const y=w===F0?-1:1;for(const b of bt)if(!b.mort){b.rentre();if(b.sens===w.root.sens)pause(.7+b.i*.3).then(()=>{if(b.mort)return;b.an.joue('rugit');son('joue',b.k==='lion'?'rugit':b.k==='loup'?'hurle':b.k,{pan:cote(b),vol:.8})})}quand((ds,t)=>{w.yaw=y*1.0*Mouvements.smooth(0,1,t);return t>=1},2);w.A.jouer(w.arme?'victoire':pioche(['victoire','biceps']))},
 at(u){const a=acts[u];if(!a)return[50,30];const v=a.k?new T.Vector3(a.root.position.x,a.haut+1,a.root.position.z):new T.Vector3(...a.pt([0,a.inf.tete[1]+3.2,a.inf.tete[2]]));v.applyMatrix4(mDu.matrixWorld).project(camD);return[(v.x+1)*50,(1-v.y)*50]},
 thumb(l,k='full',cos,sk){const f=fTh;f.equipe(sk).allure(l).orne(cos).porte('');f.A.jouer('garde',true);f.A.t=.1;f.avance(.01);const c=new T.PerspectiveCamera(22,.8,1,300),h=f.S.k;mTh.rotation.y=k==='dos'?3.62:.62;const t=new T.Vector3(0,10.35,.3).applyMatrix4(f.tete()).applyAxisAngle(new T.Vector3(0,1,0),.62);if(k==='bust'){c.position.set(t.x,t.y-.4,t.z+20);c.lookAt(t.x,t.y-1.2,t.z)}else{c.position.set(.3,10.6*h,68*Math.max(1,h));c.lookAt(.3,10.3*h,0)}f.cheveux(0);mTh.updateMatrixWorld(true);return k==='bust'?photo(sTh,mTh,c,V0.set(t.x,t.y-1.5,t.z),6.5*h):photo(sTh,mTh,c,V0.set(0,9.5*h,0),15*h)},
 etat:()=>({mode,passe,n:tick_.length,a:F0&&[F0.A.nom,F1.A.nom,F0.root.position.z,F1.root.position.z]})};
// ---------- une arme seule : grande vue qui tourne, et vignettes du mur
let sAr,mAr,rA=0,cad=[0,0,10],sVi,mVi;
// ce que la corde ou la chaîne donne, accrochée au mur
const drape=(k,g)=>{const c=fiche(k).corde;if(!c)return;const p=[],b=c.base;if(c.masse){const s=c.masse==='boulet'?1:.7,h=c.l*.42;for(let i=0;i<=14;i++){const t=i/14;p.push([b[0]+Math.sin(t*PI*.5)*2.6*s,b[1]+Math.sin(t*PI)*1.5*s-t*t*h*1.35,0])}}else for(let i=0;i<=70;i++){const t=i/70,a=t*PI*2*4.2;p.push([Math.sin(a)*(2.6-.25*t)+(.4*t),b[1]+2.6-Math.cos(a)*(2.7-.3*t)-.05,(t-.5)*1.0])}
 const q=new Corde({...c,n:p.length-1},g);q.p.forEach((v,i)=>v.set(...p[i]));q.neuf=false;q.dessine()};
const seule=(k,g,incl)=>{g.clear();const o=new T.Group();o.add(maille(ARMES3D.arme(k).g));drape(k,o);g.add(o);o.rotation.z=incl;const bx=new T.Box3(),v=new T.Vector3;o.updateMatrixWorld(true);o.traverse(m=>{const P=m.geometry?.attributes.position;if(P)for(let i=0;i<P.count;i+=2)bx.expandByPoint(v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld))});const c=bx.getCenter(new T.Vector3),s=bx.getSize(new T.Vector3);o.position.sub(c);return s};
const montre=k=>{mAr.rotation.set(0,0,0);mAr.updateMatrixWorld(true);cad=seule(k,mAr,-.62).toArray();rA=.5};
// un animal seul : grande vue qui tourne, et vignettes
let bV=null;const montreBete=k=>{bV?.jette();bV=BETES3D.cree(k);const L=bV.al;mAr.clear();const g=new T.Group(),s=22/Math.max(L.h*1.2,L.av*2.15);bV.o.position.y=-L.h*.5;bV.o.position.z=-bV.mi;g.scale.setScalar(s);g.add(bV.o);const o=new T.Mesh(new T.CircleGeometry(1,32),OMBRE);o.rotation.x=-PI/2;o.position.y=-L.h*.5+.03;o.scale.set(L.l*1.5,L.av*.92,1);g.add(o);mAr.add(g);cad=[20,20,20];rA=1.0};
API.gesteBete=n=>{if(!bV)return;if(n==='court'){bV.vit=bV.vit?0:1;return}bV.vit=0;bV.joue(n)};
API.vignBete=(k,w=240,h=240,cap=.85,robe=0)=>{const a=BETES3D.cree(k,{leger:0,robe}),L=a.al;a.vie=1;a.avance(0);mVi.clear();mVi.rotation.y=cap;const g=new T.Group();g.add(a.o);a.o.position.y=-L.h*.48;a.o.position.z=-a.mi;mVi.add(g);const c=new T.PerspectiveCamera(16,w/h,1,600),d=Math.max(L.h*1.02,L.av*1.62)/2/Math.tan(8*PI/180)+3;c.position.set(0,d*.14,d);c.lookAt(0,0,0);TV.set(w,h);RES.value.set(w,h);mVi.updateMatrixWorld(true);const u=photo(sVi,mVi,c,V0.set(0,0,0),Math.max(L.h,L.av*2)*.62+1);TV.set(288,360);mVi.clear();a.jette();return u};
API.vignette=(k,w=220,h=260,incl=-.5)=>{mVi.rotation.y=0;mVi.updateMatrixWorld(true);const s=seule(k,mVi,incl);mVi.rotation.y=.42;const c=new T.PerspectiveCamera(16,w/h,1,600),tg=Math.tan(8*PI/180),d=Math.max(s.y/2/tg,s.x/2/(tg*w/h))*1.12+2;c.position.set(0,0,d);TV.set(w,h);RES.value.set(w,h);mVi.updateMatrixWorld(true);const u=photo(sVi,mVi,c,V0.set(0,0,0),Math.max(s.x,s.y)*.62+1);TV.set(288,360);return u};
// ---------- vignettes des tenues : un mannequin ne porte que cette pièce, cadrée de près
const CADRE={tete:[9.9,6.0,.55],epaules:[7.6,7.4,.6],torse:[5.9,7.6,.35],dos:[1.0,17.5,2.72],bras:[3.4,8.6,.75],bas:[.9,8.6,.4],jambes:[-4.6,9.4,.55]};
API.vignTenue=(id,sexe=0,w=200,h=200)=>{const f=fTh,i=TENUES.items[id],[y,H,ro]=CADRE[i.slot],nu={...Object.fromEntries(Object.keys(OPT).map(k=>[k,0])),corps:3,skin:2,sex:sexe,hair:0,top:2,topc:0,cloth:0};f.equipe().allure({...nu,t:{[i.slot]:id}}).orne(null).porte('');f.A.jouer('repos',true);f.A.t=.1;f.avance(.01);const k=f.S.k,c=new T.PerspectiveCamera(22,w/h,1,400);mTh.rotation.y=i.slot==='dos'&&typeof i.m==='string'?(i.m==='queue'?1.9:2.6):ro;let Y=(y+8.2)*k,X=0,D=H;if(i.slot==='bras')X=-.6;if(id==='lune_tete'||id==='mythe'){D=7.4;Y+=1}if(i.slot==='tete'&&i.cache){D=7.8;Y+=.7}if(i.m==='queue'){D=15.5;Y+=5}else if(i.m==='tortue'){D=10;Y+=4}
 c.position.set(X,Y,D*k/2/Math.tan(11*PI/180));c.lookAt(X,Y,0);TV.set(w,h);RES.value.set(w,h);f.cheveux(0);mTh.updateMatrixWorld(true);const u=photo(sTh,mTh,c,V0.set(X,Y,0),D*k*.75+2);TV.set(288,360);return u};
// ---------- terrain d'essai : le partenaire encaisse, sans perdre de vie
API.essai=async(k,A,B,k2)=>{await API.begin(A,B);await API.entree();await API.sortir('m0',k);if(k2)await API.sortir('m1',k2)};
// planche de contrôle : un geste, image par image
API.planche=async(k,n,ts,yaw=1.1,w=200,h=230,z=34,look)=>{const f=fTh;if(look)await prep(look);f.allure(look||{...API.random(()=>.3,0),corps:2,hair:0,beard:0}).porte(k);f.A.jouer('garde',true);f.avance(.3);f.A.jouer(n,true);f.A.t=0;TV.set(w,h);RES.value.set(w,h);const c=new T.PerspectiveCamera(22,w/h,1,400),o=[],e=[];c.position.set(0,12,z/2/Math.tan(11*PI/180));c.lookAt(0,12,0);mTh.rotation.y=yaw;let t=0;f.A.z=0;for(const x of ts){while(t<x-1e-6){const d=Math.min(1/60,x-t);f.avance(d);t+=d;e.push(f.inf.ecart||0)}f.place?.();mTh.updateMatrixWorld(true);f.cheveux(0);o.push(photo(sTh,mTh,c,V0.set(0,9.5,f.A.z||0),16))}TV.set(288,360);return{o,e:Math.max(...e,0)}};
API.tourner=face=>{ryT=null;ry=face||Math.cos(ry)<=0?.62:3.5};
API.acts=()=>acts;
// accès pour raid3d.js
API.interne={T,CL,nouveau,maille,glsl:LUMIERE.LUM,OMBRE,OPT,HAIR,BEARD,armeM,AMB,RES,INKW,prep,ouie,calm,lancerSon:son,cote,fiche,
 get R(){return R},get scene(){return sDu},get duel(){return mDu},get AR(){return AR},get poudre(){return POUDRE},cv:()=>cv,chute:ds=>chute(ds),balaye:()=>{passe=false;balaye()},
 leger:async()=>{LEGER||=await json('leger.json');await prep({sex:1,hair:0,beard:0})},cap:k=>mode===k};API.ote=u=>acts[u]?.porte('');
// un combat : ombres des combattants, arène floue au loin, puis le sable et les combattants nets. foc : distance de la mise au point ; k : force du flou
const scene3=API.interne.scene3=(sc,mo,cam,c,rad,foc,k)=>{LM.ombres(R,sc,[mo],c,rad,.05);cam.updateMatrixWorld();AR.foyer(foc,k);LM.fond(R,()=>{AR.passe('fond');mo.visible=false;R.render(sc,cam);mo.visible=true},k);AR.passe('net');const fl=sc.children.filter(o=>o.userData.flou&&o.visible);for(const o of fl)o.visible=false;R.autoClear=false;R.render(sc,cam);R.autoClear=true;for(const o of fl)o.visible=true;AR.passe('tout')};
// vignettes : même lumière que la loge
// dessinées dans la même carte graphique que le reste, pour ne pas garder deux fois les textures en mémoire
const TV=new T.Vector2(288,360),rtV={};
const photo=(sc,mo,cam,c,rad)=>{const w=Math.round(TV.x*1.5),h=Math.round(TV.y*1.5),k=w+'x'+h,rt=rtV[k]||=(()=>{const q=Object.keys(rtV);if(q.length>3){rtV[q[0]].dispose();delete rtV[q[0]]}const x=new T.WebGLMultisampleRenderTarget(w,h,{format:T.RGBAFormat});x.samples=4;return x})();LM.regle(null);LM.ombres(R,sc,[mo],c,rad);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);const b=new Uint8Array(w*h*4);R.readRenderTargetPixels(rt,0,0,w,h,b);R.setRenderTarget(null);const cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;const x=cv2.getContext('2d'),I=x.createImageData(w,h),D=I.data;for(let y=0;y<h;y++){let s=(h-1-y)*w*4,d=y*w*4;for(let i=0;i<w;i++,s+=4,d+=4){const a=b[s+3];if(!a)continue;const u=255/a;D[d]=b[s]*u;D[d+1]=b[s+1]*u;D[d+2]=b[s+2]*u;D[d+3]=a}}x.putImageData(I,0,0);return cv2.toDataURL('image/webp',.9)};
const poses=['biceps','victoire','poing','upperD','piedHaut','saut'];
// finesse de l'image : celle de l'écran, revue à la baisse si le téléphone ne suit pas (moins de 25 images par seconde)
const haut_=()=>Math.min(devicePixelRatio||1,fluide?1.5:3),bas_=()=>fluide?1:1.25;let fin_=haut_();
API.image=()=>fluide?'fluide':'beau';API.lente=()=>lente;
API.regleImage=k=>{fluide=k==='fluide';try{localStorage.sableEtGnonsImage=fluide?'fluide':'beau'}catch{}fin_=haut_();FIN=!fluide;lent=nim=0;lente=false;LM.finesse(fluide?1024:2048);for(const o of GEO.values())o.finesse(FIN);for(const f of[fSolo,fTh,F0,F1])f?.barbeFine?.(FIN);for(const b of bt)b.an.finesse(bt.length>1||!FIN?2:1)};
const frame=t=>{requestAnimationFrame(frame);TENUES.TEMPS.value=t/1000%1000;const brut=t-last,dt=Math.min(.05,brut/1000||0);last=t;if(document.hidden)return;API.tick?.();if(!cv.isConnected)return;
 {const q=Math.min(fin_,mode==='solo'?3:2.5);if(Math.abs(q-R.getPixelRatio())>.01){R.setPixelRatio(q);cv.width=0}}
 if(brut<200){lent+=brut;if(++nim>=50){const p=R.getPixelRatio();if(lent/nim>40){if(p>bas_()+.01){fin_=Math.max(bas_(),p-.35);lente=!fluide}else if(FIN){FIN=false;for(const o of GEO.values())o.finesse(false);for(const b of bt)b.an.finesse(2)}}lent=nim=0}}
 const w=cv.clientWidth,h=cv.clientHeight,pr=R.getPixelRatio();if(!w||!h)return;if(cv.width!==Math.floor(w*pr)||cv.height!==Math.floor(h*pr))R.setSize(w,h,false);RES.value.set(w,h);const a=w/h,tg=Math.tan(11*PI/180);
 AMB.value.set(1,1,1);if(mode==='solo'){const f=fSolo;f.fondu(dt,calm);if(f.enCours>0&&(f.enCours-=dt)<=0)f.mesureMain();if(repos>0&&(repos-=dt)<=0)f.A.jouer(f.base||'garde');if(ryT!==null){const e=((ryT-ry+PI)%(2*PI)+2*PI)%(2*PI)-PI;if(drag!==null||Math.abs(e)<.01)ryT=null;else ry+=e*(calm?1:1-Math.exp(-dt*7))};f.A.z=0;f.avance(calm&&!repos?0:dt);f.cheveux(dt);mSolo.rotation.y=ry;const need=24.5,hk=Math.max(1,f.S.k),d=Math.max(need*hk/(2*tg),8.6*hk/(tg*a));camS.aspect=a;camS.position.set(0,11.6*hk+1,d);camS.lookAt(0,11*hk,0);camS.updateProjectionMatrix();LM.regle(null);LM.ombres(R,sSolo,[mSolo],V0.set(0,9.5*hk,0),15.5*hk);R.render(sSolo,camS);return}
 if(mode==='arme'||mode==='bete'){if(mode==='bete'){if(!bV)return;bV.avance(dt);if(drag===null&&!calm)rA+=dt*.35}else if(drag===null&&!calm)rA+=dt*.55;mAr.rotation.y=rA;const L=Math.max(cad[0],cad[2]),d=Math.max(cad[1]/2/tg,L/2/(tg*a))*1.16+4;camS.aspect=a;camS.position.set(0,0,d);camS.lookAt(0,0,0);camS.updateProjectionMatrix();LM.regle(null);LM.ombres(R,sAr,[mAr],V0.set(0,0,0),Math.max(L,cad[1])*.62+2);R.render(sAr,camS);return}
 if(mode==='raid'){API.raid?.image(dt,w,h);return}
 if(!acts.m0)return;if(ralenti>0)ralenti-=dt;const ds=dt*API.speed*(ralenti>0?.32:1);API.duree=(API.duree||0)+ds;const n=Math.max(1,Math.ceil(ds/.034));
 for(let i=0;i<n;i++){const e=ds/n;for(const f of[F0,F1]){f.avance(e);ouie(f);if(f.A.evt.includes('sol')){son('joue',f.A.nom.startsWith('ko')?'chute':'appel',{pan:cote(f)});const b=f.pt(f.inf.bassin),q=f.pt(f.inf.tete);choc=.7;poudre(b,3,1.2);poudre([(b[0]+q[0])/2,0,(b[2]+q[2])/2],4,1.3);poudre(q,2,.9)}for(const s of['L','R']){const y=f.A.c[MI['fy'+s]],g=y<.06;f.au=f.au||{};if(g&&!f.au[s]&&(f.A.vitesse>10||f.A.nom==='bond'))son('joue',f.A.nom==='bond'?'appel':'pas',{pan:cote(f)});if(g&&!f.au[s]&&f.A.vitesse>10)poudre(f.pt(f.inf.ball[s]),2,.8);f.au[s]=g}}for(const b of bt)b.avance(e);vole(e);chute(e);
  for(const k of[...tick_]){k.t+=e;if(k.f(e,k.t)||k.t>k.max){tick_.splice(tick_.indexOf(k),1);k.r()}}}
 ecT+=ds;ec.visible=ecT<.2;if(ec.visible){const k=ecT/.2,z=(1.2+1.5*Math.sqrt(k))*ec.g;ec.scale.set(z,z,z);ec.material.uniforms.k.value=k}choc*=Math.exp(-ds*9);sq+=dt;
 for(const q of pousse){q.t+=ds;const k=q.t/.5;q.o.visible=k<1;if(k<1){q.o.position.set(q.p[0]+q.v[0]*q.t,q.p[1]+q.v[1]*q.t*(1-k*.4),q.p[2]+q.v[2]*q.t);const s=(.5+1.7*Math.sqrt(k))*q.f;q.o.scale.set(s,s,s);q.o.material.uniforms.a.value=(q.fort?1.5*(1-k):.62*(1-k)*(1-k));q.o.material.uniforms.k.value=k}}
 const zs=[F0,F1].map(f=>Math.max(-24,Math.min(24,f.root.position.z))),kk=Math.max(F0.S.k,F1.S.k),mid=Math.max(-5,Math.min(5,(zs[0]+zs[1])/2*.5)),e=calm?1:1-Math.exp(-dt*2.6),gd=Math.max(27*kk/(2*tg),(PLACE*.94+6.4+(large?1.4+.8*large:0))*kk/(tg*a)+4);CD=CD?CD+(gd-CD)*e:gd;CZ+=(mid-CZ)*e;
 mDu.rotation.y=1.22;const vx=CZ*Math.sin(1.22),sx=calm?0:choc*Math.sin(sq*71),sy=calm?0:choc*.8*Math.sin(sq*89+1),haut=CD*tg*2,cy=Math.min(haut*.40,12+(haut-27*kk)*.2);camD.aspect=a;camD.position.set(vx+sx,cy+sy+CD*.085,CD);camD.lookAt(vx+sx,cy+sy,0);
 if(vue==='tour'){if(drag===null&&!calm)RT+=dt*.13;const q=Math.max(1,1.05/a),e2=HT;camD.fov=34;camD.position.set(Math.sin(RT)*Math.cos(e2)*225*q,Math.sin(e2)*225*q,Math.cos(RT)*Math.cos(e2)*225*q);camD.lookAt(0,4,0)}else camD.fov=22;camD.updateProjectionMatrix();if(AR){camD.updateMatrixWorld();AR.tick(ds,R,camD,vue)}
 
 for(const f of[F0,F1])f.cheveux(ds);if(!AR){LM.regle(null);R.render(sDu,camD);return}LM.regle(AR.ton);if(vue==='tour'){R.render(sDu,camD);return}
 scene3(sDu,mDu,camD,V0.set(vx,9*kk,0),(PLACE+9+(large?3:0))*kk,CD,1)};
API.init=async prog=>{let d=0;const lu=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);if(!r.body?.getReader)return r.json();const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);d+=value.length;prog?.(Math.min(.97,d/5.1e6))}return JSON.parse(await new Blob(ch).text())};
 LM.init();if(fluide)LM.finesse(1024);const tx=LM.base().map(t=>t.w.then(()=>{d+=370000;prog?.(Math.min(.97,d/5.1e6))}));[D0,OSS]=await Promise.all([lu('data.json'),lu('squelette.json')]);await Promise.race([Promise.all(tx),new Promise(r=>setTimeout(r,12000))]);DB[0]=D0;S7=D0.names.length;prep({sex:1,hair:0,beard:0}).catch(()=>{});
 const mk=o=>{const r=new T.WebGLRenderer({antialias:true,alpha:true,...o});r.setClearColor(0,0);return r};R=mk({});R.setPixelRatio(Math.min(devicePixelRatio,2));cv=R.domElement;cv.className='cv3';cv.setAttribute('aria-hidden','true');
 const sc=()=>{const s=new T.Scene(),g=new T.Group();s.add(g);return[s,g]};[sSolo,mSolo]=sc();[sTh,mTh]=sc();[sDu,mDu]=sc();[sAr,mAr]=sc();[sVi,mVi]=sc();{const s=new T.Mesh(new T.PlaneGeometry(60,60),LM.solM());s.rotation.x=-PI/2;s.position.y=.012;s.renderOrder=-1;sSolo.add(s)}fSolo=nouveau(mSolo);fTh=nouveau(mTh,true);F0=nouveau(mDu);F1=nouveau(mDu);monde=mDu;
 {const pousse=[],pm=()=>LM.poussiere();
 for(let i=0;i<22;i++){const o=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),pm());o.visible=false;o.frustumCulled=false;monde.add(o);pousse.push({o,t:9,v:[0,0,0]});}
 let np=0;const poudre=(b,n,f,o)=>{for(let i=0;i<n;i++){const q=pousse[np=(np+1)%22];q.t=0;q.p=[b[0]+(Math.random()-.5)*.8,.25,b[2]-.6];q.v=[(Math.random()-.5)*3*f,(1.2+Math.random()*1.6)*f,-1.5*f];q.f=f;q.fort=!!o;if(o){q.p=[b[0],o.y,b[2]];q.v=o.v}q.o.material.uniforms.c.value.set(o?.col||POUDRE);q.o.material.uniforms.g.value=Math.random()*9;}};

 const ec=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),LM.eclat());ec.visible=false;ec.frustumCulled=false;ec.renderOrder=9;monde.add(ec);
 poudre_(poudre);pousse_(pousse);ec_(ec)}
 camS=new T.PerspectiveCamera(22,1,1,400);camD=new T.PerspectiveCamera(22,1,2,1300);
 cv.onpointerdown=e=>{if(mode==='duel'&&vue!=='tour')return;drag=e.clientX;moved=0;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag===null)return;if(mode==='duel'){RT+=(e.clientX-drag)*-.008}else if(mode==='arme'||mode==='bete')rA+=(e.clientX-drag)*.012;else ry+=(e.clientX-drag)*.012;moved+=Math.abs(e.clientX-drag);drag=e.clientX};
 cv.onpointerup=()=>{if(drag!==null&&moved<6&&mode==='solo'){fSolo.A.jouer(pioche(poses));repos=2.6}drag=null};cv.onpointercancel=()=>drag=null;
 if(API.choix)API.arene(...API.choix);API.ok=true;requestAnimationFrame(frame)};
const poudre_=f=>poudre=f,pousse_=f=>pousse=f,ec_=f=>ec=f;
}
