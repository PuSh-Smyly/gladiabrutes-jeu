/* L'affichage des raids. Le déroulement vient de raid.js (R.pas(), un trentième de seconde à la fois) ; ici on le montre :
   un acteur 3D par combattant, les parures et la cape du boss, les zones rouges, les poussières, la caméra et les barres de vie.
   A3D.raid.prepare(R, gladiateurs, avance) charge tout ; .lance(suivi) démarre ; .passe() va au résultat ; .range() libère la scène. */
{
const I=A3D.interne,{T,CL,maille,AMB,RES,INKW,calm}=I,PI=Math.PI,{min,max,abs,sin,cos,hypot,atan2,exp}=Math,SM=Mouvements.smooth,al=(a,b)=>a+Math.random()*(b-a),pioche=l=>l[Math.random()*l.length|0],V=(x,y,z)=>new T.Vector3(x,y,z);
let mR=null,fond=null,R=null,cam=null,th=0,A=new Map,libres={0:[],1:[]},bossA={},boss=null,suivi=()=>{},acc=0,marche=false,ralenti=0,choc=0,tps=0,minuteurs=[],zs=[],chutes=[],tirs=[],ondes=[],eclats=[],P=null,cx=0,cz=0,cd=170,gros=0,fini=0,pops=[],toile=null,ctx2=null,angle=0,recule=1;
const joue=(n,x,o={})=>{if(marche&&window.SON)SON.joue(n,{pan:max(-.7,min(.7,(x||0)/44)),...o})};
const apres=(s,f)=>minuteurs.push({t:s,f});
// ---------- petits effets : poussière, étincelles, éclats, ondes
const NP=420;
const particules=()=>{const g=new T.BufferGeometry(),b=(n,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(NP*k),k));b('position',3);b('c',4);b('s',1);const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:800}},vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;uniform float H;void main(){k=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=c.a>0.?s*H*projectionMatrix[1][1]*.5/gl_Position.w:0.;}',fragmentShader:'varying vec4 k;void main(){float r=length(gl_PointCoord*2.-1.);float a=k.a*smoothstep(1.,.05,r);if(a<.01)discard;gl_FragColor=vec4(k.rgb,a);}'}));o.frustumCulled=false;o.renderOrder=7;const q=Array.from({length:NP},()=>({t:9,d:1}));return{o,q,i:0}};
const COL=new T.Color;
// souffle de n grains en p ; o : v (vitesse), col, s (taille), g (poids), d (durée), a (opacité)
const grains=(p,n,o={})=>{if(!P)return;for(let i=0;i<n;i++){const q=P.q[P.i=(P.i+1)%NP],w=o.v??6,h=Math.random()*PI*2,u=Math.random();q.t=0;q.d=(o.d||.6)*al(.7,1.3);q.p=[p[0]+al(-1,1)*(o.e??.6),p[1]+al(-1,1)*(o.ey??.3),p[2]+al(-1,1)*(o.e??.6)];q.v=[cos(h)*w*u,(o.vy??w*.7)*al(.4,1),sin(h)*w*u];q.g=o.g||0;q.s=(o.s||1.6)*al(.7,1.3);q.gr=o.gr??1.2;q.a=o.a??.6;COL.set(o.col?Array.isArray(o.col)?pioche(o.col):o.col:I.poudre);q.c=[COL.r,COL.g,COL.b]}};
const soufflet=ds=>{const g=P.o.geometry.attributes,c=g.c.array,p=g.position.array,s=g.s.array;P.q.forEach((q,i)=>{q.t+=ds;const u=q.t/q.d;if(u>=1){c[i*4+3]=0;return}q.v[1]-=q.g*ds;for(let j=0;j<3;j++){q.p[j]+=q.v[j]*ds;p[i*3+j]=q.p[j];c[i*4+j]=q.c[j]}if(q.p[1]<.2&&q.g){q.p[1]=.2;q.v[1]*=-.3}c[i*4+3]=q.a*(1-u);s[i]=q.s*(1+u*q.gr)});g.c.needsUpdate=g.position.needsUpdate=g.s.needsUpdate=true};
const PLAN=new T.PlaneGeometry(2,2),plat=(fs,u,ordre=1)=>{const o=new T.Mesh(PLAN,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;'+fs}));o.rotation.x=-PI/2;o.renderOrder=ordre;return o};
const eclat=(p,g)=>{let e=eclats.find(x=>x.t>.2);if(!e){if(eclats.length>9)return;const o=new T.Mesh(PLAN,LUMIERE.eclat());o.frustumCulled=false;o.renderOrder=9;mR.add(o);eclats.push(e={o})}e.t=0;e.g=g;e.o.position.set(...p);e.o.material.uniforms.r.value=al(0,6)};
const onde=(x,z,R_,col,d=.55)=>{const o=plat('uniform float k;uniform vec3 c;void main(){float r=length(u),q=sqrt(k);float a=smoothstep(q-.28,q-.02,r)*smoothstep(q,q-.03,r);gl_FragColor=vec4(mix(c,vec3(1.),.35),a*(1.-k)*.95);}',{k:{value:0},c:{value:new T.Color(col)}},3);o.position.set(x,.25,z);o.scale.set(R_,R_,1);mR.add(o);ondes.push({o,t:0,d})};
// ---------- la cape du boss : une étoffe accrochée aux épaules
class Cape{constructor(F,col,bord){this.F=F;const n=this.n=9,m=this.m=11;this.p=[];this.q=[];for(let i=0;i<n*m;i++){this.p.push(V(0,0,0));this.q.push(V(0,0,0))}const g=this.g=new T.BufferGeometry(),N=n*m,a=(k,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(N*s),s));a('position',3);a('normal',3);a('col',3);a('mt',1);g.attributes.mt.array.fill(12);const c=g.attributes.col,C=new T.Color(col),B=new T.Color(bord);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const b=i===0||i===n-1||j>=m-2,q=b?B:C,l=b?1:.82+.18*((i%2)?1:.6);c.setXYZ(j*n+i,q.r*l,q.g*l,q.b*l)}
  const ix=[];for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}g.setIndex(ix);this.o=new T.Mesh(g,I.armeM);this.o.userData.omb=LUMIERE.ombM;this.o.frustumCulled=false;this.neuf=true}
 // attache i (0 à n-1) dans l'arène
 bas(i){const F=this.F,J=F.S.J,k=F.S.k,u=i/(this.n-1)*2-1,x=u*J.shL[0]*.92,y=J.shL[1]+(1.0-.35*u*u)*k,z=(-1.25-.35*(1-u*u))*k;return V(x,y,z).applyMatrix4(F.osM(4)).applyMatrix4(F.root.matrix)}
 pas(ds){const{n,m,p,q,F}=this,e=F.root.scale.x*F.S.k,H=1.02*e,L=1.0*e;F.root.updateMatrix();const at=[];for(let i=0;i<n;i++)at.push(this.bas(i));const yaw=F.root.rotation.y,dos=V(-sin(yaw),0,-cos(yaw)),cote=V(cos(yaw),0,-sin(yaw)),ct=F.pt([F.inf.bassin[0],0,F.inf.bassin[2]]);
  if(this.neuf){for(let j=0;j<m;j++)for(let i=0;i<n;i++){p[j*n+i].copy(at[i]).addScaledVector(dos,j*.35*e).add(V(0,-j*H*.9,0));q[j*n+i].copy(p[j*n+i])}this.neuf=false}
  const s=max(1,min(4,Math.round(ds/.012))),d=ds/s,t=V(0,0,0);for(let z=0;z<s;z++){for(let j=1;j<m;j++)for(let i=0;i<n;i++){const a=p[j*n+i],b=q[j*n+i],x=a.x,y=a.y,w=a.z,f=exp(-d*2.6);const v=9*sin(tps*2.1+i*.7+j*.5)*(j/m);a.x+=(a.x-b.x)*f+dos.x*v*d*d*3;a.y+=(a.y-b.y)*f-88*d*d;a.z+=(a.z-b.z)*f+dos.z*v*d*d*3;b.set(x,y,w)}
   for(let k=0;k<5;k++){for(let i=0;i<n;i++)p[i].copy(at[i]);const tire=(a,b,l,fa)=>{t.copy(b).sub(a);const D=t.length()||1e-3,g=(D-l)/D;if(fa)b.addScaledVector(t,-g);else{a.addScaledVector(t,g*.5);b.addScaledVector(t,-g*.5)}};for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i;if(j<m-1)tire(p[a],p[a+n],H,j===0);if(i<n-1&&j)tire(p[a],p[a+1],L*(.60+.075*j),0)}
    // elle reste derrière lui et ne traverse pas le sol
    for(let j=1;j<m;j++)for(let i=0;i<n;i++){const a=p[j*n+i],h=(a.x-ct[0])*dos.x+(a.z-ct[2])*dos.z,mi=(1.25+.10*j)*e;if(h<mi){a.x+=dos.x*(mi-h);a.z+=dos.z*(mi-h)}if(a.y<.3)a.y=.3}}}
  const P_=this.g.attributes.position;for(let i=0;i<n*m;i++)P_.setXYZ(i,p[i].x,p[i].y,p[i].z);P_.needsUpdate=true;this.g.computeVertexNormals()}}
