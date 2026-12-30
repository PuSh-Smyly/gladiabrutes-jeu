/* Les boss des raids : leur peau (PEAUX, morceau de shader), leurs parures et leurs objets de pouvoir (modèles 3D ajoutés à ARMES3D.OBJ).
   Une parure est une liste [objet, attache]. Attaches : tete (repère de la tête, sommet du crâne à y = 11,9, visage vers +z),
   epG et epD (épaule, x vers l'extérieur ; la droite est le miroir de la gauche), dos (base du cou, buste), bas (bassin).
   Ajouter un boss : une fiche dans BOSS (raid.js), une parure ici, au besoin une peau de plus. */
{
const T=THREE,PI=Math.PI,O=ARMES3D.OBJ,sin=Math.sin,cos=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z);
const hz=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// tube qui s'affine : cornes, branches, racines
const effile=(pts,r0,r1,o={})=>{const n=o.n||18,m=o.m||9,cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),fr=cv.computeFrenetFrames(n,false),P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,c=cv.getPoint(u),r=(r0+(r1-r0)*Math.pow(u,o.p||1))*(1+(o.anneaux?o.anneaux*(i%2):0));for(let j=0;j<=m;j++){const a=j/m*PI*2,x=cos(a)*r,y=sin(a)*r*(o.plat||1);const q=c.clone().addScaledVector(fr.normals[i],x).addScaledVector(fr.binormals[i],y);P.push(q.x,q.y,q.z)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
const corne=(A,p,r0,r1,col,mat='mat',o)=>A.geo(effile(p,r0,r1,o),col,mat);
const M4=(p,r=[0,0,0],e=[1,1,1])=>new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...e));
// cristal : prisme pointu, facettes nettes
const cristal=(A,p,dir,L,r,col,mat='cristal')=>{const n=6,P=[],q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(...dir).normalize()),pt=(a,R,y)=>V(cos(a)*R,y,sin(a)*R).applyQuaternion(q).add(V(...p)).toArray();for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2;const A0=pt(a,r*.72,0),B0=pt(b,r*.72,0),A1=pt(a,r,L*.55),B1=pt(b,r,L*.55),S=pt(0,0,L),Z=pt(0,0,-r*.4);P.push(...A0,...A1,...B1,...A0,...B1,...B0,...A1,...S,...B1,...Z,...A0,...B0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();A.geo(g,col,mat)};
const dome=(A,R,col,mat,p,e,r=[0,0,0],o={})=>A.geo(new T.SphereGeometry(R,o.n||22,10,0,PI*2,0,o.a||PI*.5),col,mat,M4(p,r,e));
const roc=(A,p,e,col,s,mat='mat')=>{const r=hz(s),g=new T.IcosahedronGeometry(1,1),P=g.attributes.position,k={};for(let i=0;i<P.count;i++){const id=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(2)).join();const q=k[id]??=.78+r()*.4;P.setXYZ(i,P.getX(i)*q,P.getY(i)*q,P.getZ(i)*q)}g.computeVertexNormals();A.geo(g,col,mat,M4(p,[r()*3,r()*3,r()*3],e))};
const feuille=(A,p,dir,L,l,col,mat='mat')=>{const d=V(...dir).normalize(),n=V(.2,1,.3).cross(d).normalize(),u=d.clone().cross(n).normalize(),B=V(...p),P=[];const at=(t,s,h)=>B.clone().addScaledVector(d,L*t).addScaledVector(n,l*s).addScaledVector(u,h).toArray();const W=[[0,.02],[.3,.5],[.65,.42],[1,0]];for(let i=0;i<3;i++)for(const s of[-1,1]){const[a,wa]=W[i],[b,wb]=W[i+1];P.push(...at(a,0,.10*L*a),...at(b,0,.10*L*b),...at(b,wb*s,-.06),...at(a,0,.10*L*a),...at(b,wb*s,-.06),...at(a,wa*s,-.06))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();A.geo(g,col,mat)};
const OR='#e0a63a',FER='#565d69',NOIR='#2b2a33';
Object.assign(O,{
 // ---- taureau
 b_taureau_t:A=>{const cz=.62;A.tour([[1.56,10.3],[1.58,10.9],[1.48,11.5],[1.15,12.05],[.65,12.4],[.001,12.5]],FER,'acier',{p:[0,0,cz],e:[1,1,1.12],n:26});A.anneau(1.62,.14,[0,10.55,cz],PI/2,0,OR,'or',{e:[1,1.12,1],n:30});
  A.lame([[[-.22,12.35],[.22,12.35],.12],[[-.34,11.3],[.34,11.3],.16],[[-.22,10.2],[.22,10.2],.14],[[-.02,9.75],[.02,9.75],.05]],OR,{mat:'or',b:.3,M:M4([0,0,2.36],[-.10,0,0])});
  for(const s of[-1,1]){corne(A,[[s*1.2,11.4,.5],[s*2.5,11.7,.5],[s*4.0,12.1,.9],[s*4.9,13.4,1.5],[s*4.7,14.9,2.2]],.66,.06,'#e9dcc0','mat',{n:24,m:12,p:.85});for(const t of[1.55,2.15])A.anneau(.70-.05*t,.13,[s*t,11.4+t*.12,.5],0,PI/2,OR,'or');A.lame([[[s*1.2,10.9],[s*1.2,9.9],.16],[[s*1.5,10.7],[s*1.45,9.0],.12],[[s*1.42,9.6],[s*1.25,8.8],.05]],FER,{b:.2,M:M4([0,0,.9])})}
  A.anneau(.30,.085,[0,9.62,2.22],0,0,OR,'or');},
 b_taureau_e:A=>{dome(A,1.8,FER,'acier',[.30,.25,0],[1.12,.72,1.15],[0,0,-.45]);dome(A,1.55,NOIR,'acier',[.95,-.35,0],[1,.7,1.12],[0,0,-.8]);A.anneau(1.80,.15,[.34,.28,0],PI/2,0,OR,'or',{rz:0,e:[1,1.12,1]});for(const[a,z]of[[.2,0],[.75,-.85],[.75,.85]])A.cone(.34,1.6,[.75+a*.6,1.75-a*.9,z],[.6+a*.6,1.2-a*.5,z*.5],'#e9dcc0','mat',8);},
 b_taureau_d:A=>{const r=hz(5);for(let i=0;i<46;i++){const a=i/46*PI*2,R=2.0+r()*.4;const p=[sin(a)*R*1.2,-.25+r()*.45+Math.abs(sin(a))*.0,cos(a)*R-.1];A.cone(.42,1.5+r()*.7,[p[0],p[1],p[2]],[sin(a)*.9,-.75-r()*.3,cos(a)*.9],['#4a2a1a','#5d3823','#3a2015'][i%3],'mat',6)}for(let i=0;i<9;i++){const a=(i/8-.5)*2.0;A.boule(.20,sin(a)*2.1,-1.55-.55*cos(a),cos(a)*2.1,OR,'or')}},
 // ---- abysses
 b_abysses_t:A=>{const r=hz(11),C1='#ff7d6b',C2='#ffb08a',cz=.62;A.anneau(1.58,.15,[0,11.15,cz],PI/2,0,OR,'or',{e:[1,1.12,1],n:30});const br=(p,d,L,R,n)=>{const q=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L],m=[(p[0]+q[0])/2+(r()-.5)*.3,(p[1]+q[1])/2,(p[2]+q[2])/2+(r()-.5)*.3];corne(A,[p,m,q],R,R*.55,n%2?C1:C2,'mat',{n:7,m:7});if(n)for(const s of[-1,1]){const v=V(d[0]+s*.75*(.6+r()*.5),d[1]+.25,d[2]+(r()-.5)*.7).normalize();br(q,v.toArray(),L*.68,R*.62,n-1)}else A.boule(R*.75,...q,C2,'mat')};
  for(let i=0;i<7;i++){const a=(i/6-.5)*3.7,h=1.55-.5*Math.abs(i/6-.5);br([sin(a)*1.55,11.2,cz+cos(a)*1.7],[sin(a)*.42,1,cos(a)*.18],h,.24,2)}
  for(let i=0;i<9;i++){const a=(i/8-.5)*3.2;A.boule(i===4?.30:.17,sin(a)*1.66,11.1,cz+cos(a)*1.84,i===4?'#7dfff0':'#fff3e6',i===4?'lueur':'mat')}},
 b_abysses_e:A=>{for(let i=0;i<9;i++){const a=(i/8-.5)*2.5;corne(A,[[-.3,.5,0],[.5+.2*cos(a),1.15,sin(a)*1.0],[1.35*cos(a*.5),.7,sin(a)*1.75],[1.85*cos(a*.6),-.55,sin(a)*1.95]],.22,.46,i%2?'#f2a48c':'#ffd0b0','mat',{n:9,m:7})}A.boule(.5,-.25,.75,0,'#7dfff0','lueur');for(let i=0;i<4;i++)corne(A,[[.9,.1,(i-1.5)*.7],[1.25,-1.1,(i-1.5)*.8],[1.0,-2.3-i%2*.6,(i-1.5)*.9]],.16,.04,'#1f7a63','mat',{n:8,m:5,plat:.4})},
 b_abysses_d:A=>{for(let i=0;i<13;i++){const a=(i/12-.5)*3.3;A.boule(i===6?.34:.2,sin(a)*1.45,-.75-.95*cos(a*.75),cos(a)*1.4+.15,i===6?'#7dfff0':'#fff3e6',i===6?'lueur':'mat')}},
 // ---- scarabée
 b_scarabee_t:A=>{const cz=.62;A.tour([[1.60,10.35],[1.62,10.9],[1.5,11.6],[1.15,12.15],[.65,12.5],[.001,12.6]],'#1d7f86','acier',{p:[0,0,cz],e:[1,1,1.12],n:26});for(let i=0;i<7;i++){const a=(i-3)*.42;A.tuyau(Array.from({length:9},(_,j)=>{const t=j/8*PI*.52;return[sin(a)*1.64*sin(PI*.5-t*.0)*cos(t)*1.0,10.45+2.12*sin(t),cz-cos(a)*1.84*cos(t)]}),.09,OR,'or',12)}
  A.anneau(1.68,.17,[0,10.5,cz],PI/2,0,OR,'or',{e:[1,1.12,1],n:30});for(const s of[-1,1]){corne(A,[[s*.95,11.6,2.1],[s*2.3,12.7,2.6],[s*2.5,14.5,2.9],[s*1.3,15.9,3.1],[s*.35,16.0,3.1]],.40,.07,OR,'or',{n:22,m:9});A.cone(.2,.8,[s*2.25,14.4,2.95],[-s,.1,0],OR,'or',7);
   A.lame([[[s*1.25,10.5],[s*2.35,10.3],.16],[[s*1.45,9.2],[s*2.6,8.6],.16],[[s*1.2,7.8],[s*2.2,7.3],.12]],'#1d7f86',{mat:'mat',b:.2,M:M4([0,0,.35])});for(let i=0;i<4;i++)A.boite(s*(1.92+.05*i),10.0-i*.72,.35,.95,.17,.42,OR,'or',{r:[0,0,-s*.12]})}
  A.boule(.44,0,11.35,2.45,'#56ffe6','lueur',[1,1.25,.6]);A.anneau(.5,.1,[0,11.35,2.4],0,0,OR,'or',{e:[1,1.2,1]})},
 b_scarabee_e:A=>{for(let i=0;i<3;i++)dome(A,1.8-.16*i,i%2?OR:'#1d7f86',i%2?'or':'acier',[.25+.55*i,.35-.62*i,0],[1.08,.6,1.15],[0,0,-.42-.24*i]);A.cone(.36,1.7,[1.0,1.55,0],[.7,1,0],OR,'or',8);A.boule(.32,.75,1.45,1.05,'#56ffe6','lueur')},
 b_scarabee_d:A=>{A.tour([[1.55,-.15],[2.0,-.42],[2.55,-.95],[2.75,-1.35]],OR,'or',{e:[1,1,.86],n:30});A.tour([[2.05,-.40],[2.35,-.70]],'#1d7f86','mat',{e:[1.02,1,.88],n:30});for(const s of[-1,1])for(let k=0;k<2;k++)A.lame([[[s*.2,.9],[s*.9,1.1],.10],[[s*.6,.6-k],[s*(3.4-k*.5),1.8-k*1.6],.16],[[s*1.4,-2.2-k],[s*(5.2-k*.8),-.6-k*2],.14],[[s*2.3,-5.2-k],[s*(5.0-k),-4.6-k*1.4],.10],[[s*3.4,-7.6-k*.8],[s*(3.6),-7.7-k*.8],0]],k?OR:'#1d7f86',{mat:k?'or':'acier',b:.25,M:M4([0,0,-2.0-k*.35],[.18,s*(.35+k*.2),0])})},
 // ---- forêt
 b_foret_t:A=>{const r=hz(23),B='#6b4a2c',F=['#5e9a35','#86c244','#3f7d33'];const br=(p,d,L,R,n)=>{const q=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L],m=[(p[0]+q[0])/2+(r()-.5)*.35,(p[1]+q[1])/2+.1,(p[2]+q[2])/2+(r()-.5)*.4];corne(A,[p,m,q],R,R*.6,B,'bois',{n:8,m:7});if(n)for(const s of[-1,1]){const v=V(d[0]+s*.62*(.6+r()*.6),d[1]+.12*r(),d[2]+(r()-.5)*.9).normalize();br(q,v.toArray(),L*.72,R*.62,n-1)}if(n<2)for(let i=0;i<4;i++)feuille(A,q,[r()-.5+d[0]*.5,r()*.6,r()-.5],1.0+r()*.5,.8,F[r()*3|0])};
  for(const s of[-1,1])br([s*.75,11.5,.7],[s*.62,1,-.05],1.9,.40,3);for(let i=0;i<34;i++){const a=i/34*PI*2;feuille(A,[sin(a)*1.45,11.0+r()*.5,.62+cos(a)*1.6],[sin(a)*.8,.4+r()*.5,cos(a)*.8],1.2,.9,F[i%3])}for(const[a,c]of[[.35,'#ffd84d'],[-.5,'#ff8fae'],[-.05,'#ffffff']]){const p=[sin(a)*1.7,11.4,.62+cos(a)*1.9];for(let i=0;i<6;i++)feuille(A,p,[cos(i*1.05),sin(i*1.05),.35],.62,.6,c);A.boule(.17,p[0],p[1],p[2]+.1,'#f2a51e','mat')}},
 b_foret_e:A=>{const r=hz(31);roc(A,[.35,.35,0],[1.75,1.25,1.7],'#5c7f2f',7);roc(A,[1.0,-.35,.1],[1.35,.95,1.45],'#6b4a2c',9,'bois');for(let i=0;i<13;i++){const a=i*2.4;feuille(A,[.35+cos(a)*1.1,.95+r()*.4,sin(a)*1.1],[cos(a),.35+r()*.5,sin(a)],1.4,1.0,['#5e9a35','#86c244','#3f7d33'][i%3])}
  for(const[x,y,z,h,R]of[[.1,1.3,.4,1.3,.75],[.95,1.0,-.5,.95,.55],[.75,.95,.95,.7,.42]]){A.cyl(.2,.16,y-.3,y+h,'#f1e4c6','mat',{p:[x,0,z]});A.geo(new T.SphereGeometry(R,16,8,0,PI*2,0,PI/2),'#d6402f','mat',M4([x,y+h-.1,z],[0,0,0],[1,.8,1]));for(let i=0;i<5;i++)A.boule(R*.16,x+cos(i*1.26)*R*.6,y+h+R*.42,z+sin(i*1.26)*R*.6,'#fff6e4','mat')}corne(A,[[1.4,.2,0],[2.4,.9,-.3],[2.9,2.0,-.2]],.26,.05,'#6b4a2c','bois')},
 b_foret_d:A=>{const r=hz(41);for(let i=0;i<30;i++){const a=i/30*PI*2,R=1.6;feuille(A,[sin(a)*R*1.1,-.35,cos(a)*R],[sin(a),-.75-r()*.4,cos(a)],2.0+r()*.6,1.2,['#5e9a35','#86c244','#3f7d33','#a9c94a'][i%4])}},
 // ---- braise
 b_braise_t:A=>{const cz=.62;A.anneau(1.55,.24,[0,11.1,cz],PI/2,0,NOIR,'acier',{e:[1,1.12,1],n:28});for(let i=0;i<11;i++){const a=(i/11)*PI*2,f=.5+.5*cos(a),h=1.5+1.4*f*(i%2?.65:1);A.cone(.36,h,[sin(a)*1.62,11.2+h/2,cz+cos(a)*1.8],[sin(a)*.28,1,cos(a)*.28],NOIR,'acier',5);A.cone(.17,h*.42,[sin(a)*(1.62+h*.21),11.2+h*.90,cz+cos(a)*(1.8+h*.21)],[sin(a)*.28,1,cos(a)*.28],'#ff9a2a','lueur',5)}
  for(const s of[-1,1])corne(A,[[s*1.3,11.2,.4],[s*2.7,11.0,.1],[s*3.6,12.2,-.1],[s*3.3,14.0,.3]],.52,.08,NOIR,'mat',{n:20,m:9,anneaux:.12});for(let i=0;i<7;i++){const x=(i-3)*.30;corne(A,[[x,9.35,2.1-Math.abs(x)*.35],[x*1.1,8.3,2.35],[x*.7,7.3-1.0*(1-Math.abs(x)),2.0]],.22,.03,i%2?'#ff7a1c':'#ffc04a','lueur',{n:8,m:6})}},
 b_braise_e:A=>{const r=hz(51);roc(A,[.4,.35,0],[1.95,1.5,1.85],'#2a2024',3);for(let i=0;i<9;i++){const a=i*2.4,h=.8+r()*1.5;A.cone(.42,h*1.5,[.45+cos(a)*.85,1.15+h*.35,sin(a)*.95],[cos(a)*.5+.3,1.1,sin(a)*.5],'#33262a','mat',5)}for(let i=0;i<8;i++){const a=i*.8;A.boule(.26,.45+cos(a)*1.55,.35+.25*sin(i*3),sin(a)*1.6,'#ff7a1c','lueur',[1.5,.5,1.5])}A.cone(.5,2.6,[1.5,1.6,0],[1,1.2,0],'#2a2024','mat',6);A.cone(.2,1.0,[2.15,2.55,0],[1,1.2,0],'#ffb23c','lueur',6)},
 b_braise_d:A=>{for(let i=0;i<19;i++){const a=(i/18-.5)*4.2;A.anneau(.42,.14,[sin(a)*2.0,-.55-1.5*Math.max(0,cos(a*.75)),cos(a)*1.55+.1],i%2?PI/2:0,a,'#3a3a44','acier',{e:[1,1.3,1],n:12})}A.tour([[.001,-.3],[.95,-.3],[1.05,0],[.95,.3],[.001,.3]],NOIR,'acier',{r:[PI/2,0,0],p:[0,-2.5,1.95],n:8});A.boule(.55,0,-2.5,2.2,'#ff9a2a','lueur',[1,1,.5])},
 // ---- givre
 b_givre_t:A=>{const cz=.62,b=['#a8e2f7','#d4f4ff','#7cc8ea'];A.anneau(1.56,.13,[0,11.05,cz],PI/2,0,'#dfeaf2','acier',{e:[1,1.12,1],n:30});for(let i=0;i<13;i++){const a=(i/12-.5)*4.4,f=Math.max(0,cos(a*.62)),h=1.2+3.1*f*f*(i%2?.62:1);cristal(A,[sin(a)*1.58,11.0,cz+cos(a)*1.76],[sin(a)*.42,1,cos(a)*.22],h,.20+.16*f,b[i%3])}A.boule(.3,0,11.05,2.5,'#c8f6ff','lueur',[1,1.3,.6])},
 b_givre_e:A=>{const r=hz(61),b=['#a8e2f7','#d4f4ff','#7cc8ea'];dome(A,1.65,'#cfdde8','acier',[.25,.15,0],[1,.85,1.08],[0,0,-.5]);for(let i=0;i<11;i++){const a=i*2.4,L=1.4+r()*2.2;cristal(A,[.45+cos(a)*.6,.95,sin(a)*.75],[.55+cos(a)*.55,1,sin(a)*.7],L*(i%3?.75:1.35),.24+r()*.14,b[i%3])}for(let i=0;i<6;i++)cristal(A,[1.15,-.5+.12*i%2,(i-2.5)*.55],[.35,-1,0],1.0+r()*1.0,.17,b[i%3])},
 b_givre_d:A=>{const b=['#a8e2f7','#d4f4ff','#7cc8ea'];for(let i=0;i<11;i++){const a=(i/10-.5)*3.0;cristal(A,[sin(a)*1.4,-.6-.75*cos(a*.8),cos(a)*1.35+.2],[sin(a)*.25,-1,.25],.75+.8*cos(a*.9),.19,b[i%3])}for(let i=0;i<9;i++){const a=(i/8-.5)*2.3;cristal(A,[sin(a)*1.6,-.2,-1.3],[sin(a)*1.1,1,-.5],2.6+1.5*cos(a),.30,b[i%3])}},
 // ---- lauriers
 b_lauriers_t:A=>{for(const s of[-1,1])for(let i=0;i<11;i++){const a=s*(PI-.15-i*.255),p=[sin(a)*1.52,11.0+i*.045,.62+cos(a)*1.7];for(const u of[-1,1])feuille(A,p,[sin(a+s*-1.0)*1+sin(a)*.35,.42*u+.25,cos(a+s*-1.0)+cos(a)*.35],1.15,.62,u>0?'#ffd668':'#d79a2c','or')}
  const z=-1.0;A.anneau(3.0,.17,[0,11.0,z],0,0,OR,'or',{n:44});A.anneau(2.55,.08,[0,11.0,z],0,0,'#fff0b0','lueur',{n:44});for(let i=0;i<20;i++){const a=i/20*PI*2+PI/2,L=i%2?1.0:2.0;A.lame([[[-.24,3.1],[.24,3.1],.10],[[-.17,3.1+L*.5],[.17,3.1+L*.5],.07],[[0,3.1+L],[.01,3.1+L],0]],i%2?'#d79a2c':'#ffd668',{mat:'or',b:.45,lisse:2,M:M4([0,11.0,z],[0,0,a-PI/2])})}},
 b_lauriers_e:A=>{dome(A,1.8,'#e8b64a','or',[.28,.28,0],[1.1,.7,1.15],[0,0,-.45]);dome(A,1.6,'#c78a28','or',[.9,-.32,0],[1,.68,1.12],[0,0,-.78]);A.anneau(1.8,.14,[.32,.31,0],PI/2,0,'#fff0b0','or',{e:[1,1.12,1]});A.boule(.62,1.05,.85,1.0,'#ffd668','or');for(let i=0;i<12;i++){const a=i/12*PI*2;A.cone(.2,.75,[1.05+cos(a)*.62,.85+sin(a)*.62,.98],[cos(a),sin(a),.1],'#d79a2c','or',5)}for(let i=0;i<7;i++)A.boite(1.55,-1.75,(i-3)*.48,.14,1.5,.40,'#a5202c','mat',{r:[0,0,.22]})},
 b_lauriers_d:A=>{A.boule(.55,1.55,-.35,1.15,'#ffd668','or',[1,1,.6]);A.boule(.28,1.55,-.35,1.5,'#ff4a5a','lueur')},
 // ---- objets de pouvoir : pointe en bas, posée à y = 0
 stalactite:A=>{const b=['#a8e2f7','#d4f4ff','#7cc8ea'];const c=(x,z,L,r,i)=>cristal(A,[x,L*.98,z],[x*-.02,-1,0],L,r,b[i%3]);c(0,0,13,1.7,0);c(1.6,.4,9,1.0,1);c(-1.5,-.3,10,1.1,2);c(.2,1.5,7.5,.9,1);c(-.3,-1.5,8,.9,0)},
 meteore:A=>{roc(A,[0,2.4,0],[2.6,2.5,2.6],'#2a2024',13);const r=hz(9);for(let i=0;i<16;i++){const y=1-(i+.5)/8,a=i*2.4,q=Math.sqrt(1-y*y);A.boule(.62,cos(a)*q*2.25,2.4+y*2.15,sin(a)*q*2.25,r()<.4?'#ffd04a':'#ff7a1c','lueur',[1,.8,1])}},
 ancre:A=>{A.cyl(.42,.42,1,10,FER,'acier');A.anneau(.95,.24,[0,11,0],0,0,FER,'acier');A.boite(0,8.6,0,5.2,.6,.6,FER,'acier');for(const s of[-1,1]){corne(A,[[0,.6,0],[s*2.2,1.2,0],[s*3.7,3.6,0]],.62,.40,FER,'acier');A.cone(.95,1.7,[s*3.9,4.3,0],[s*.15,1,0],FER,'acier',4)}for(let i=0;i<5;i++)A.anneau(.55,.16,[0,12.3+i*1.05,0],0,i%2?PI/2:0,'#7a8590','acier',{e:[1,1.4,1],n:12})},
 obelisque:A=>{A.tour([[.001,0],[1.75,0],[1.25,12],[.001,14]],'#d9b06a','mat',{n:4,facettes:1});A.tour([[.001,12.0],[1.30,12],[.001,14.1]],OR,'or',{n:4,facettes:1});for(let i=0;i<5;i++)A.boite(0,2+i*2,0,1.6-.1*i,.35,2.35-.16*i,'#1d7f86','mat',{r:[0,PI/4,0]})},
 racine:A=>{const r=hz(71);for(let i=0;i<7;i++){const a=i*.9,h=6+r()*7;corne(A,[[cos(a)*2.2,-1,sin(a)*2.2],[cos(a)*2.6,h*.4,sin(a)*2.6],[cos(a+.5)*1.5,h*.8,sin(a+.5)*1.5],[cos(a+1)*.6,h,sin(a+1)*.6]],.85,.07,i%2?'#6b4a2c':'#54381f','bois',{n:16,m:8});feuille(A,[cos(a)*2.6,h*.45,sin(a)*2.6],[cos(a),.6,sin(a)],1.6,1.1,'#86c244')}},
 colonne:A=>{const p=[[.001,0],[2.0,0],[2.0,.8],[1.5,1.2]];A.tour(p,'#f2ead8','mat',{n:18});for(let i=0;i<14;i++){const a=i/14*PI*2;A.cyl(.34,.30,1.1,10.4,i%2?'#e6dcc6':'#fff8ea','mat',{p:[cos(a)*1.22,0,sin(a)*1.22],n:8})}A.cyl(1.3,1.2,1,10.4,'#cbbfa6','mat');A.boite(0,10.9,0,3.8,.9,3.8,'#f2ead8','mat');for(const s of[-1,1])A.anneau(.55,.24,[s*1.75,10.5,1.75],0,0,OR,'or',{n:14})}
});
window.PARURESBOSS={
 taureau:[['b_taureau_t','tete'],['b_taureau_e','epG'],['b_taureau_e','epD'],['b_taureau_d','dos']],
 abysses:[['b_abysses_t','tete'],['b_abysses_e','epG'],['b_abysses_e','epD'],['b_abysses_d','dos']],
 scarabee:[['b_scarabee_t','tete'],['b_scarabee_e','epG'],['b_scarabee_e','epD'],['b_scarabee_d','dos']],
 foret:[['b_foret_t','tete'],['b_foret_e','epG'],['b_foret_e','epD'],['b_foret_d','dos']],
 braise:[['b_braise_t','tete'],['b_braise_e','epG'],['b_braise_e','epD'],['b_braise_d','dos']],
 givre:[['b_givre_t','tete'],['b_givre_e','epG'],['b_givre_e','epD'],['b_givre_d','dos']],
 lauriers:[['b_lauriers_t','tete'],['b_lauriers_e','epG'],['b_lauriers_e','epD'],['b_lauriers_d','dos']]};
