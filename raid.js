/* Les raids de « Sable et gnons » : toute l'écurie combat en même temps, vague après vague, jusqu'au boss du jour.
   Ce fichier ne dessine rien. RAID.cree(gladiateurs, boss, palier, graine) prépare un raid ; R.pas() le fait avancer d'un trentième de seconde.
   Même graine, même déroulement : le résultat est calculé d'un trait au départ (RAID.joue), puis raid3d.js rejoue la même chose à l'écran.
   Réglages : REGLAGES (vagues, gains), force (difficulté selon l'écurie), PRIX (places de l'écurie) et BOSS (un par jour de la semaine). */
window.RAID=(()=>{
const{WEAPONS,SK,PETS,stats,rng,LOURDE,FORCE,troupe:sesBetes}=REGLES,CL=Mouvements.CLIPS,SM=Mouvements.smooth;
const{min,max,hypot,atan2,sin,cos,PI,round,floor,abs}=Math;
// taille de chaque corpulence (hommes, femmes), et distance à laquelle porte chaque coup de chaque arme
const TAILLE=[[1,1,1,1.02,1.041,0.968,1.166],[0.906,0.905,0.906,0.926,0.947,0.864,1.072]];
const PORTE={couteau:[['pique',16],['croise',12.4],['estoc',16.8]],dague:[['pique',16.5],['estoc',17.3],['croise',12.9]],glaive:[['taille',17.7],['estoc',19.2],['revers',14.4],['fendant',17.5]],faucille:[['crochet',16],['croise',12.9],['taille',16]],sica:[['crochet',17],['taille',17],['croise',13.9]],epee:[['taille',20.7],['fendant',20.5],['revers',17.4],['estoc',22.8],['moulinet',20.7]],cimeterre:[['moulinet',20.4],['taille',20.3],['revers',17],['remontant',19.1],['saute',25.1]],hache:[['fendant',16.6],['taille',16.7],['remontant',15.5],['saute',21.5]],hache2:[['fauche',18],['fendant',18],['tour',17.8],['saute',22.9],['revers',14.1]],espadon:[['fauche',24.5],['fendant',24.6],['revers',20.6],['tour',24.3],['remontant',23.5],['saute',29.5]],gourdin:[['taille',17.8],['fendant',17.7],['revers',14.5],['remontant',16.6]],massue:[['fendant',19],['fauche',19],['saute',23.9],['remontant',18]],masse:[['fendant',16.7],['taille',16.8],['revers',13.5],['saute',21.6]],marteau:[['saute',22.9],['fendant',18],['fauche',18],['tour',17.8],['remontant',17]],fleau:[['moulinet',19.1],['fendant',18.9],['taille',19],['revers',15.7]],enclume:[['saute',21.4],['fendant',16.5],['fauche',16.5]],lance:[['pique',26.8],['piqueHaut',26],['double',26.4],['talon',14.5]],trident:[['pique',25],['double',24.7],['piqueHaut',24.3],['fendant',23.1]],hallebarde:[['fauche',21.6],['fendant',21.8],['pique',26.8],['tour',21.2],['moulinet',21.5]],faux:[['fauche',20.9],['tour',20.5],['fendant',20.7]],baton:[['moulinet',19.2],['talon',15.8],['pique',20.7],['fauche',19.3],['fendant',19.4]],rame:[['fauche',21.5],['fendant',21.6],['talon',14.9],['tour',21]],fouet:[['claque',30.9],['cote',31.2],['jambes',30.6]],filet:[],boulet:[['tournoie',23.7],['fauche',23.8],['fendant',23.8]],shuriken:[],couteaux:[],javelots:[],hachettes:[],fronde:[],amphore:[],'':[['poing',13.8],['directG',12.7],['crochetG',9.4],['crochetD',10.8],['upperD',9.4],['upperG',9],['piedFace',14.2],['piedHaut',10.5],['saute',16.6]]};
// ---------- réglages
const PAS=1/30,CHAMP=[37,21],MAXV=8; // taille du champ de bataille (demi-largeur, demi-profondeur), ennemis en même temps au plus
const REGLAGES={rythme:.32,soin:0,vagues:[
  {n:'Mise en jambes',nb:p=>3+floor(p/5),vie:.42,d:1.4},
  {n:'Ils sont plus nombreux',nb:p=>5+floor(p/3),vie:.42,d:1.4},
  {n:'La cohue',nb:p=>8+floor(p/2),vie:.42,d:1.4},
  {n:'Les costauds',nb:p=>3+floor(p/5),vie:1.05,d:1.25,elite:1},
  {n:'La garde rapprochée',nb:p=>5+floor(p/4),vie:.75,d:1.05,elite:.5},
  {n:'Le boss',nb:p=>floor(p/6),vie:.6,d:.7,boss:1}],
 doux:p=>min(1,.42+.17*(p-1)),degats:.78, // paliers 1 à 4 adoucis ; degats vaut pour tout le monde (plus bas = raids plus longs)
 niveau:p=>1+max(0,p-3)*.8,bossVie:p=>(425+107*max(0,p-3))*REGLAGES.doux(p),bossF:p=>3.13+max(0,p-3)*0.354,bossV:p=>7+max(0,p-3)*.3,
 credits:[5,5,10,10,20,50],parPalier:.05};
// places de l'écurie : trois offertes, les suivantes s'achètent en crédits violets
const PLACES=3,PRIX=[100,100,200,300,400,500,700,800,1000];
const prix=n=>PRIX[n-PLACES]||0,gain=(vagues,p)=>round(REGLAGES.credits.slice(0,vagues).reduce((a,b)=>a+b,0)*(1+(p-1)*REGLAGES.parPalier));
// difficulté du raid : elle suit le niveau de l'écurie (60 % le meilleur, 40 % la moyenne) et, un peu, le nombre de gladiateurs attendu à ce niveau.
// Une équipe de niveau égal gagne environ une fois sur deux ; un champion entouré de débutants perd. En dessous de MINI, le raid ne s'adoucit plus : les débutants perdent.
// plus l'écurie a d'animaux, et plus ils sont grands, plus les vagues sont fortes : 0,8 sans aucun, 1,12 au plus
const fauves=G=>min(1.12,.8+.115*G.reduce((a,g)=>a+min(1,REGLES.age(g.lvl))*REGLES.betes(g).reduce((b,[k,n])=>b+n*[1,1.7,2.3][ANIMAUX[k].rar],0),0)/G.length);
const MINI=1.5,force=G=>{const l=G.map(g=>g.lvl),m=l.reduce((a,b)=>a+b,0)/l.length,L=.6*max(...l)+.4*m,n=max(3,.7*G.length+.3*min(9,3+L*.25)),N=n*Math.pow(n/6,.15),p=min(60,max(MINI,N*(.115*L-.14)));return{p:p*fauves(G),niv:round((p/N+.14)/.115),moy:m}};
// ---------- le raid
const cree=(G,boss,p,graine)=>{const r=rng(graine),B=BOSS[boss],L=REGLAGES.niveau(p),U=[],vols=[],zones=[];let nid=0,ev=[],file=[],iv=-1,attente=0,tv=0,fini=false,gagne=false,passees=0,t=0;
 const al=(a,b)=>a+(b-a)*r(),pioche=l=>l[r()*l.length|0],V=k=>SK[k].v;
 const unite=(g,s,o={})=>{const q=o.q||stats(g),l=new Set(g.sk||[]),k=TAILLE[g.look.sex?1:0][g.look.corps]*(o.taille||1);const u={id:nid++,s,g,nom:g.name,hp:q.hp,max:q.hp,f:q.f,a:q.a,v:q.v,dmg:o.dmg||1,k,ech:o.taille||1,r:3.5*k,w:'',bag:[...(g.wp||[])],x:0,z:0,h:s?-PI/2:PI/2,cd:al(.1,.9),stun:0,sang:0,perte:0,venin:0,sable:0,rage:0,vite:0,n:{},recus:0,bou:l.has('bouclier'),act:null,pas:[],cible:null,vu:0,run:0,vit:0,boss:o.boss,elite:o.elite,has:x=>l.has(x),l:1};
  if(u.bag.length&&(s||l.has('arsenal')||r()<.75)){u.w=u.bag.splice(r()*u.bag.length|0,1)[0]}U.push(u);return u};
 const betes=(g,m)=>{const l=sesBetes(g),e=new Set(l.map(q=>q.k)).size>1?.6:1;l.forEach((q,i)=>{const P=q.P,tr=[1,.68,.52][q.n-1]*e*(P.rar>1||P.lourd?.8:1),h=round((q.hp*1.8+44)*tr);U.push({id:nid++,s:0,g,nom:P.n,pet:q.k,P,i,j:q.j,esq:P.esq||0,hp:h,max:h,f:(q.f+2.6*q.z)*(.4+.6*tr),a:q.a,v:q.v,dmg:1,k:.6*q.ech,ech:q.ech,r:P.lourd?4.4:3,w:'',bag:[],x:0,z:0,h:PI/2,cd:al(.3,1.4),stun:0,sang:0,venin:0,sable:0,n:{},recus:0,act:null,pas:[],cible:null,vu:0,run:0,vit:0,has:()=>false,l:1,maitre:m})})};
 // l'autre hyène, si elle peut agir
 const soeur=u=>u.P?.meute&&U.find(x=>x!==u&&x.pet===u.pet&&x.maitre===u.maitre&&vif(x)&&!x.act&&x.stun<=0);
 const vif=u=>u.l&&u.hp>0,camp=s=>U.filter(u=>u.s===s&&vif(u)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),dir=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 const reste=(u,k,n=1)=>u.has(k)&&(u.n[k]||0)<n,use=(u,k)=>u.n[k]=(u.n[k]||0)+1,cap=(u,k)=>ev.push({e:'cap',u,k});
 // ---------- équipe : en deux rangs, à gauche
 G.forEach((g,i)=>{const u=unite(g,0);betes(g,u)});
 const poste=()=>{const l=U.filter(u=>!u.s&&vif(u)&&!u.pet),n=l.length;l.forEach((u,i)=>{const c=n>4?2:1,li=floor(i/c),nl=Math.ceil(n/c);u.px=-20-(i%c)*10-(li%2)*2;u.pz=nl>1?-15+30*li/(nl-1)+(i%c)*3:0});U.filter(u=>u.pet&&vif(u)).forEach(u=>{u.px=(u.maitre.px??-20)+6-u.i*4;u.pz=(u.maitre.pz??0)+[3,-4,6,-7,0][u.i]})};
 poste();for(const u of U){u.x=u.px-34;u.z=u.pz*.7}
 // ---------- ennemis
 // la troupe est faite d'avance : neuf soldats et cinq costauds, qui reviennent d'une vague à l'autre
 const T=B.troupe,mine=(elite,i)=>{const look={...T.look,sex:r()<T.femmes?1:0,corps:elite?pioche([4,6]):pioche([1,2,3,3]),face:r()*8|0,hair:pioche(T.cheveux),hc:pioche(T.hc),beard:0,lips:0,eye:r()*7|0,scar:r()<.4?1+(r()*6|0):0,war:r()<.6?T.war:0,freck:0,top:r()*5|0};if(!look.sex&&r()<.5)look.beard=pioche(T.barbes);return{look,elite,i}},troupe=[...Array(9)].map((_,i)=>mine(0,i)).concat([...Array(5)].map((_,i)=>mine(1,i)));let tour=[0,0];
 const ennemi=(W,elite)=>{const lv=L*(elite?1.05:1),b=4+.5*(lv-1),num=tour[elite?1:0]++%(elite?5:9),m=troupe[elite?9+num:num];
  const w=pioche(elite?T.lourdes:T.armes),sk=elite?pioche([['casque'],['casque','armure'],['casque','bouclier'],['armure']]):r()<.25?[pioche(['casque','bouclier'])]:[];
  return{s:1,g:{name:elite?T.elite:T.nom,look:m.look,num,wp:[w],sk,lvl:round(lv),pet:''},o:{q:{hp:round((56+9*(lv-1))*W.vie*REGLAGES.doux(p)),f:b+1,a:b*.8,v:b},dmg:W.d*REGLAGES.doux(p),taille:elite?1.14:1,elite}}};
 const entre=(q,i=0)=>{const u=unite(q.g,1,q.o),bord=i%3;u.x=q.o.boss?18:bord===2?al(8,28):41+al(0,5);u.z=q.o.boss?0:bord===2?-31:al(-16,16);u.leve=q.o.boss?.85:.45;u.px=q.o.boss?18:u.x>40?al(12,26):u.x;u.pz=q.o.boss?0:bord===2?al(-14,-4):u.z*.9;u.entre=1;if(q.o.boss)u.salut=1;u.cd=al(.2,1);ev.push({e:'entre',u});return u};
 const vague=()=>{iv++;const W=REGLAGES.vagues[iv];tv=0;file=[];const n=W.nb(p);for(let i=0;i<n;i++)file.push(ennemi(W,W.elite===1||(W.elite&&i%2===0)));
  if(W.boss)file.unshift({g:{name:B.n,look:B.look,wp:[B.arme],sk:B.sk||[],lvl:round(L)+3,pet:''},o:{q:{hp:round(REGLAGES.bossVie(p)*(B.vie||1)),f:REGLAGES.bossF(p)*(B.f||1),a:3+L*.3,v:REGLAGES.bossV(p)*(B.v||1)},dmg:.4+.6*REGLAGES.doux(p),taille:B.taille,boss:B}});
  ev.push({e:'vague',i:iv,n:W.n,nb:file.length,boss:!!W.boss});let i=0;while(file.length&&camp(1).length<MAXV)entre(file.shift(),i++);
  for(const u of camp(0))if(reste(u,'cri',2)){use(u,'cri');cap(u,'cri');u.criera=1.1}
  if(iv===0||W.boss)for(const u of camp(0))if(u.P?.rugit)u.criera=1.6};
 // ---------- dégâts
 const tue=v=>{v.l=0;v.act=null;v.pas=[];ev.push({e:'ko',v})};
 const soigne=(u,x)=>{x=min(u.max-u.hp,max(1,round(x)));if(x>0){u.hp+=x;return x}return 0};
 const recule=(v,h,d,T_=.36)=>{if(v.boss||!vif(v))return;v.pas=[{x:sin(h)*d,z:cos(h)*d,t:0,a:0,b:T_,q:0}]};
 const sonne=(v,s=1.3)=>{if(!vif(v)||v.stun>0)return;if(v.has('bois')){cap(v,'bois');return}if(v.has('casque')&&r()<V('casque').stun){cap(v,'casque');return}v.stun=v.boss?s*.45:s;if(!v.boss){v.act=null}ev.push({e:'sonne',v})};
 const blesse=(v,d,q)=>{if(!vif(v)||v.leve>0)return;v.hp=max(0,v.hp-d);ev.push({e:'mal',v,d,...q});if(v.hp<=0){if(reste(v,'miracule')){use(v,'miracule');v.hp=round(v.max*V('miracule').soin);v.leve=3.6;v.act=null;v.pas=[];cap(v,'miracule');ev.push({e:'miracle',v});return}tue(v);return}
  if(reste(v,'souffle')&&v.hp<v.max*V('souffle').seuil){use(v,'souffle');cap(v,'souffle');ev.push({e:'soin',v,d:soigne(v,v.max*V('souffle').soin)})}
  if(reste(v,'cri',2)&&v.hp<v.max*V('cri').seuil){use(v,'cri');cap(v,'cri');v.criera=.05}};
 // un coup porté : u frappe v. o.m : force du coup, o.tir : objet lancé, o.sur : ne peut pas être esquivé
 const touche=(u,v,o={})=>{if(!vif(v)||v.leve>0||v.salut)return;const W=WEAPONS[o.w??u.w]||{},X=WEAPONS[v.w]||{},fam=W.fam;const h=dir(u,v);
  let miss=(.13+(v.a-u.a)*.018-(W.hit||0))*(1-(W.pierce||0)*.6);miss+=v.esq||0;if(o.tir&&u.has('faucon'))miss-=V('faucon').hit;if(u.sable>0)miss+=V('sable').moins;if(v.has('anguille'))miss+=V('anguille').p;if(v.boss)miss*=.4;miss=min(.5,max(.04,miss));if(v.stun>0||o.sur)miss=0;
  if(v.pet&&!o.tir&&!o.sur){const q=soeur(v);if(q&&dist(q,u)<24&&r()<v.P.meute.p){ev.push({e:'defend',u:q,v:u,p:v});q.coup={d:q.P.port*q.ech};attaque(q,u);q.coup=null;return}}
  const rend=()=>{if(!o.tir&&!o.sur&&!v.pet&&!v.act&&v.stun<=0&&r()<(X.contre||0)*.6+(v.has('riposte')?V('riposte').p:0)){v.cd=min(v.cd,.12);v.cible=u;v.contre=1;if(v.has('riposte'))cap(v,'riposte')}};
  if(r()<miss){if(v.has('anguille'))cap(v,'anguille');ev.push({e:'rate',u,v,mot:'Esquive'});rend();return}
  if(v.bou&&!o.sur&&v.stun<=0&&r()<V('bouclier').p){ev.push({e:'rate',u,v,mot:'Bloqué',w:u.w});rend();return}
  if(v.has('sens')&&!o.tir&&!o.sur&&v.stun<=0&&r()<V('sens').p*.5){cap(v,'sens');ev.push({e:'rate',u,v,mot:'Esquive'});v.cd=0;v.cible=u;return}
  const crit=!o.sur&&r()<(W.crit??.06)+(u.has('chance')?V('chance').p:0)+(u.has('faible')?V('faible').p:0);let m=o.m||1;
  if(fam==='legere'&&u.has('leste'))m*=V('leste').d;if(fam==='lame'&&u.has('lame'))m*=V('lame').d;if(fam==='choc'&&u.has('cogneur'))m*=V('cogneur').d;if((fam==='hast'||fam==='souple')&&u.has('allonge'))m*=V('allonge').d;if(o.tir&&u.has('faucon'))m*=V('faucon').d;if(u.w&&u.has('prise'))m*=V('prise').d;if(u.w&&u.has('arsenal'))m*=V('arsenal').d;if(!v.w&&u.has('crochus'))m*=V('crochus').d;if(u.volee&&u.volee===u.w)m*=V('chapardeur').d;
  if(u.pet){const P=u.P;if(o.duo)m*=P.meute.d;if(P.colere&&u.maitre.hp<u.maitre.max*P.colere.seuil)m*=P.colere.d;if(P.bond&&!v.boss&&r()<P.bond.p){m*=P.bond.d;o.bond=1}}
  if(u.rage>0)m*=1.45;if(reste(u,'premier',iv+1)){u.n.premier=iv+1;m*=V('premier').d;cap(u,'premier')}if(u.has('dosmur')&&u.hp<u.max*V('dosmur').seuil)m*=V('dosmur').d;if(u.has('grace')&&v.hp<v.max*V('grace').seuil)m*=V('grace').d;
  if(crit){let c=u.has('faible')?V('faible').m:1.8;if(v.has('casque'))c=1+(c-1)*V('casque').crit;m*=c}for(const k of['tortue','armure','casque','bois','antidote'])if(v.has(k))m*=V(k).d;if(v.has('regard')&&v.recus<V('regard').n)m*=V('regard').d;v.recus++;
  m*=REGLAGES.degats*u.dmg*(1+max(0,tv-75)/30);const d=max(1,round((u.pet?u.f:(W.d??(u.has('poings')?V('poings').d:5))*FORCE(u.f))*al(.8,1.2)*m)),lourd=LOURDE(W)||!!o.sur;
  if(u.has('sangsue')&&u.hp<u.max)soigne(u,d*V('sangsue').p);
  const coupe=(crit||lourd)&&!v.boss&&!!v.act;if(coupe)v.act=null;blesse(v,d,{u,crit,lourd,coupe,clip:o.clip,w:o.w??u.w,tir:o.tir,libre:!v.act});if(!vif(v))return;
  if(!v.act&&!v.boss){recule(v,h,(lourd?5:crit?3.6:1.7)/max(1,v.k*v.k));v.cd=max(v.cd,.38)}
  const st=(W.stun||0)+(fam==='choc'&&u.has('cogneur')?V('cogneur').stun:0);if(st&&r()<st*.8)sonne(v);
  if(W.bleed&&r()<W.bleed){v.sang=3;v.perte=max(1,round(d*.22*(v.has('antidote')?.5:1)));}
  if(o.bond)sonne(v,.9);
  if(u.pet&&u.P.venin&&v.venin<=0&&!v.has('antidote')&&r()<u.P.venin.p){const q=u.P.venin;v.venin=q.tours;v.dose=max(1,round(v.boss?1+u.g.lvl*.7:v.max*q.d*1.5));ev.push({e:'venin',v})}
  if(u.has('venin')&&v.venin<=0&&!v.has('antidote')&&r()<V('venin').p){v.venin=V('venin').tours;v.dose=max(1,round(v.boss?u.lvl||4:v.max*V('venin').d));cap(u,'venin')}
  const ds=((W.disarm||0)+(u.has('crochus')?V('crochus').p:0))*.6;if(v.w&&!v.boss&&!v.has('prise')&&!o.tir){if(reste(u,'chapardeur',2)&&r()<.35){use(u,'chapardeur');cap(u,'chapardeur');if(u.w)u.bag.push(u.w);const w=v.w;v.w='';u.w=u.volee=w;ev.push({e:'arme',u:v,w:''},{e:'arme',u,w})}else if(r()<ds){ev.push({e:'lache',u:v,w:v.w});v.w=''}}
  rend()};
 // ---------- attaques
 const choisit=u=>{if(u.pet)return u.coup={d:u.P.port*u.ech};const l=PORTE[u.w]||PORTE[''];if(WEAPONS[u.w]?.lance||u.w==='filet'){const c=pioche(WEAPONS[u.w].coups);return u.coup={clip:WEAPONS[u.w].tenue+'.'+c,d:u.w==='filet'?26:36,tir:u.w}}
  let c=l[r()*l.length|0];if(c[0]===u.dern&&l.length>1)c=l[(l.indexOf(c)+1)%l.length];u.dern=c[0];return u.coup={clip:u.w?WEAPONS[u.w].tenue+'.'+c[0]:c[0],d:c[1],n:c[0]}};
 const attaque=(u,v)=>{const c=u.coup,h=u.h=dir(u,v),D=dist(u,v);if(u.pet){const G=u.P.lourd?[.62,1.2]:[.27,.62],a=max(0,D-c.d-(v.k-1)*4);u.act={t:0,imp:G[0],fin:G[1],v,c,duo:u.duo};u.pas=[{x:sin(h)*a,z:cos(h)*a,t:0,a:G[0]-.24,b:G[0],q:0}];u.cd=G[1]*.55+100/(8+u.v)*.85*REGLAGES.rythme*al(.85,1.15);ev.push({e:'bond',u,v});if(!u.duo){const q=soeur(u);if(q&&dist(q,v)<22){q.duo=u.act.duo=1;q.coup={d:q.P.port*q.ech};attaque(q,v);q.coup=null}}u.duo=0;return}
  const q=CL[c.clip],W=WEAPONS[u.w],ry=W?(W.rythme||1)*(u.vite>0?1.25:1)*(u.boss?.92:1):1;u.act={t:0,imp:q.impact/ry,fin:min(q.duree,q.impact+.62)/ry,v,c,ry};
  if(c.tir)u.pas=[];else{const g=max(-5,min(9,D-portee(u,v))),a=q.vol?q.vol[0]/ry:0,b=q.vol?q.vol[1]/ry:q.impact*.92/ry,vol=q.vol?q.vol[2]*u.k*SM(q.vol[0],q.vol[1],q.impact):0,L_=(g+vol)/(q.vol?SM(q.vol[0],q.vol[1],q.impact):1);u.pas=[{x:sin(h)*L_,z:cos(h)*L_,t:0,a,b,q:0}];u.act.av=L_/u.k;u.act.b=b}
  ev.push({e:'frappe',u,v,clip:c.clip,ry,av:u.act.av||0,b:u.act.b||0,contre:u.contre});u.contre=0;
  const W2=W||{};u.cd=u.act.fin*.55+100/(8+u.v)*(W2.s||(u.has('poings')?V('poings').s:.85))*(u.has('titan')&&LOURDE(W2)?V('titan').s:1)*(u.has('leste')&&W2.fam==='legere'?V('leste').s:1)*(u.vite>0?.62:1)*REGLAGES.rythme*al(.85,1.15)};
 const portee=(u,v,c=u.coup)=>c.d*(u.pet?1:u.k)+(v.k-1)*3.2;
 const impact=u=>{const{v,c}=u.act;if(u.pet){if(vif(v)&&dist(u,v)<c.d+7+(v.k-1)*4)touche(u,v,{duo:u.act.duo});const S_=u.P.suite;if(S_&&(u.suite||0)<S_[1]-1&&r()<S_[0]){u.suite=(u.suite||0)+1;u.cd=0}else u.suite=0;return}
  if(c.tir){const W=WEAPONS[c.tir],n=c.n==='salve'?3:1,D=dist(u,v);const vt={filet:52,javelots:84,amphore:52,hachettes:66,fronde:88}[c.tir]||84,d=max(.12,D/vt);ev.push({e:'tir',u,v,w:c.tir,d});vols.push({u,v,w:c.tir,t:d,clip:c.clip});return}
  if(vif(v)&&dist(u,v)<portee(u,v,c)+6)touche(u,v,{clip:c.clip});
  // les grands coups circulaires touchent aussi les voisins
  if(/fauche|tour|moulinet|cote/.test(c.n)&&(WEAPONS[u.w]?.port>=3||u.boss)){const P=portee(u,v,c)+3,tr=c.n==='tour';let n=0;for(const x of camp(1-u.s))if(x!==v&&n<3&&dist(u,x)<P&&(tr||abs(((dir(u,x)-u.h+PI*3)%(PI*2))-PI)<1.05)){n++;touche(u,x,{m:.6,clip:c.clip})}}
  // enchaînement
  const W=WEAPONS[u.w];let[p0]=u.w?SUITES(W):[.3];if(u.has('doublé'))p0+=V('doublé').p;if((u.suite||0)<2&&!u.boss&&r()<p0*.8){u.suite=(u.suite||0)+1;u.cd=0}else u.suite=0;
  if(reste(u,'furie',1)&&iv>1&&r()<.3){use(u,'furie');cap(u,'furie');u.rage=5;u.vite=5}
  if(u.has('duo'))for(const b of U)if(b.maitre===u&&vif(b)&&r()<V('duo').p){b.cd=0;b.cible=v}};
 // ---------- pouvoirs du boss : une zone rouge prévient, puis ça tombe
 const zone=z=>{z.t=0;zones.push(z);ev.push({e:'zone',z});for(const v of camp(0))if(!v.act&&v.stun<=0&&dedans(z,v)&&r()<.38+v.a*.014)v.fuit=z;return z};
 const dedans=(z,v)=>{if(z.L){const dx=v.x-z.x,dz=v.z-z.z,a=dx*sin(z.h)+dz*cos(z.h),b=dx*cos(z.h)-dz*sin(z.h);return a>-3&&a<z.L&&abs(b)<z.R+v.r*.4}return hypot(v.x-z.x,v.z-z.z)<z.R+v.r*.3};
 const pouvoir=u=>{const E=camp(0);if(!E.length)return;const n=pioche(B.pouvoirs),d=1.15,ten=WEAPONS[u.w].tenue;ev.push({e:'pouvoir',u,n:B.noms[n],k:n});
  if(n==='onde'){const cl=ten==='une'||CL[ten+'.saute']?ten+'.saute':'saute',ry=CL[cl].impact/d;u.act={t:0,imp:d,fin:d+.8,sp:1,z:zone({x:u.x,z:u.z,R:17,d,u,m:1.5})};ev.push({e:'geste',u,clip:cl,ry})}
  else if(n==='pluie'){const l=[...E].sort(()=>r()-.5).slice(0,min(5,2+floor(E.length/2)));u.act={t:0,imp:9,fin:1.5,sp:1};ev.push({e:'geste',u,clip:'biceps',fin:1.3});l.forEach((v,i)=>zone({x:v.x+al(-2,2),z:v.z+al(-2,2),R:7.5,d:1.25+i*.14,u,m:1.25,chute:1}))}
  else{const v=E.sort((a,b)=>dist(u,b)-dist(u,a))[0],h=u.h=dir(u,v),L_=min(56,dist(u,v)+12);let X=u.x+sin(h)*L_,Z=u.z+cos(h)*L_;X=max(-CHAMP[0],min(CHAMP[0],X));Z=max(-CHAMP[1],min(CHAMP[1],Z));const l=hypot(X-u.x,Z-u.z),h2=u.h=atan2(X-u.x,Z-u.z);zone({x:u.x,z:u.z,h:h2,L:l,R:6.5,d:1.05,u,m:1.35});u.act={t:0,imp:1.05,fin:1.05+l/62+.25,sp:1,ruee:1};u.pas=[{x:X-u.x,z:Z-u.z,t:0,a:1.0,b:1.0+l/62,q:0}];ev.push({e:'ruee',u,d:1.0,T:l/62})}};
 const eclate=z=>{ev.push({e:'eclate',z});for(const v of camp(0))if(dedans(z,v)){touche(z.u,v,{m:z.m*(z.u.boss?1:1),sur:1,clip:'x'});if(vif(v))recule(v,z.L?z.h+(r()<.5?1.3:-1.3):atan2(v.x-z.x,v.z-z.z),6)}};
 // ---------- un trentième de seconde
 const cherche=u=>{let b=null,q=1e9;for(const v of U)if(v.s!==u.s&&vif(v)&&!(v.leve>0)&&!v.salut){let n=0;for(const x of U)if(x!==u&&x.s===u.s&&vif(x)&&x.cible===v)n++;const d=dist(u,v)+n*(v.boss?1.5:7)+(v===u.cible?-6:0)+(v.pet?6:0);if(d<q){q=d;b=v}}return b};
 const court=(u,x,z,v)=>{const h=atan2(x-u.x,z-u.z);u.h=tourne(u.h,h,9*PAS);u.x+=sin(h)*v*PAS;u.z+=cos(h)*v*PAS;u.run=v};
 const tourne=(a,b,m)=>{let d=((b-a+PI*3)%(PI*2)+PI*2)%(PI*2)-PI;return a+max(-m,min(m,d))};
 const pas=()=>{ev=[];if(fini)return ev;t+=PAS;tv+=PAS;
  if(attente>0){attente-=PAS;if(attente<=0)vague()}
  for(const x of[...vols]){x.t-=PAS;if(x.t<=0){vols.splice(vols.indexOf(x),1);if(vif(x.u)||1)touche(x.u,x.v,{tir:1,w:x.w,clip:x.clip})}}
  for(const z of[...zones]){z.t+=PAS;if(z.t>=z.d){zones.splice(zones.indexOf(z),1);if(vif(z.u))eclate(z);else ev.push({e:'annule',z})}}
  for(const u of U){if(!vif(u))continue;u.run=0;u.cd-=PAS*(u.stun>0?0:1);if(u.sable>0)u.sable-=PAS;if(u.rage>0)u.rage-=PAS;if(u.vite>0)u.vite-=PAS;
   u.pouls=(u.pouls||0)+PAS;if(u.pouls>=1.6){u.pouls=0;if(u.venin>0){u.venin--;blesse(u,u.dose,{doux:'venin'});if(!vif(u))continue}if(u.sang>0){u.sang--;blesse(u,u.perte,{doux:'sang'});if(!vif(u))continue}if(u.has('ail')&&u.hp<u.max&&attente<=0)soigne(u,u.max*V('ail').soin)}
   for(const q of[...u.pas]){q.t+=PAS;const e=SM(q.a,q.b,q.t);u.x+=q.x*(e-q.q);u.z+=q.z*(e-q.q);q.q=e;if(q.t>=q.b)u.pas.splice(u.pas.indexOf(q),1)}
   if(u.leve>0){u.leve-=PAS;continue}if(u.stun>0){u.stun-=PAS;if(u.stun<=0)ev.push({e:'reveil',v:u});continue}
   if(u.criera>0){u.criera-=PAS;if(u.criera<=0){ev.push(u.pet?{e:'rugit',u}:{e:'geste',u,clip:'biceps',fin:.9,cri:1});u.act={t:0,imp:9,fin:.9,sp:1};let n=0;for(const v of camp(1-u.s).sort((a,b)=>dist(u,a)-dist(u,b)))if(dist(u,v)<34&&n++<3)sonne(v,1.6)}}
   if(u.act){const a=u.act;a.t+=PAS;if(a.v&&vif(a.v)&&a.t<a.imp)u.h=tourne(u.h,dir(u,a.v),4*PAS);if(!a.ok&&a.t>=a.imp){a.ok=1;if(!a.sp)impact(u)}if(a.t>=a.fin)u.act=null;continue}
   if(u.pas.length&&!u.entre)continue;
   if(u.fuit){const z=u.fuit;if(!zones.includes(z)||!dedans({...z,R:z.R+2},u))u.fuit=null;else{let h;if(z.L){const b=(u.x-z.x)*cos(z.h)-(u.z-z.z)*sin(z.h);h=z.h+(b>0?PI/2:-PI/2)}else h=atan2(u.x-z.x+.01,u.z-z.z);court(u,u.x+sin(h)*9,u.z+cos(h)*9,40);continue}}
   const libre=attente>0||iv<0;if(u.entre||(libre&&!u.s)){const X=u.px,Z=u.pz,d=hypot(X-u.x,Z-u.z);if(d>1.5){court(u,X,Z,min(u.boss?20:34,d*6+6));continue}u.entre=0;u.h=tourne(u.h,u.s?-PI/2:PI/2,8*PAS);if(libre)continue;if(u.boss&&!u.pose){u.pose=1;ev.push({e:'geste',u,clip:'biceps',fin:1.6,arrivee:1});u.act={t:0,imp:9,fin:1.7,sp:1};continue}if(u.boss)u.salut=0}
   if(u.boss){if(!u.furie&&u.hp<u.max*.5){u.furie=1;u.f*=1.2;u.v*=1.25;u.act={t:0,imp:9,fin:1.5,sp:1};ev.push({e:'geste',u,clip:'biceps',fin:1.3,cri:1},{e:'furie',u});for(let i=0,n=2+floor(p/8);i<n;i++)entre(ennemi(REGLAGES.vagues[1],0),i);continue}u.salut=0;u.sp=(u.sp??1.6)-PAS;if(u.sp<=0){u.sp=u.furie?al(4,5.5):al(5.5,7.5);pouvoir(u);continue}}
   // potions et ruses
   const mieux=u.has('antidote')?V('antidote').pot:1;if(reste(u,'potion')&&u.hp<u.max*V('potion').seuil){use(u,'potion');cap(u,'potion');u.act={t:0,imp:9,fin:1.4,sp:1};ev.push({e:'boit',u,k:'fiole',d:soigne(u,u.max*V('potion').soin*mieux)});continue}
   if(reste(u,'mystere',2)&&u.cd<=0&&r()<.02){use(u,'mystere');cap(u,'mystere');u.act={t:0,imp:9,fin:1.4,sp:1};const x=r();if(x<.4)ev.push({e:'boit',u,k:'fioleV',d:soigne(u,u.max*.25*mieux)});else{x<.7?u.rage=7:u.vite=7;ev.push({e:'boit',u,k:'fioleV',d:0})}continue}
   if(!vif(u.cible||{})||u.vu<=0){u.cible=cherche(u);u.vu=al(.8,1.6);}u.vu-=PAS;const v=u.cible;if(!v)continue;
   if(u.has('foule')&&u.cd<=0&&r()<.02){cap(u,'foule');const q=V('foule');ev.push({e:'tir',v,w:'amphore',d:.55,foule:1});vols.push({u:{...u,has:()=>false,f:4+u.g.lvl*.6,w:'',rage:0},v,w:'amphore',t:.55,clip:'x'})}
   if(reste(u,'filets',3)&&v.stun<=0&&!v.boss&&u.cd<=0&&dist(u,v)<26&&r()<.05){use(u,'filets');cap(u,'filets');u.act={t:0,imp:9,fin:.8,sp:1};ev.push({e:'geste',u,clip:'jetteSable'},{e:'tir',u,v,w:'filet',d:.7});vols.push({u,v,w:'filet',t:.7,clip:'x'});continue}
   if(reste(u,'sable',3)&&!v.pet&&v.sable<=0&&dist(u,v)<18&&r()<.02){use(u,'sable');cap(u,'sable');v.sable=6;ev.push({e:'sable',u,v})}
   // il sort une arme, ou en change
   if(!u.pet&&u.cd<=0&&u.bag.length&&(!u.w||(!u.boss&&r()<.006))){if(u.w)ev.push({e:'lache',u,w:u.w});u.w=u.bag.splice(r()*u.bag.length|0,1)[0];u.coup=null;u.act={t:0,imp:9,fin:.6,sp:1};ev.push({e:'sort',u,w:u.w});continue}
   if(!u.coup||u.coup.w!==u.w){choisit(u).w=u.w}const D=dist(u,v),P=portee(u,v);u.h=tourne(u.h,dir(u,v),7*PAS);
   if(D>P+(u.coup.tir?0:4)){const vt=(u.pet?u.P.court:u.boss?21:27+min(9,u.v*.35))*(u.s&&!u.boss?.92:1);court(u,v.x,v.z,vt)}else if(u.cd<=0){attaque(u,v);u.coup=null}}
  // chacun garde sa place : personne ne se marche dessus
  for(let i=0;i<U.length;i++){const a=U[i];if(!vif(a))continue;for(let j=i+1;j<U.length;j++){const b=U[j];if(!vif(b))continue;const m=(a.r+b.r)*(a.s===b.s?1.05:1.3),dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||.01;if(d<m){const wa=a.k**3,wb=b.k**3,q=(m-d)*.35,ux=dx/d,uz=dz/d;a.x-=ux*q*wb/(wa+wb);a.z-=uz*q*wb/(wa+wb);b.x+=ux*q*wa/(wa+wb);b.z+=uz*q*wa/(wa+wb)}}
   if(!a.entre&&iv>=0&&attente<=0){a.x=max(-CHAMP[0],min(CHAMP[0],a.x));a.z=max(-CHAMP[1],min(CHAMP[1],a.z))}}
  if(iv>=0&&attente<=0){const E=camp(1);if(file.length&&E.length<min(MAXV,4+iv*2))entre(file.shift(),r()*3|0);
   if(!camp(0).some(u=>!u.pet)){fini=true;ev.push({e:'fin',gagne:false})}
   else if(!E.length&&!file.length||(REGLAGES.vagues[iv].boss&&!E.some(u=>u.boss)&&!file.some(q=>q.o.boss))){for(const u of E)tue(u);file=[];passees=iv+1;if(passees===REGLAGES.vagues.length){fini=gagne=true;ev.push({e:'fin',gagne:true})}else{attente=3.2;zones.length=0;vols.length=0;for(const u of camp(0)){u.act=null;u.stun=0;u.sang=u.venin=0;u.fuit=null;u.coup=null;const d=REGLAGES.soin?soigne(u,u.max*REGLAGES.soin):0;if(d)ev.push({e:'soin',v:u,d})}poste();ev.push({e:'repos',i:iv})}}}
  return ev};
 attente=2.4;
 return{U,B:{...B,id:boss},p,pas,troupe,get zones(){return zones},get iv(){return iv},get attente(){return attente},get fini(){return fini},get gagne(){return gagne},get passees(){return passees},get t(){return t},get reste(){return file.length+camp(1).length}}};
// le raid entier, d'un trait
const joue=(...a)=>{const R=cree(...a);let n=0;while(!R.fini&&n++<30*900)R.pas();return{gagne:R.gagne,passees:R.passees,t:R.t,debout:R.U.filter(u=>!u.s&&!u.pet&&u.hp>0).map(u=>u.g.id??u.nom)}};
// ---------- les sept boss, un par arène (0 = dimanche). look : numéros des listes OPT de moteur3d.js. parure, peau, cape : voir raid3d.js
// pouvoirs : onde (il frappe le sol autour de lui), pluie (ça tombe du ciel), ruee (il fonce en ligne droite)
const tr=(o)=>({femmes:.35,cheveux:[1,1,0],hc:[0,1,2],barbes:[1,2],war:0,look:{v:3,skin:3,paint:0,model:0,cloth:0,topc:0,motif:0,belt:0,...o.look},...o,look:{v:3,skin:3,paint:0,model:0,cloth:0,topc:0,motif:0,belt:0,...o.look}});
const nu={v:3,sex:0,corps:6,skin:3,face:1,hair:0,hc:0,beard:0,lips:0,eye:5,scar:0,war:0,paint:0,freck:0,top:4,topc:13,model:2,cloth:13,motif:0,belt:3};
const BOSS={
 fosse:{n:'Brisecorne',titre:'le Taureau de la Fosse',jour:1,mot:'Il a fini les sept autres taureaux. Au petit-déjeuner.',arme:'hache2',taille:1.5,vie:1.1,v:.95,look:{...nu,corps:6,skin:5,cloth:3,belt:3,model:2,motif:1},parure:'taureau',peau:'sang',col:'#d8452a',cape:'#4a2018',
  pouvoirs:['ruee','ruee','onde'],noms:{ruee:'Charge du taureau',onde:'Piétinement'},troupe:tr({nom:'Palefrenier',elite:'Bouvier de fer',look:{cloth:3,topc:3,belt:0,skin:4,model:5},armes:['gourdin','faucille','lance','glaive','hache'],lourdes:['massue','hache2','masse'],war:1})},
 ponton:{n:'Abyssa',titre:'la Reine des naufragés',jour:2,mot:'Elle rend tout ce que la mer lui prête. Sauf les gens.',arme:'trident',taille:1.42,v:1.1,look:{...nu,sex:1,corps:4,skin:0,hair:17,hc:7,lips:5,eye:2,top:4,topc:7,cloth:8,model:1,motif:4,belt:3,face:7},parure:'abysses',peau:'mer',col:'#35d6c0',cape:'#0d5a5e',
  pouvoirs:['pluie','onde','ruee'],noms:{pluie:'Pluie d’ancres',onde:'Lame de fond',ruee:'Courant noir'},chute:'ancre',troupe:tr({nom:'Naufragé',elite:'Second du capitaine',look:{cloth:8,topc:8,belt:6,skin:0,model:5,motif:2,paint:3},armes:['sica','rame','javelots','cimeterre','couteau'],lourdes:['rame','boulet','trident'],war:3})},
 canyon:{n:'Skarabos',titre:'l’Enterré du canyon',jour:3,mot:'On l’a mis au tombeau trois fois. Il trouve ça mal rangé.',arme:'faux',taille:1.46,v:1.05,look:{...nu,corps:4,skin:2,cloth:8,belt:3,model:3,motif:3,face:2},parure:'scarabee',peau:'or',col:'#f0b53a',cape:'#1f6f74',
  pouvoirs:['pluie','ruee','onde'],noms:{pluie:'Pilier des sables',ruee:'Moisson',onde:'Tombeau ouvert'},chute:'obelisque',troupe:tr({nom:'Pilleur de tombes',elite:'Gardien du tombeau',look:{cloth:5,topc:5,belt:5,skin:4,model:3,motif:3,paint:4},armes:['cimeterre','lance','fronde','dague','baton'],lourdes:['hallebarde','faux','masse'],war:2})},
 jardins:{n:'Racinus',titre:'le Jardinier oublié',jour:4,mot:'Il s’est assis pour une sieste. C’était il y a cent ans.',arme:'massue',taille:1.6,vie:1.15,v:.9,look:{...nu,corps:5,skin:5,cloth:6,belt:0,model:5,beard:6,hc:1,eye:2,face:6},parure:'foret',peau:'ecorce',col:'#7fd04a',cape:'#3f6b2c',
  pouvoirs:['pluie','onde','onde'],noms:{pluie:'Racines furieuses',onde:'Grand coup de souche'},chute:'racine',troupe:tr({nom:'Apprenti jardinier',elite:'Tailleur de haies',look:{cloth:6,topc:6,belt:1,skin:2,model:5,paint:5},armes:['faucille','baton','hachettes','gourdin','fouet'],lourdes:['faux','massue','hache'],war:4})},
 volcan:{n:'Braséo',titre:'le Forgeron du volcan',jour:5,mot:'Sa forge n’a pas de cheminée. Lui non plus.',arme:'marteau',taille:1.55,v:.95,look:{...nu,corps:6,skin:6,cloth:13,belt:3,model:0,eye:5,face:4},parure:'braise',peau:'lave',col:'#ff7a1c',cape:null,
  pouvoirs:['onde','pluie','pluie'],noms:{onde:'Coup d’enclume',pluie:'Pluie de braises'},chute:'meteore',troupe:tr({nom:'Souffleur de braises',elite:'Maître de forge',look:{cloth:13,topc:13,belt:3,skin:5,model:0,paint:0},armes:['masse','glaive','hache','fleau','couteaux'],lourdes:['marteau','enclume','masse'],war:2})},
 glace:{n:'Dame Engelure',titre:'la Reine du lac',jour:6,mot:'Elle a un cœur d’or. Quelque part, sous quarante centimètres de glace.',arme:'hallebarde',taille:1.45,v:1.1,look:{...nu,sex:1,corps:4,skin:0,hair:10,hc:5,lips:3,eye:3,top:4,topc:9,cloth:1,model:1,motif:1,belt:5,face:7},parure:'givre',peau:'glace',col:'#8fe0ff',cape:'#dff2fb',
  pouvoirs:['pluie','onde','ruee'],noms:{pluie:'Stalactites',onde:'Gel brutal',ruee:'Glissade royale'},chute:'stalactite',troupe:tr({nom:'Garde transi',elite:'Capitaine du gel',look:{cloth:9,topc:9,belt:6,skin:0,model:1,motif:1,paint:3},hc:[5,4,5],armes:['epee','lance','javelots','glaive','hachettes'],lourdes:['espadon','hallebarde','hache2'],war:1})},
 cirque:{n:'Aurélius Doré',titre:'la Statue vivante',jour:0,mot:'Il pose depuis si longtemps qu’il s’est vexé.',arme:'espadon',taille:1.52,look:{...nu,corps:4,skin:3,cloth:2,belt:3,model:3,motif:1,face:0},parure:'lauriers',peau:'statue',col:'#ffd76a',cape:'#a5202c',
  pouvoirs:['ruee','onde','pluie'],noms:{ruee:'Triomphe',onde:'Bain de foule',pluie:'Pluie de colonnes'},chute:'colonne',troupe:tr({nom:'Figurant',elite:'Prétorien',look:{cloth:2,topc:2,belt:3,skin:2,model:3,paint:0},armes:['glaive','lance','epee','javelots','trident'],lourdes:['espadon','hallebarde','masse'],war:1})}};
return{REGLAGES,PLACES,PRIX,prix,gain,force,cree,joue,BOSS,PAS,CHAMP,JOUR:(d=new Date())=>['cirque','fosse','ponton','canyon','jardins','volcan','glace'][d.getDay()]}})();