// ---------- le boss : corps détaillé, peau, parure, cape, arme à ses couleurs
const M4=new T.Matrix4,Q1=new T.Quaternion,Q2=new T.Quaternion,E1=V(0,0,0),E2=V(0,0,0),PP=V(0,0,0),MB=new T.Matrix4;
const faitBoss=(id,monde)=>{const B=RAID.BOSS[id],F=I.nouveau(monde,false,{sex:B.look.sex});F.libre=true;F.allure(B.look);if(B.peau)F.peau(PEAUNUM[B.peau]);F.U.lueur.value.set(B.col);F.root.scale.setScalar(B.taille);
 F.osM=b=>{const m=F.brut().MM,o=b*12;return MB.set(m[o],m[o+1],m[o+2],m[o+3],m[o+4],m[o+5],m[o+6],m[o+7],m[o+8],m[o+9],m[o+10],m[o+11],0,0,0,1)};
 const at=PARURESBOSS[B.parure].map(([o,ou])=>{const m=maille(ARMES3D.objet(o).g);if(ou==='tete')F.tetiere.add(m);else{m.matrixAutoUpdate=false;F.root.add(m)}return{m,ou}});
 F.parure=()=>{const J=F.S.J,k=F.S.k;for(const{m,ou}of at){if(ou==='tete')continue;if(ou==='dos'){F.osM(4).decompose(E1,Q1,E2);PP.set(...J.neck).applyMatrix4(F.osM(4));m.matrix.compose(PP,Q1,E2.setScalar(k*(J.shL[0]/2.38)))}else{const d=ou==='epD',j=J[d?'shR':'shL'];F.osM(d?9:8).decompose(E1,Q1,E2);PP.set(...j);const p2=PP.clone();F.osM(d?24:17).decompose(E1,Q2,E2);p2.applyMatrix4(F.osM(d?24:17));Q1.slerp(Q2,.42);m.matrix.compose(p2,Q1,E2.set(d?-k:k,k,k))}m.matrixWorldNeedsUpdate=true}};
 const av=F.avance;F.avance=ds=>{av(ds);F.parure();if(F.cape&&ds>0)F.cape.pas(ds)};
 const po=F.porte;F.porte=k=>{const neuf=k!==F.arme;po(k);if(k&&neuf){F.main.clear();F.main.add(maille(ARMEDE(id,k)))}return F};
 if(B.cape){F.cape=new Cape(F,B.cape,B.col);monde.add(F.cape.o)}F.porte(B.arme);F.bossId=id;return F};