// arme du boss : son acier prend une autre couleur (matière 10 = lueur, 11 = cristal)
window.ARMEBOSS={volcan:{1:['#ff8a2a',10],0:['#2a2024',1]},glace:{1:['#a8e2f7',11]},ponton:{1:['#4fd8c4',1]},canyon:{1:['#f0c050',2]},jardins:{3:['#6b4a2c',3],1:['#86c244',0]},cirque:{1:['#ffe9b0',1]},fosse:{1:['#c9ced8',1]}};
const cache={};window.ARMEDE=(b,k)=>cache[b+k]||(cache[b+k]=(()=>{const g=ARMES3D.arme(k).g.clone(),R=ARMEBOSS[b]||{},c=g.attributes.col,m=g.attributes.mt,q=new T.Color;for(let i=0;i<m.count;i++){const x=R[m.getX(i)];if(x){q.set(x[0]);const l=.75+.35*(c.getX(i)+c.getY(i)+c.getZ(i))/3;c.setXYZ(i,q.r*l,q.g*l,q.b*l);m.setX(i,x[1])}}return g})());
// ---------- peaux. k : 0 peau, 1 œil, 2 sourcil, 3 tissu
window.PEAUNUM={lave:1,glace:2,ecorce:3,statue:4,or:5,mer:6,sang:7};
window.PEAUX=`varying vec3 vR;uniform float tps;uniform vec3 lueur;
 vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
 float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define HH(a) fract(sin(dot(i+a,vec3(127.1,311.7,74.7)))*43758.5453)
  return mix(mix(mix(HH(vec3(0,0,0)),HH(vec3(1,0,0)),f.x),mix(HH(vec3(0,1,0)),HH(vec3(1,1,0)),f.x),f.y),mix(mix(HH(vec3(0,0,1)),HH(vec3(1,0,1)),f.x),mix(HH(vec3(0,1,1)),HH(vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 vor(vec3 x){vec3 p=floor(x),f=fract(x);float a=9.,b=9.,id=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 g=vec3(float(i),float(j),float(k)),h=h3(p+g),r=g+h*.9-f;float d=length(r);if(d<a){b=a;a=d;id=h.x;}else if(d<b)b=d;}return vec3(a,b,id);}
 vec3 peau(vec3 c,vec3 n,int k){vec3 t=clamp(c/max(skin,vec3(.04)),0.,1.35);float fr=pow(1.-max(dot(n,normalize(-vP)),0.),2.5);
 #if PEAU==1
  if(k==1)return vec3(1.,.86,.35);if(k==3)return c+vec3(1.,.3,.05)*fr*.4;
  vec3 v=vor(vR*.95+.22*sin(vR.yzx*2.3));float e=v.y-v.x,pu=.80+.20*sin(tps*2.2+vR.y*1.1+v.z*6.);vec3 b=mix(vec3(.13,.085,.09),vec3(.25,.16,.15),v.z)*t*1.05;
  float g=smoothstep(.20,.03,e)*pu;b=mix(b,mix(vec3(.95,.22,.02),vec3(1.,.86,.38),smoothstep(.10,.01,e)),g);return b+vec3(1.,.34,.06)*(smoothstep(.55,.05,e)*.16*pu+fr*.35);
 #elif PEAU==2
  if(k==1)return mix(vec3(.75,.98,1.),vec3(1.),.4);if(k==3)return mix(c,vec3(.85,.96,1.),fr*.6);
  vec3 v=vor(vR*.62+.1*sin(vR.yzx*3.));float e=v.y-v.x;vec3 b=mix(vec3(.42,.72,.90),vec3(.72,.91,1.),v.z)*(.35+.68*t);b=mix(b,vec3(.95,1.,1.),smoothstep(.07,.015,e)*.55);
  b+=vec3(.55,.9,1.)*fr*.75;b=mix(b,vec3(1.),smoothstep(.90,.96,fract(v.z*7.+n.x*.7+n.y*.9))*.35);return b;
 #elif PEAU==3
  if(k==1)return vec3(.80,1.,.35);if(k==3)return c;
  float w=nz(vec3(vR.x*3.2,vR.y*.55,vR.z*3.2)+1.5*nz(vR*.5)),q=abs(fract(w*3.)-.5)*2.;vec3 b=mix(vec3(.20,.13,.085),vec3(.50,.34,.20),smoothstep(.12,.7,q))*t*1.08;
  float m=smoothstep(.50,.66,nz(vR*.9+7.)+n.y*.22);b=mix(b,mix(vec3(.24,.40,.12),vec3(.50,.66,.20),nz(vR*5.))*t,m);float s=smoothstep(.05,.0,q)*smoothstep(.55,.7,nz(vR*.6+3.));return b+vec3(.55,1.,.25)*s*(.55+.35*sin(tps*1.6+vR.y));
 #elif PEAU==4
  if(k==1)return vec3(1.,.97,.80);if(k==3)return c;
  vec3 r=reflect(normalize(vP),n);float s=r.y*.75+r.x*.45+dot(n,L)*.4,l=dot(t,vec3(.33));vec3 b=vec3(.90,.62,.20)*(.30+.72*l);b=mix(b,vec3(1.,.90,.52),smoothstep(.55,.72,s)*.75);b=mix(b,vec3(1.,1.,.92),smoothstep(1.02,1.08,s)*.85);b=mix(b,vec3(.42,.22,.10),smoothstep(-.12,-.34,s)*.6);
  vec3 v=vor(vR*.45+.5*nz(vR*2.));b*=1.-.55*smoothstep(.030,.008,v.y-v.x)*step(.45,v.z);return b;
 #elif PEAU==5
  if(k==1)return vec3(.34,1.,.90);if(k==3)return c;
  float y=vR.y*1.5+.55*sin(vR.x*.9+vR.z*.7)+.8*nz(vR*.35),f=fract(y),i=floor(y),h=fract(sin(i*37.3)*4375.5);vec3 b=mix(vec3(.80,.68,.46),vec3(.93,.84,.63),h)*(.30+.75*t);b*=1.-.10*step(.5,fract(vR.y*9.+vR.x*2.));b*=mix(.42,1.,smoothstep(.0,.13,f)*smoothstep(1.,.93,f));
  float u=smoothstep(.62,.68,nz(vec3(vR.x*.8,i*1.7,vR.z*.8)));vec3 d=vec3(.10,.16,.17)*(.5+t)+vec3(.20,.95,.82)*(.12+.55*smoothstep(.62,.8,nz(vR*2.2+tps*.12)));return mix(b,d,u);
 #elif PEAU==7
  if(k==1)return vec3(1.,.36,.18);if(k==3)return c;
  float a=abs(vR.x),w=fract(vR.y*.42+a*.34+.10*sin(vR.y*3.+a*4.)),q=abs(w-.5),m=step(.5,fract(floor(vR.y*.42+a*.34)*.5+.25))*smoothstep(-.6,.2,vR.z+a*.25);float g=smoothstep(.115,.075,q)*m;vec3 b=mix(c*vec3(.78,.66,.66),vec3(.95,.16,.07)*(.45+.6*t),g);return b+vec3(1.,.22,.06)*(smoothstep(.24,.08,q)*m*.22*(.7+.3*sin(tps*2.4))+fr*.30);
 #else
  if(k==1)return vec3(.62,1.,.90);if(k==3)return mix(c,vec3(.3,.95,.85),fr*.5);
  vec2 q=vec2(atan(vR.x,vR.z)*5.,vR.y*2.6);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float sc=smoothstep(.46,.52,length(g*vec2(1.,.9)+vec2(0.,.12)));float zo=smoothstep(.42,.62,nz(vR*.55+2.));
  vec3 b=mix(vec3(.16,.50,.52),vec3(.38,.74,.68),nz(vR*.8))*(.32+.75*t);b*=1.-.32*sc*zo;vec3 v=vor(vR*1.5);float o=smoothstep(.20,.10,v.x)*step(.62,v.z);return b+vec3(.35,1.,.88)*(o*(.65+.35*sin(tps*2.+v.z*30.))+fr*.45);
 #endif
 }`;
}