// ---------- animaux : version légère des modèles de betes3d.js
const bete=(k,i)=>{const an=BETES3D.cree(k,{leger:1,robe:i}),r=new T.Group(),L=an.al;r.add(an.o);const o=new T.Mesh(new T.CircleGeometry(1,24),I.OMBRE);o.rotation.x=-PI/2;o.position.y=.05;o.scale.set(L.l*1.5,L.av*.92,1);r.add(o);return{root:r,an3:an,bete:k,haut:L.h}};
// ---------- acteurs
const cercle=camp=>{const o=plat('uniform vec3 c;void main(){float r=length(u);float a=smoothstep(1.,.93,r)*smoothstep(.70,.80,r)*.75+.16*smoothstep(1.,.2,r);gl_FragColor=vec4(c,a);}',{c:{value:new T.Color(camp?'#ff4b3a':'#ffe08a')}},1);o.position.y=.08;return o};
const prends=sex=>{const F=libres[sex].pop()||(()=>{const F=I.nouveau(mR,false,{bas:1,sex});F.libre=true;return F})();F.root.visible=true;return F};
const habille=(F,look,sk,cos)=>{F.equipe(sk).allure(look).orne(cos);F.capes(true);F.porte('');F.fiole('');F.etoiles(false);F.y0=0;F.court=0;F.force='';F.jus=0;F.A.vise=null;F.A.file=[];F.A.jouer('garde',true);F.A.t=Math.random()*3};
const rends=a=>{if(!a)return;if(a.bete){mR.remove(a.root);a.an3.jette();return}if(a.bossId){a.root.visible=false;if(a.cape)a.cape.o.visible=false;return}a.range();a.capes(false);a.root.visible=false;a.reserve||libres[a.st.sex].push(a)};
const troupes=[];// ennemis préparés d'avance : [acteur, élite]
const souffle=()=>new Promise(r=>setTimeout(r,0));
// ---------- préparation
const prepare=async(r,avance=()=>{})=>{await I.leger();init();range();R=r;const H=R.U.slice(),looks=R.troupe,tot=H.length+looks.length+2;let n=0;const pas=async()=>{avance(++n/tot);await souffle()};
 await Promise.all([BETES3D.charge(H.map(u=>u.pet)),...H.filter(u=>!u.pet).map(u=>I.prep(u.g.look).catch(()=>{})),I.prep(R.B.look).catch(()=>{}),...looks.map(l=>I.prep(l.look).catch(()=>{}))]);
 for(const u of H){let a;if(u.pet){a=bete(u.pet,u.j);a.root.scale.setScalar(u.ech*.84);mR.add(a.root)}else{a=prends(u.g.look.sex?1:0);habille(a,u.g.look,u.g.sk,u.g.cos);a.porte(u.w)}a.an??=(()=>{const c=cercle(0);a.root.add(c);return c})();a.an.material.uniforms.c.value.set('#ffe08a');a.an.scale.setScalar(u.pet?2.6:3.6);if(u.pet)a.an.visible=true;A.set(u.id,a);a.p=a.q=[u.x,u.z,u.h];place(u,a,1);await pas()}
 for(const l of looks){const a=prends(l.look.sex?1:0);habille(a,l.look,[]);a.reserve=true;a.root.scale.setScalar(l.elite?1.14:1);a.an??=(()=>{const c=cercle(1);a.root.add(c);return c})();a.an.material.uniforms.c.value.set('#ff4b3a');a.an.scale.setScalar(l.elite?4.4:3.4);a.root.visible=false;troupes.push({a,elite:!!l.elite,l:1,i:l.i});await pas()}
 const id=R.B.id;boss=bossA[id]||=faitBoss(id,mR);for(const k in bossA){bossA[k].root.visible=false;if(bossA[k].cape)bossA[k].cape.o.visible=false}await pas();
 cx=-8;cz=6;cd=150;gros=0;fini=0;angle=0;recule=1;acc=0;ralenti=0;choc=0;await pas()};
const init=()=>{if(mR)return;mR=new T.Group();I.scene.add(mR);P=particules();mR.add(P.o);fond=new T.Mesh(new T.CircleGeometry(150,40),new T.MeshBasicMaterial({color:'#fff'}));fond.rotation.x=-PI/2;fond.position.y=-.5;I.scene.add(fond);fond.visible=false;fond.userData.flou=1;cam=new T.PerspectiveCamera(26,1,2,1300);
 // les parures ont besoin d'une première image pour préparer leurs shaders
};
const range=()=>{marche=false;for(const a of A.values())rends(a);A=new Map;for(const x of troupes){x.a.reserve=false;if(x.l)rends(x.a)}troupes.length=0;for(const l of[zs,chutes,tirs,ondes])while(l.length){const x=l.pop();mR.remove(x.o);if(x.jette)x.o.material?.dispose()}minuteurs=[];pops=[];I.balaye();for(const q of P?.q||[])q.t=9;if(boss){boss.root.visible=false;if(boss.cape)boss.cape.o.visible=false}R=null};
const acteurDe=u=>{let a=A.get(u.id);if(a)return a;if(u.boss){a=boss;a.root.visible=true;if(a.cape){a.cape.o.visible=true;a.cape.neuf=true}a.equipe([]);a.y0=0;a.force='';a.court=0;a.jus=0;a.mortT=0;a.A.jouer('garde',true);a.porte(u.w)}
 else{const l=troupes.filter(x=>x.l&&x.elite===!!u.elite);let x=l.find(x=>x.i===u.g.num)||l[0]||troupes.find(x=>x.l);if(!x){// tout le monde est pris : on reprend le plus ancien couché
   let b=null;for(const[id,o]of A)if(o.reserve&&o.mortT>.4&&(!b||o.mortT>b[1].mortT))b=[id,o];if(!b)return null;A.delete(b[0]);x=troupes.find(q=>q.a===b[1])}
  x.l=0;a=x.a;a.root.visible=true;a.equipe(u.g.sk);a.y0=0;a.mortT=0;a.force='';a.court=0;a.jus=0;a.A.jouer('garde',true);a.porte(u.w);a.an.visible=true}
 a.mortT=0;A.set(u.id,a);a.p=a.q=[u.x,u.z,u.h];return a};
const place=(u,a,k)=>{const x=a.p[0]+(a.q[0]-a.p[0])*k,z=a.p[1]+(a.q[1]-a.p[1])*k;let d=((a.q[2]-a.p[2]+PI*3)%(PI*2)+PI*2)%(PI*2)-PI;const h=a.p[2]+d*k;if(a.bete){a.root.position.set(x,0,z);a.root.rotation.y=h}else{a.x0=x;a.z0=z;a.cap=h}};
const ptDe=(u,y=.62)=>{const a=A.get(u.id);if(!a)return[u.x,8,u.z];if(a.bete)return[a.root.position.x,a.haut*.5*u.ech,a.root.position.z];const i=a.inf;return a.pt([i.bassin[0]+(i.tete[0]-i.bassin[0])*y,i.bassin[1]+(i.tete[1]-i.bassin[1])*y,i.bassin[2]+(i.tete[2]-i.bassin[2])*y+1.2])};
const tete=u=>{const a=A.get(u.id);if(!a)return[u.x,18*u.k,u.z];if(a.bete)return[a.root.position.x,(a.haut+1.5)*u.ech,a.root.position.z];return a.pt([a.inf.tete[0],a.inf.tete[1]+3.4*a.S.k,a.inf.tete[2]])};
const pop=(u,t,c='#fff',g=1)=>{if(pops.length>26)pops.shift();const p=tete(u),b=u.boss&&/^-/.test(t);pops.push({p:b?[p[0]+al(-7,7),p[1]-al(3,17),p[2]]:[p[0]+al(-1.5,1.5),p[1]-2,p[2]],t:0,x:t,c,g})};
const RC=['#d9c29a','#7fd0ff','#ffd257'];
// ---------- ce qui arrive, image par image
const vus={};
const quand={
 vague(x){suivi('vague',x)},repos(x){suivi('repos',x);joue('ouais',0,{vol:.9});I.AR?.clameur(1);for(const u of R.U)if(!u.s&&!u.pet&&u.hp>0)apres(al(.5,1.1),()=>{const a=A.get(u.id);if(a&&u.hp>0&&!a.court&&a.A.nom==='garde'){a.A.jouer(pioche(['victoire','biceps']));apres(1.1,()=>{if(/victoire|biceps/.test(a.A.nom))a.A.jouer('garde')})}})},
 entre({u}){const a=acteurDe(u);if(!a)return;a.vol=u.boss?.8:.4;a.volT=a.vol;a.y0=99;if(!u.boss)apres(.4,()=>{grains([u.x,.4,u.z],5,{v:9,s:2.4});joue('appel',u.x)});if(u.boss){gros=1;apres(.8,()=>{choc=1.6;onde(u.x,u.z,40,R.B.col,.9);grains([u.x,1,u.z],34,{v:30,vy:12,s:4,e:4,d:1.1});joue('chute',u.x,{vitesse:.7});joue('marteau',u.x,{vitesse:.7})});joue('sacre',0,{vol:.6});I.AR?.clameur(1.2)}},
 frappe({u,v,clip,ry,av,b,contre}){const a=A.get(u.id);if(!a||a.bete)return;a.A.rythme=ry;a.court=0;a.A.jouer(clip);if(abs(av)>.4)a.A.depl(av,b);const dy=(v.k*(v.pet?.45:1)-u.k)*14/u.k;a.A.vise=[['ayR',max(-.42,min(.4,dy*.045))],['wy',max(-.6,min(.5,dy*.05))]];a.vers=v;if(contre)pop(u,'Contre !','#ffd257',.8)},
 bond({u}){const a=A.get(u.id);if(a?.an3){a.an3.joue(u.P.lourd?'patte':'mord');if(marche&&Math.random()<.35)SON.criBete(u.pet,{pan:u.x/50,vol:.6})}},
 defend({u,p}){pop(u,'Défend !','#ffd257',.85);A.get(p.id)?.an3?.joue('esquive')},
 rugit({u}){const a=A.get(u.id);a?.an3?.joue('rugit');joue('rugit',u.x);onde(u.x,u.z,34,'#ffd257',.8);pop(u,'Rugissement !','#ffd257',1.1);choc=max(choc,.8);I.AR?.clameur(1)},
 venin({v}){pop(v,'Empoisonné','#9be35a',.8);const a=A.get(v.id);if(a&&!a.bete)a.teinte('#6fbf3a',.45,.8);grains(ptDe(v),6,{v:4,vy:7,s:1,d:.7,col:'#8fd84a',a:.8})},
 geste({u,clip,ry,fin,cri,arrivee}){const a=A.get(u.id);if(!a||a.bete)return;a.court=0;if(ry){a.A.rythme=ry;a.A.jouer(clip);apres(CL[clip].impact/ry,()=>a.A.rythme=1)}else a.A.jouer(clip);if(fin)apres(fin,()=>{if(a.A.nom===clip)a.A.jouer('garde')});
  if(cri){joue('cri_'+(u.g.look.sex?'f':'h'),u.x,{vitesse:u.boss?.7:1});onde(u.x,u.z,u.boss?34:20,u.boss?R.B.col:'#ffe9a8',.7);if(!u.boss)pop(u,'RAAAH !','#ffe14d');choc=max(choc,.7)}if(arrivee){joue('cri_'+(u.g.look.sex?'f':'h'),u.x,{vitesse:.7});choc=1;onde(u.x,u.z,30,R.B.col,.8);apres(1.5,()=>gros=0)}},
 ruee({u,d,T:t}){const a=A.get(u.id);a.force='charge';apres(d+t+.1,()=>{a.force='';});apres(d,()=>{joue('elan_lourd',u.x,{vitesse:.8});a.rush=1});apres(d+t,()=>a.rush=0)},
 pouvoir({u,n}){pop(u,n,R.B.col,1.25);suivi('pouvoir',n);joue('rage',u.x,{vitesse:.8})},
 furie({u}){const a=A.get(u.id);a.jus=1;suivi('furie');joue('rage',u.x);I.AR?.clameur(1)},
 rate({u,v,mot,w}){const a=A.get(v.id);pop(v,mot==='Bloqué'?'Bloqué':'Raté','#cfe8e2',.75);if(a?.an3&&!v.act)a.an3.joue('esquive');if(!a||a.bete)return;if(mot==='Bloqué'){SON.pare&&marche&&SON.pare({a:u.w,d:v.w,bloc:true,pan:v.x/50});eclat(ptDe(v,.7),1.1*v.ech)}else joue('esquive',v.x);if(!v.act&&(a.A.nom==='garde'||a.court)){a.court=0;a.A.jouer(mot==='Bloqué'?'parade':pioche(['esquiveG','esquiveD','esquiveBas']))}},
 mal({v,d,u,crit,lourd,coupe,clip,w,tir,libre,doux}){const a=A.get(v.id);if(doux){pop(v,'-'+d,doux==='venin'?'#9be35a':'#ff8a8a',.7);if(a)(a.an3||a).teinte(doux==='venin'?'#6fbf3a':'#c0302a',.4,.6);return}
  pop(v,'-'+d,crit?'#ffe14d':v.s?'#fff':'#ffb0a0',crit?1.25:v.s?1:.85);if(!a)return;const p=ptDe(v,.7);if(w!==undefined&&clip!=='x'||tir){eclat(p,(crit?1.9:lourd?1.6:1.15)*(v.boss?1.15:1));grains(p,crit?8:4,{v:14,vy:9,g:40,s:.55,d:.4,a:.95,gr:0,col:v.boss?R.B.col:['#fff0b0','#ffc04a']})}
  if(marche&&window.SON&&u){const f=A.get(u.id);u.pet?SON.bete({k:u.pet,d:a.bete?null:a,crit,ko:v.boss&&v.hp<=0,pan:v.x/50}):SON.choc({a:f,d:a.bete?null:a,arme:w,geste:(clip||'').split('.').pop(),crit,ko:v.hp<=0,pan:v.x/50})}
  if(a.bete){if(v.hp>0){a.an3.teinte('#ffffff',.45,.14);if(!v.act)a.an3.joue('touche')}return}if(v.hp<=0)return;if(v.boss){a.teinte('#ffffff',.28,.14);return}a.teinte('#ffffff',.38,.14);if(libre||coupe){a.court=0;const q=CL[clip];a.A.jouer({face:'toucheFace',droite:'toucheD',gauche:'toucheG',menton:'toucheMenton',ventre:'toucheVentre',jambes:'toucheVentre'}[q?.recu]||pioche(['toucheFace','toucheVentre']));a.A.t=.03;if(v.pas.length)a.A.depl(-(lourd?5:crit?3.6:1.7)/v.k,.36)}
  if(lourd||crit)choc=max(choc,.32)},
 ko({v}){const a=A.get(v.id);if(!a)return;a.mortT=.001;if(a.bete){a.an3.joue('mort');SON.criBete&&marche&&SON.criBete(v.pet,{pan:v.x/50,vol:.6,vitesse:.8});if(a.an)a.an.visible=false;return}if(a.arme)a.lacher([al(-9,9),al(16,26),al(-9,9)],[al(-6,6),4,al(5,9)]);a.court=0;a.force='';a.jus=0;a.A.rythme=1;a.A.jouer(pioche(['koDos','koDos','koVentre']));a.etoiles(false);if(a.an)a.an.visible=false;
  if(v.boss){ralenti=1.6;gros=1;apres(2.6,()=>gros=0);choc=1.2;onde(v.x,v.z,46,R.B.col,1);grains(ptDe(v),60,{v:26,vy:24,g:30,s:1.3,d:1.4,a:1,gr:0,col:[R.B.col,'#ffffff']});joue('miracle',v.x);I.AR?.clameur(1.4)}else if(!v.s){suivi('perte',v);joue('depit',v.x,{vol:.5});ralenti=max(ralenti,.25)}},
 sonne({v}){const a=A.get(v.id);if(!a||a.bete)return;a.etoiles(true);joue('sonne',v.x);if(!v.boss&&!v.act)pop(v,'Sonné','#ffe14d',.8)},reveil({v}){A.get(v.id)?.etoiles?.(false)},
 miracle({v}){const a=A.get(v.id);if(!a||a.bete)return;a.A.jouer('koDos');apres(1.0,()=>{a.halo('#ffd257');a.teinte('#ffe08a',.5,2.2);joue('miracle',v.x);a.A.jouer('releveDos')});pop(v,'Miraculé !','#ffd257',1.2)},
 soin({v,d}){if(d>0)pop(v,'+'+d,'#9be38a',.85);const p=ptDe(v);grains(p,5,{v:3,vy:8,s:.9,d:.8,col:'#a8f08a',a:.8,gr:.2})},
 cap({u,k}){const s=CAPAS[k];if(!s)return;const n=u.id+k;vus[n]=(vus[n]||0)+1;A.get(u.id)?.halo?.(RC[s.rar]);if(vus[n]<2&&!u.s){pop(u,s.n,RC[s.rar],.85);joue('don'+s.rar,u.x,{vol:.6})}},
 boit({u,k,d}){const a=A.get(u.id);if(!a||a.bete)return;a.court=0;a.A.jouer('boire');a.fiole(k);joue('boit',u.x,{retard:.25});apres(1.2,()=>{a.fiole('');if(d>0)pop(u,'+'+d,'#9be38a');else a.teinte('#ff5a3c',.4,4)})},
 sable({u,v}){const p=ptDe(v,.95);grains(p,12,{v:8,s:1.2,col:'#f0cf8c',a:.9});pop(v,'Aveuglé','#f0cf8c',.8);joue('jet_sable',u.x)},
 sort({u,w}){const a=A.get(u.id);if(!a||a.bete)return;a.court=0;a.A.jouer(Gestes.TEN[ARMES[w].tenue].id+'.sort');apres(.2,()=>{if(u.hp>0&&A.get(u.id)===a){a.porte(w);SON.sort&&marche&&SON.sort(w,u.x/50)}})},
 lache({u,w}){const a=A.get(u.id);if(a?.lacher)a.lacher([al(-10,10),26,al(-10,10)],[al(-6,6),5,8])},arme({u,w}){A.get(u.id)?.porte?.(w)},
 tir({u,v,w,d,foule}){const N={shuriken:'o:shuriken',couteaux:'couteaux',javelots:'javelots',hachettes:'hachettes',fronde:'o:pierre',amphore:'amphore',filet:'o:filetOuvert'}[w]||'couteaux',g=N.startsWith('o:')?ARMES3D.objet(N.slice(2)).g:ARMES3D.arme(N).g,o=new T.Group(),c=maille(g);if(w!=='filet'&&!N.startsWith('o:'))c.position.y=-ARMES3D.arme(N).i.L*.45;o.add(c);if(w==='filet')o.scale.setScalar(.3);const a=u&&A.get(u.id);let p=foule?[v.x-16,34,v.z-44]:a&&a.inf.arme?a.pt(a.inf.arme.P):ptDe(u,.9);mR.add(o);tirs.push({o,p,v,w,d:max(.1,d),t:0,arc:foule?6:{amphore:5,filet:4,fronde:1.5}[w]??1.2});joue(w==='hachettes'||w==='fronde'?'tournoie':'jet',p[0])},
 zone({z}){const l=!!z.L,o=plat(l?'uniform float k;uniform vec3 c;void main(){float y=u.y*.5+.5,e=max(abs(u.x),abs(u.y));float b=smoothstep(.90,.94,abs(u.x))+smoothstep(.975,.985,abs(u.y));float f=step(y,k);float ch=step(.5,fract(y*7.-abs(u.x)*.55-k*2.));gl_FragColor=vec4(c,min(.92,b*.85+.16+f*.30+ch*.13));}':'uniform float k;uniform vec3 c;void main(){float r=length(u);if(r>1.)discard;float b=smoothstep(.90,.95,r);float f=smoothstep(k,k-.05,r);float a=atan(u.y,u.x);float d=step(.5,fract(a*3.8197+k*1.2))*smoothstep(.74,.78,r)*smoothstep(.86,.83,r);gl_FragColor=vec4(c,min(.92,b*.9+.15+f*.34+d*.35));}',{k:{value:0},c:{value:new T.Color('#ff2b1c')}},2);
  if(l){o.rotation.set(-PI/2,0,z.h+PI);o.position.set(z.x+sin(z.h)*z.L/2,.14,z.z+cos(z.h)*z.L/2);o.scale.set(z.R,z.L/2,1)}else{o.position.set(z.x,.14,z.z);o.scale.set(z.R,z.R,1)}mR.add(o);const s={o,z,t:0,jette:1};zs.push(s);
  if(z.chute){const n=R.B.chute,c=maille(ARMES3D.objet(n).g),g=new T.Group();g.add(c);g.scale.setScalar(.92);g.position.set(z.x,-99,z.z);g.rotation.y=al(0,6);if(n!=='racine'){c.rotation.z=al(-.12,.12)}mR.add(g);chutes.push({o:g,n,d:z.d,t:0})}},
 eclate({z}){const i=zs.findIndex(s=>s.z===z);if(i>=0){mR.remove(zs[i].o);zs[i].o.material.dispose();zs.splice(i,1)}if(z.L){grains([z.x+sin(z.h)*z.L*.5,1,z.z+cos(z.h)*z.L*.5],16,{v:14,s:3,e:z.L*.3});return}
  const c=R.B.col;onde(z.x,z.z,z.R*1.5,c);choc=max(choc,z.R>12?1.1:.5);grains([z.x,1,z.z],z.R>12?26:9,{v:z.R*2,vy:10,s:3.4,e:z.R*.4,d:.9,a:.6});grains([z.x,1.5,z.z],z.R>12?26:10,{v:z.R*2.2,vy:26,g:60,s:.9,d:.8,a:1,gr:0,col:[c,'#ffffff']});
  joue({glace:'fer_fer',volcan:'marteau',ponton:'enclume',canyon:'pierre',jardins:'bois_lourd',cirque:'enclume',fosse:'marteau'}[R.B.id],z.x,{vitesse:z.R>12?.7:.85});if(z.R>12)joue('chute',z.x);I.AR?.clameur(.7)},
 annule({z}){const i=zs.findIndex(s=>s.z===z);if(i>=0){mR.remove(zs[i].o);zs.splice(i,1)}},
 fin({gagne}){fini=.001;ralenti=1.2;I.AR?.clameur(gagne?1.6:.6);apres(gagne?1.5:.7,()=>{for(const u of R.U)if(u.hp>0){const a=A.get(u.id);if(a?.an3)a.an3.joue('rugit');if(a&&!a.bete){a.force='';a.court=0;a.etoiles(false);a.A.jouer(pioche(['victoire','biceps']))}}});apres(gagne?2.6:1.9,()=>suivi('fin',{gagne}))}};
// ---------- une image
const image=(dt,w,h)=>{const S=I.R,a_=w/h;tps+=dt;AMB.value.set(1,1,1);if(!R||!mR.visible)return;RES.value.set(w,h);
 if(ralenti>0)ralenti-=dt;const ds=marche?dt*A3D.speed*(ralenti>0?.35:1):0;
 if(marche){for(const m of[...minuteurs]){m.t-=ds;if(m.t<=0){minuteurs.splice(minuteurs.indexOf(m),1);m.f()}}acc+=ds;let n=0;while(acc>=RAID.PAS&&n++<12){acc-=RAID.PAS;if(!R.fini){const ev=R.pas();for(const u of R.U){const a=A.get(u.id);if(a){a.p=a.q;a.q=[u.x,u.z,u.h]}}for(const x of ev)quand[x.e]?.(x)}}}
 const kk=min(1,acc/RAID.PAS);
 for(const u of R.U){const a=A.get(u.id);if(!a)continue;place(u,a,R.fini?1:kk);
  if(a.bete){a.an3.vit=u.hp>0&&!R.fini?min(1,u.run/14):0;a.an3.avance(ds);continue}
  // course, arrêt, geste imposé
  const vit=u.hp>0&&!R.fini?u.run:0,A_=a.A;let rate=1;if(a.force&&u.hp>0){if(A_.nom!==a.force)A_.jouer(a.force);rate=a.rush?1.5:1.15;if(ds&&Math.random()<ds*30)grains([a.x0,.4,a.z0],2,{v:7,s:2.4})}
  else if(vit>0&&(A_.nom==='garde'||A_.nom==='course'||/^(biceps|victoire)$/.test(A_.nom))){if(A_.nom!=='course')A_.jouer('course');a.court=1;rate=max(.55,min(1.35,vit/(38.5*u.k)));a.poud=(a.poud||0)+ds;if(a.poud>.22){a.poud=0;grains([a.x0,.3,a.z0],1,{v:2,vy:2,s:1.7*u.ech,d:.45,a:.45})}}
  else if(A_.nom==='course'||A_.nom==='charge')A_.jouer('garde');
  if(a.volT>0){a.volT-=ds;const q=max(0,a.volT/a.vol);a.y0=(u.boss?95:15)*q*(u.boss?1:q)}
  if(a.mortT){a.mortT+=ds;if(u.s&&!u.boss&&a.mortT>1.7){a.y0=-(a.mortT-1.7)*3.4;if(a.mortT>3){a.root.visible=false;A.delete(u.id);a.y0=0;const x=troupes.find(q=>q.a===a);if(x)x.l=1;continue}}}
  if(a.vers&&A_.nom.includes('.')&&a.vers.hp>0)a.cib=ptDe(a.vers,.75);else a.cib=null;
  const e=ds*rate,n=max(1,Math.ceil(e/.034));for(let i=0;i<n;i++){a.avance(e/n||0);if(ds)I.ouie(a);if(A_.evt.includes('sol')&&ds){const b=a.pt(a.inf.bassin);grains([b[0],.6,b[2]],u.boss?18:5,{v:9*u.ech,s:2.6*u.ech,d:.7});joue('chute',b[0],{vol:.7});if(u.boss)choc=1}}
  a.U.tps.value=tps;
  // le boss en furie fume de sa couleur
  if(u.boss&&u.hp>0&&ds){const f=a.jus?26:7;if(Math.random()<ds*f){const p=a.pt([al(-2.6,2.6),al(2,14)*a.S.k,al(-1.5,1.5)]);grains(p,1,{v:1.5,vy:a.jus?11:5,s:a.jus?1.7:1.0,d:1,col:[R.B.col,'#ffffff'],a:.75,gr:-.6})}}}
 // projectiles
 for(const x of[...tirs]){x.t+=ds;const u=x.t/x.d,g=ptDe(x.v,.7);if(u>=1){if(x.w==='filet'&&x.v.hp>0&&x.t<x.d+1){x.o.position.set(g[0],1,g[2]);x.o.scale.setScalar(1);x.o.rotation.set(0,0,0);continue}mR.remove(x.o);tirs.splice(tirs.indexOf(x),1);if(x.w==='amphore'){grains(g,10,{v:14,vy:12,g:60,s:.9,col:'#bd5a30',a:1,gr:0});joue('amphore',g[0])}continue}
  const p=[0,1,2].map(j=>x.p[j]+(g[j]-x.p[j])*u);p[1]+=sin(PI*u)*x.arc;x.o.position.set(...p);if(x.w==='javelots'){const d=V(g[0]-x.p[0],g[1]-x.p[1]+cos(PI*u)*PI*x.arc,g[2]-x.p[2]).normalize();x.o.quaternion.setFromUnitVectors(V(0,1,0),d)}else if(x.w==='filet'){x.o.scale.setScalar(.3+.7*u);x.o.rotation.set(1.1,x.t*4,0)}else x.o.rotation.set(0,atan2(g[0]-x.p[0],g[2]-x.p[2])-PI/2,-x.t*(x.w==='amphore'?10:24))}
 for(const s of zs){s.t+=ds;s.o.material.uniforms.k.value=min(1,s.t/s.z.d)}
 for(const c of[...chutes]){c.t+=ds;const q=c.t-c.d;if(c.n==='racine'){c.o.position.y=q<-.12?-20:q<.12?-14+14*SM(-.12,.12,q):q>1.3?-(q-1.3)*22:0}else c.o.position.y=q<0?q<-.42?-99:80*(q/-.42):q>1.2?-(q-1.2)*14:0;if(q>2.2){mR.remove(c.o);chutes.splice(chutes.indexOf(c),1)}}
 for(const o of[...ondes]){o.t+=ds||dt;const k=o.t/o.d;o.o.material.uniforms.k.value=min(1,k);if(k>=1){mR.remove(o.o);o.o.material.dispose();ondes.splice(ondes.indexOf(o),1)}}
 for(const e of eclats){e.t+=ds;const k=e.t/.2;e.o.visible=k<1;if(k<1){const z=(1.2+1.5*Math.sqrt(k))*e.g;e.o.scale.set(z,z,z);e.o.material.uniforms.k.value=k}}
 soufflet(ds);I.chute(ds);choc*=exp(-dt*7);
 // ---------- caméra : elle cadre tout le monde, et vient saluer le boss
 const L=R.U.filter(u=>u.hp>0&&abs(u.x)<42&&u.z>-34);th=.86*(1-SM(.72,1.25,a_));mR.rotation.y=th;const ct=cos(th),st=sin(th);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const u of L){const X=u.x*ct+u.z*st,Z=u.z*ct-u.x*st;x0=min(x0,X-4*u.k);x1=max(x1,X+4*u.k);z0=min(z0,Z);z1=max(z1,Z)}if(!L.length){x0=-20;x1=20;z0=-8;z1=8}
 const tg=Math.tan(13*PI/180),pi=.36+.15*th;let gx=(x0+x1)/2,gz=(z0+z1)/2,gd=max(((x1-x0)/2+2.5)/(tg*a_)+(z1-gz)*.6,((z1-z0)*sin(pi)+30)/(2*tg)*1.02,84);gd=min(gd,230);let gy=13;gz-=9*th;gd*=.94;
 const ub=R.U.find(u=>u.boss);if(gros&&ub){gx=ub.x*ct+ub.z*st;gz=ub.z*ct-ub.x*st;gd=max(72,17/(tg*min(1,a_)))*ub.ech/1.5*1.25;gy=13}if(fini&&!gros){angle+=dt*.10;gd*=.86}else angle*=exp(-dt*2);
 const e=calm?1:1-exp(-dt*(gros?3.2:2.1));cx+=(gx-cx)*e;cz+=(gz-cz)*e;cd+=(gd-cd)*e;cam.y0=(cam.y0??gy)+(gy-(cam.y0??gy))*e;const pit=gros?.16:pi;cam.pi=(cam.pi??pi)+(pit-(cam.pi??pi))*e;
 const sx=calm?0:choc*sin(tps*71)*.9,sy=calm?0:choc*.8*sin(tps*89+1);cam.aspect=a_;cam.position.set(cx+sx+sin(angle)*cd*.9,cam.y0+sin(cam.pi)*cd+sy,cz+cos(cam.pi)*cos(angle)*cd);cam.lookAt(cx+sx,cam.y0+sy,cz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(I.AR)I.AR.tick(dt,S,cam,'duel');P.o.material.uniforms.H.value=h*S.getPixelRatio();
 for(const a of A.values())if(!a.bete)a.cheveux(ds);
 if(I.AR){LUMIERE.regle(I.AR.ton);I.scene3(I.scene,mR,cam,CO.set(cx,9,cz),min(62,max(26,cd*.27)),cd,.5)}else S.render(I.scene,cam);bilan(w,h)};
// ---------- barres de vie et chiffres, dessinés par-dessus
const CO=V(0,0,0),q3=V(0,0,0),ecran=(p,w,h)=>{q3.set(...p).applyMatrix4(mR.matrixWorld).project(cam);return[(q3.x+1)/2*w,(1-q3.y)/2*h]};
const bilan=(w,h)=>{if(!toile)return;const pr=min(2,devicePixelRatio||1);if(toile.width!==Math.round(w*pr)||toile.height!==Math.round(h*pr)){toile.width=Math.round(w*pr);toile.height=Math.round(h*pr)}const c=ctx2;c.setTransform(pr,0,0,pr,0,0);c.clearRect(0,0,w,h);
 if(!gros)for(const u of R.U){if(u.hp<=0||!A.has(u.id)||u.boss||fini)continue;const[x,y]=ecran(tete(u),w,h),k=u.pet?16:u.elite?38:28;if(x<-20||x>w+20)continue;c.fillStyle='#1b0f28d9';c.beginPath();c.rect(x-k/2-1.5,y-1.5,k+3,7);c.fill();const f=u.hp/u.max;c.fillStyle=u.s?u.elite?'#ff7a3c':'#f0454f':f>.5?'#8fe06a':f>.25?'#ffc94a':'#ff7a4a';c.fillRect(x-k/2,y,k*f,4)}
 c.textAlign='center';c.lineJoin='round';for(const p of[...pops]){p.t+=1/60*(A3D.speed>1?1.6:1);const u=p.t/.9;if(u>=1){pops.splice(pops.indexOf(p),1);continue}const[x,y]=ecran(p.p,w,h),s=Math.round((15+3*(w>500))*p.g*(u<.12?.7+u*3.2:1.08));c.globalAlpha=u>.65?1-(u-.65)/.35:1;c.font=`400 ${s}px "Lilita One",sans-serif`;c.lineWidth=4;c.strokeStyle='#241236';c.fillStyle=p.c;const X=max(30,min(w-30,x)),Y=max(20,y-u*30);c.strokeText(p.x,X,Y);c.fillText(p.x,X,Y)}c.globalAlpha=1;suivi('image')};
A3D.raid={prepare,range,image,montre(v){if(mR){mR.visible=v;fond.visible=v&&!!R&&!/ponton|volcan/.test(R.B.id);if(fond.visible&&I.AR)fond.material.color.set(I.poudre).multiplyScalar(.72)}},lance(f,t){suivi=f;toile=t;ctx2=t?.getContext('2d');for(const k in vus)delete vus[k];marche=true},pause(v){marche=!v},
 // va droit au résultat
 passe(){marche=false;minuteurs=[];while(R&&!R.fini)R.pas();return R},
 // pour les planches de contrôle et les portraits
 _:{faitBoss,init,get mR(){return mR},get cam(){return cam},get A(){return A},bossA,etat:()=>({cx,cz,cd,gros,n:A.size})}};
}
