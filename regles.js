/* Règles du combat de « Sable et gnons » (aucun dessin). simulate(A, B, graine) renvoie la liste des événements et le vainqueur.
   Dans chaque événement : u = celui qui agit, v = celui qui subit, sk = capacité de u qui a servi, dk = capacité de v qui a servi.
   Réglages : capacites.js (v) et armes.js. À chaque changement de règles, augmenter REGLES.version : les anciens combats ne se revoient plus. */
window.REGLES=(()=>{
const WEAPONS=window.ARMES,SK=window.CAPAS,LOURDE=W=>W.s>=1.4,FORCE=f=>.75+f/8.8;
const PETS=window.ANIMAUX,ANCIENS={oie:'chien',belier:'loup',tortue:'ours'}; // les animaux d'avant ont été remplacés
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(a,r=Math.random)=>a[r()*a.length|0];
// statistiques en combat : celles du gladiateur, multipliées par ses dons et le poids de son équipement
const stats=g=>{const o={hp:g.hp,f:g.f,a:g.a,v:g.v};for(const k of g.sk){const m=SK[k]?.mul;if(m)for(const s in m)o[s]*=m[s]}for(const s in o)o[s]=Math.max(1,Math.round(o[s]));return o};
// ---------- progression
const grow=g=>{g.lvl++;g.hp+=6;for(const k of g.sk){const c=SK[k]?.croit;if(c)g[c[0]]+=c[2]}};
// les animaux d'un gladiateur : [[espèce, nombre], …], deux espèces au plus, chacune jusqu'à son maximum. Lit aussi les anciennes parties (pet, nb)
const ESPECES=2,betes=g=>{const vu=new Set;return(Array.isArray(g.bt)?g.bt:g.pet?[[g.pet,g.nb]]:[]).map(x=>[ANCIENS[x?.[0]]||String(x?.[0]),x?.[1]]).filter(([k])=>Object.hasOwn(PETS,k)&&!vu.has(k)&&vu.add(k)).slice(0,ESPECES).map(([k,n])=>[k,Math.max(1,Math.min(PETS[k].max,n|0||1))])};
const take=(g,x)=>{if(x.k==='wp')g.wp.push(x.id);else if(x.k==='sk'){g.sk.push(x.id);const c=SK[x.id].croit;if(c)g[c[0]]+=c[1]}else if(x.k==='pet'){const l=betes(g),e=l.find(b=>b[0]===x.id);if(e)e[1]=Math.min(PETS[x.id].max,e[1]+1);else if(l.length<ESPECES)l.push([x.id,1]);delete g.pet;delete g.nb;g.bt=l}else g[x.k]+=x.k==='hp'?18:3};
// taux d'obtention : à chaque niveau, une statistique, puis un objet ou une autre statistique (SEULES). Part de chaque type d'objet, puis poids selon la rareté (commune, rare, légendaire)
// les quatre capacités d'entraînement (croit) ont leur propre tirage à chaque niveau, selon le nombre déjà acquis : 0, 1, 2, puis plus jamais (3 au plus)
const ENTRAINE=[.22,.055,.03,0];
const GAINS={arme:.45,capa:.45,animal:.10},POIDS=[6,3,1],COMPAGNON=.6;
// SEULES : chances que le niveau ne propose que des statistiques, deux différentes (décidé par l’auteur le 31 décembre 2026)
const SEULES=.45;
const poids=(g,k)=>{const c=SK[k];if(c.croit||g.sk.includes(k)||(c.veut&&!betes(g).length))return 0;let p=POIDS[c.rar];if(c.arme&&!g.wp.some(w=>c.arme.includes(WEAPONS[w].fam)))p*=.35;if(k==='titan'&&!g.wp.some(w=>LOURDE(WEAPONS[w])))p*=.35;return p};
const tire=(l,r)=>{let t=l.reduce((a,x)=>a+x[1],0)*r();for(const[k,p]of l)if((t-=p)<0)return k;return l[0][0]};
const STATS=[{k:'f',n:'+3 force',txt:'cogne plus fort'},{k:'a',n:'+3 agilité',txt:'touche et esquive mieux'},{k:'v',n:'+3 vitesse',txt:'agit plus souvent'},{k:'hp',n:'+18 vie',txt:'tient plus longtemps'}];
const offers=(g,R=Math.random)=>{const o=[],st=STATS;
 const w=Object.keys(WEAPONS).filter(k=>!g.wp.includes(k)).map(k=>[k,POIDS[WEAPONS[k].rar]]),s=Object.keys(SK).map(k=>[k,poids(g,k)]).filter(x=>x[1]);
 const e=Object.keys(SK).filter(k=>SK[k].croit),a=e.filter(k=>g.sk.includes(k)).length;if(R()<(ENTRAINE[a]||0)){const k=pick(e.filter(k=>!g.sk.includes(k)),R);o.push({k:'sk',id:k,n:SK[k].n,rar:SK[k].rar,txt:SK[k].txt})}
 // deux choix seulement : d'abord une statistique, puis une arme, une capacité, un animal… ou une autre statistique
 const seul=!o.length&&R()<SEULES;
 for(let n=0;!seul&&!o.length&&n<60;n++){const r=R();let x;
  if(r<GAINS.arme){if(w.length){const k=tire(w,R);x={k:'wp',id:k,n:WEAPONS[k].n,rar:WEAPONS[k].rar,txt:'arme, '+WEAPONS[k].txt}}}
  else if(r<GAINS.arme+GAINS.capa){if(s.length){const k=tire(s,R);x={k:'sk',id:k,n:SK[k].n,rar:SK[k].rar,txt:SK[k].txt}}}
  else x=gainAnimal(g,R);
  if(x)o.push(x)}
 const c=pick(st,R);o.unshift(c);while(o.length<2){const x=pick(st,R);if(x!==c)o.push(x)}return o};
// un animal : un compagnon pour une espèce qu'il a déjà, ou une nouvelle espèce, au hasard selon la rareté
const gainAnimal=(g,R)=>{const l=betes(g),m=l.filter(([k,n])=>n<PETS[k].max),neuf=l.length<ESPECES?Object.keys(PETS).filter(k=>!l.some(b=>b[0]===k)):[];if(!m.length&&!neuf.length)return null;
 const [k,n]=m.length&&(!neuf.length||R()<COMPAGNON)?pick(m,R):[tire(neuf.map(k=>[k,POIDS[PETS[k].rar]]),R),0];return{k:'pet',id:k,n:PETS[k].un[n],rar:PETS[k].rar,txt:PETS[k].txt}};
// un gain noté dans la destinée (« f », « wp:glaive », « sk:cri », « pet:ours ») : le gain complet, ou null s'il l'a déjà. Voir TOURNOIS.propose
const code=o=>o.id?o.k+':'+o.id:o.k,offre=(g,c)=>{const[k,id]=String(c).split(':'),s=STATS.find(x=>x.k===k);if(s)return s;
 if(k==='wp'){const W=Object.hasOwn(WEAPONS,id)&&WEAPONS[id];return W&&!g.wp.includes(id)?{k,id,n:W.n,rar:W.rar,txt:'arme, '+W.txt}:null}
 if(k==='sk'){const c=Object.hasOwn(SK,id)&&SK[id];return c&&!g.sk.includes(id)?{k,id,n:c.n,rar:c.rar,txt:c.txt}:null}
 if(k==='pet'){const P=Object.hasOwn(PETS,id)&&PETS[id],l=betes(g),e=l.find(b=>b[0]===id);return P&&(e?e[1]<P.max:l.length<ESPECES)?{k,id,n:P.un[e?e[1]:0],rar:P.rar,txt:P.txt}:null}return null};
// choix d'un adversaire : au hasard, mais il laisse rarement passer une capacité d'entraînement
const choix=(l,R=Math.random)=>{const e=l.find(x=>x.k==='sk'&&SK[x.id].croit);return e&&R()<.8?e:pick(l,R)};
// ses animaux au combat, un par un : espèce, rang dans l'espèce (j), taille et statistiques. Sans animal, « Ami des bêtes » amène un petit chien errant
// un animal grandit avec son maître : jeune et prudent au début, à pleine force au niveau 20, puis toujours un peu plus fort. AGE : [au niveau 0, par niveau jusqu'à 20, par niveau ensuite]
// DEUX : quand il a deux espèces, elles se gênent : vie, attaque et garde de chaque animal sont réduites
const AGE=[.45,.0275,.012],DEUX=.86,age=l=>l<20?AGE[0]+AGE[1]*l:1+AGE[2]*(l-20);
const troupe=g=>{const c=x=>SK[x].v,m=age(g.lvl),d=g.sk.includes('dresseur'),l=betes(g),seul=!l.length&&g.sk.includes('bete');if(seul)l.push(['chien',1]);const z=seul?c('bete').taille:1,e=m*(l.length>1?DEUX:1);
 return l.flatMap(([k,n])=>{const P=PETS[k];return Array.from({length:n},(_,j)=>({k,P,j,n,z,ech:z*(d?1.1:1),hp:Math.max(1,Math.round((P.hp+g.lvl*P.hl)*z*e*(d?c('dresseur').hp:1))),garde:P.garde*Math.min(1,e),f:(P.d+g.lvl*P.dl)*z*e*(d?c('dresseur').d:1),a:P.a,v:P.v}))})};
// ---------- combat
// A.pv ou B.pv : la vie avec laquelle il arrive, s'il n'est pas en pleine forme (la Fosse sans fin). Rend aussi ce qui reste au premier : pv, et bt ses animaux encore debout
const simulate=(A,B,sd)=>{const r=rng(sd),ev=[],V=k=>SK[k].v;
 const unit=(g,s)=>{const q=stats(g),l=new Set(g.sk);return{s,g,lvl:g.lvl,hp:g.pv>0?Math.min(q.hp,g.pv):q.hp,max:q.hp,f:q.f,a:q.a,v:q.v,w:'',bag:[...g.wp],t:l.has('premier')?-9:r()*5,stun:0,n:{},rage:0,vite:0,sable:0,venin:0,recus:0,bou:l.has('bouclier'),has:k=>l.has(k)}};
 const pets=(g,s)=>troupe(g).map((m,i)=>({s,i,pet:1,k:m.k,P:m.P,garde:m.garde,esq:m.P.esq||0,hp:m.hp,max:m.hp,f:m.f,a:m.a,v:m.v,w:'',bag:[],t:3+r()*5+i*1.5,stun:0,n:{},rage:0,vite:0,sable:0,venin:0,recus:0,has:()=>false}));
 const M=[unit(A,0),unit(B,1)],P=[pets(A,0),pets(B,1)],all=[...M,...P[0],...P[1]],debout=s=>P[s].filter(p=>p.hp>0);
 const id=u=>u.pet?'p'+u.s+u.i:'m'+u.s,fois=(u,k)=>u.n[k]=(u.n[k]||0)+1,reste=(u,k,n=1)=>u.has(k)&&(u.n[k]||0)<n;
 const soigne=(u,x)=>{x=Math.max(1,Math.round(x));u.hp=Math.min(u.max,u.hp+x);return u.hp/u.max};
 // sonner : rien à faire contre une tête de bois ; le casque protège une fois sur deux
 const sonne=(v,n=1)=>{if(v.has('bois')){ev.push({e:'tient',u:id(v),dk:'bois'});return}if(v.has('casque')&&r()<V('casque').stun){ev.push({e:'tient',u:id(v),dk:'casque'});return}v.stun=n;ev.push({e:'stun',u:id(v)})};
 // retire de la vie. Renvoie true si c'est le K.-O.
 const blesse=(v,d)=>{v.hp=Math.max(0,v.hp-d);if(v.hp<=0&&reste(v,'miracule')){v.hp=1;return'miracle'}return v.hp<=0};
 const apres=(v,f)=>{if(f==='miracle'){fois(v,'miracule');v.t+=2;ev.push({e:'miracle',u:id(v),sk:'miracule',hp:soigne(v,v.max*V('miracule').soin)});return false}if(f)ev.push({e:'ko',u:id(v)});return f};
 const lache=v=>{if(v.has('prise')){ev.push({e:'tient',u:id(v),dk:'prise'});return}ev.push({e:'drop',u:id(v),w:v.w});v.w=''};
 const crie=u=>{const v=M[1-u.s],ok=!v.has('bois');if(ok)v.stun=Math.max(1,v.stun);ev.push({e:'cry',u:id(u),sk:'cri',dk:ok?undefined:'bois',v:id(v)})};
 // le lion rugit : l'adversaire et ses animaux perdent un tour
 const rugit=u=>{const v=M[1-u.s],l=[...(v.has('bois')?[]:[v]),...debout(1-u.s).filter(p=>p.k!=='lion')];u.n.rugit=(u.n.rugit||0)+1;for(const x of l){x.stun=Math.max(1,x.stun);x.peur=1}ev.push({e:'rugit',u:id(u),l:l.map(id)});if(v.has('bois'))ev.push({e:'tient',u:id(v),dk:'bois'})};
 for(const u of all)if(u.pet&&u.P.rugit)rugit(u);
 for(const u of M)if(u.has('cri'))crie(u);
 // jet : il lance l'arme qu'il tient ; enc : coup enchaîné ; furie : pluie de gnons
 const hit=(u,v,counter,o={})=>{const W=WEAPONS[u.w]||{},X=WEAPONS[v.w]||{},jet=!!(o.jet||W.lance),fam=W.fam;let sk=o.sk,dk;
  const tout1=u.has('premier')&&!u.n.frappe;u.n.frappe=1;
  // deux hyènes : l'autre s'interpose et mord l'attaquant, le coup est perdu
  if(v.pet&&v.P.meute&&!counter&&!jet){const o2=debout(v.s).find(x=>x!==v&&x.k===v.k&&!x.stun);if(o2&&r()<v.P.meute.p){ev.push({e:'defend',u:id(o2),v:id(u),p:id(v)});hit(o2,u,1,{def:1});return'coupe'}}
  // esquive ou parade : agilité, précision et portée des deux armes
  let miss=(.13+(v.a-u.a)*.018-(W.hit||0)+(v.pet||u.pet?0:((X.port||0)-(W.port||0))*.008))*(1-(W.pierce||0)*.6)+(o.jet?.05:0)+(v.esq||0);
  if(jet&&u.has('faucon'))miss-=V('faucon').hit;if(tout1)miss-=.1;const net=miss;if(u.sable)miss+=V('sable').moins;const av=miss;if(v.has('anguille'))miss+=V('anguille').p*(1-(W.pierce||0)*.6);
  miss=Math.min(.6,Math.max(.04,miss));if(v.pris)miss=.02;
  // contre : l'arme de l'attaqué ou son mauvais caractère lui permet de rendre le coup, au contact seulement
  const rend=()=>{if(!counter&&!o.jet&&!v.pet&&!v.stun&&!W.lance&&u.w!=='filet'){const x=r(),c=X.contre||0;if(x<c+(v.has('riposte')?V('riposte').p:0))hit(v,u,1,u.pet?{sk:x>=c?'riposte':undefined}:{contre:1,sk:x>=c?'riposte':undefined})}};
  const x=r();if(x<miss){if(v.has('anguille')&&x>=Math.max(.04,av))dk='anguille';ev.push({e:'miss',u:id(u),v:id(v),...o,sk,dk,aveugle:!!u.sable&&x>=net&&!dk});rend();return}
  // bouclier
  if(v.bou&&!v.stun){const b=V('bouclier');if(r()<(X.fam&&/^(lourd|deux|hampe|baton)$/.test(X.tenue)?b.deux:b.p)*(1-(W.pierce||0)*.5)){ev.push({e:'miss',u:id(u),v:id(v),...o,sk,dk:'bouclier'});if(LOURDE(W)&&r()<b.casse){v.bou=false;ev.push({e:'perdbou',u:id(v)})}rend();return}}
  const crit=r()<(W.crit??.06)+(u.has('chance')?V('chance').p:0)+(u.has('faible')?V('faible').p:0);
  let m=1;const plus=(q,k)=>{m*=q;sk||=k};
  if(fam==='legere'&&u.has('leste'))m*=V('leste').d;if(fam==='lame'&&u.has('lame'))m*=V('lame').d;if(fam==='choc'&&u.has('cogneur'))m*=V('cogneur').d;if((fam==='hast'||fam==='souple')&&u.has('allonge'))m*=V('allonge').d;
  if(jet&&u.has('faucon'))m*=V('faucon').d;if(u.w&&u.has('prise'))m*=V('prise').d;if(u.w&&u.has('arsenal'))m*=V('arsenal').d;if(u.volee&&u.volee===u.w)plus(V('chapardeur').d,'chapardeur');if(!v.pet&&!v.w&&u.has('crochus'))m*=V('crochus').d;
  if(u.pet){if(o.duo||o.avec)m*=u.P.meute.d;if(o.bond)m*=u.P.bond.d;if(u.P.colere&&M[u.s].hp<M[u.s].max*u.P.colere.seuil)m*=u.P.colere.d}
  if(u.rage)m*=V('mystere').rage;if(o.furie)m*=V('furie').d;if(tout1)plus(V('premier').d,'premier');
  if(u.has('dosmur')&&u.hp<u.max*V('dosmur').seuil)plus(V('dosmur').d,'dosmur');if(u.has('grace')&&v.hp<v.max*V('grace').seuil&&!v.pet)plus(V('grace').d,'grace');
  if(crit){let c=u.has('faible')?V('faible').m:1.8;if(u.has('faible'))sk||='faible';else if(u.has('chance'))sk||='chance';if(v.has('casque')){c=1+(c-1)*V('casque').crit;dk||='casque'}m*=c}
  for(const k of['tortue','armure','casque','bois','antidote'])if(v.has(k))m*=V(k).d;
  if(v.has('regard')&&v.recus<V('regard').n){m*=V('regard').d;dk='regard'}v.recus++;
  if(!u.w&&u.has('poings'))sk||='poings';
  // dégâts de l'arme multipliés par la force
  const d=Math.max(1,Math.round((u.pet?u.f:(W.d??(u.has('poings')?V('poings').d:5))*FORCE(u.f))*(.8+r()*.4)*(o.jet?1.25:1)*m)),f=blesse(v,d);
  ev.push({e:'hit',u:id(u),v:id(v),d,crit,hp:v.hp/v.max,...o,sk,dk});
  if(u.has('sangsue')&&u.hp<u.max)ev.push({e:'suce',u:id(u),sk:'sangsue',hp:soigne(u,d*V('sangsue').p)});
  if(apres(v,f)===true)return;if(f==='miracle')return true;
  if(reste(v,'souffle')&&v.hp<v.max*V('souffle').seuil){fois(v,'souffle');ev.push({e:'heal',u:id(v),sk:'souffle',hp:soigne(v,v.max*V('souffle').soin)})}
  const st=(W.stun||0)+(fam==='choc'&&u.has('cogneur')?V('cogneur').stun:0);if(st&&r()<st&&!v.stun)sonne(v);
  if(W.bleed&&r()<W.bleed){v.sang=3;v.perte=Math.max(1,Math.round(d*.22*(v.has('antidote')?.5:1)));ev.push({e:'cut',u:id(v)})}
  if(W.sweep&&r()<W.sweep){if(v.has('bois'))ev.push({e:'tient',u:id(v),dk:'bois'});else{v.t+=5;ev.push({e:'trip',u:id(v)})}}
  if(o.bond&&!v.has('bois')){v.t+=u.P.bond.retard;ev.push({e:'trip',u:id(v)})}
  if(u.pet&&u.P.venin&&!v.venin&&r()<u.P.venin.p){if(v.has('antidote'))ev.push({e:'tient',u:id(v),dk:'antidote'});else{v.venin=u.P.venin.tours;v.dose=u.P.venin.d;ev.push({e:'venin',u:id(v),par:id(u)})}}
  if(u.has('venin')&&!v.venin&&r()<V('venin').p){if(v.has('antidote'))ev.push({e:'tient',u:id(v),dk:'antidote'});else{v.venin=V('venin').tours;v.dose=V('venin').d;ev.push({e:'venin',u:id(v),sk:'venin',par:id(u)})}}
  // il arrache l'arme adverse et s'en sert
  if(v.w&&!jet&&!v.has('prise')&&reste(u,'chapardeur',V('chapardeur').n)&&r()<V('chapardeur').p){fois(u,'chapardeur');if(u.w)u.bag.push(u.w);u.w=u.volee=v.w;u.tours=0;v.w='';ev.push({e:'vole',u:id(u),v:id(v),w:u.w,sk:'chapardeur'})}
  const ds=(W.disarm||0)+(u.has('crochus')?V('crochus').p:0);if(ds&&v.w){const x=r();if(x<ds){if(x>=(W.disarm||0)&&!v.has('prise'))ev.push({e:'cap',u:id(u),sk:'crochus'});lache(v)}}
  // un coup critique ou très lourd peut lui faire lâcher son arme
  if(v.w&&r()<(crit?.3:0)+(LOURDE(W)?.2:0))lache(v);
  rend();return true};
 const prend=u=>{u.w=u.bag.splice(r()*u.bag.length|0,1)[0];u.tours=0;ev.push({e:'draw',u:id(u),w:u.w,sk:u.has('arsenal')?'arsenal':undefined})};
 const fini=()=>M[0].hp<=0||M[1].hp<=0;
 for(let i=0;i<400&&!fini();i++){
  const u=all.filter(x=>x.hp>0).sort((a,b)=>a.t-b.t)[0],Wu=WEAPONS[u.w]||{},ad=M[1-u.s];
  u.t+=100/(8+u.v)*(Wu.s||(u.has('poings')?V('poings').s:.85))*(u.has('titan')&&LOURDE(Wu)?V('titan').s:1)*(u.has('leste')&&Wu.fam==='legere'?V('leste').s:1)*(u.vite?V('mystere').vite:1);
  if(u.rage)u.rage--;if(u.vite)u.vite--;
  if(u.venin){u.venin--;const p=Math.min(Math.max(1,Math.round(u.max*u.dose)),u.hp-1);if(p>0){u.hp-=p;ev.push({e:'poison',u:id(u),d:p,hp:u.hp/u.max})}}
  if(u.sang){u.sang--;const p=Math.min(u.perte,u.hp-1);if(p>0){u.hp-=p;ev.push({e:'bleed',u:id(u),d:p,hp:u.hp/u.max})}}
  if(u.has('ail')&&u.hp<u.max)ev.push({e:'regen',u:id(u),sk:'ail',hp:soigne(u,u.max*V('ail').soin)});
  if(u.stun){u.stun--;ev.push({e:'skip',u:id(u),pris:!!u.pris,peur:!!u.peur});if(!u.stun)u.pris=u.peur=false;continue}
  // l'animal adverse est sous le charme
  if(u.pet&&ad.has('bete')&&r()<V('bete').p){ev.push({e:'refuse',u:id(u),v:id(ad),dk:'bete'});continue}
  if(u.pet&&u.P.rugit&&u.n.rugit<2&&M[u.s].hp<M[u.s].max*u.P.rugit.seuil){rugit(u);continue}
  if(!u.pet){
   if(reste(u,'cri')&&u.hp<u.max*V('cri').seuil){fois(u,'cri');crie(u)}
   // la foule s'en mêle
   if(u.has('foule')&&r()<V('foule').p){const q=V('foule'),d=Math.max(1,Math.round((q.d+u.lvl*q.niv)*(.8+r()*.4))),f=blesse(ad,d);ev.push({e:'foule',u:id(u),v:id(ad),d,hp:ad.hp/ad.max,sk:'foule'});if(apres(ad,f)===true)break;if(!f&&!ad.stun&&r()<q.stun)sonne(ad)}
   // du sable dans les yeux
   if(reste(u,'sable',V('sable').n)&&!ad.sable&&r()<V('sable').p){fois(u,'sable');ad.sable=V('sable').tours;ev.push({e:'sable',u:id(u),v:id(ad),sk:'sable'})}
   // potions : elles prennent le tour
   const mieux=u.has('antidote')?V('antidote').pot:1;
   if(reste(u,'potion')&&u.hp<u.max*V('potion').seuil){fois(u,'potion');ev.push({e:'boit',u:id(u),sk:'potion',eff:'vie',hp:soigne(u,u.max*V('potion').soin*mieux)});continue}
   if(reste(u,'mystere',V('mystere').n)&&!u.rage&&!u.vite&&r()<V('mystere').p){const q=V('mystere'),x=r();fois(u,'mystere');let eff=x<.17?'mal':x<.45?'vie':x<.73?'rage':'vite';if(eff==='vie'&&u.hp>u.max*.85)eff='rage';if(eff==='mal'&&u.has('antidote'))eff='rage';
    if(eff==='vie')soigne(u,u.max*q.soin*mieux);else if(eff==='mal')u.hp=Math.max(1,u.hp-Math.round(u.max*q.mal));else u[eff]=q.tours+1;ev.push({e:'boit',u:id(u),sk:'mystere',eff,hp:u.hp/u.max});if(eff!=='rage'&&eff!=='vite')continue}
   // filet : l'adversaire perd ses prochains tours
   if(reste(u,'filets',V('filets').n)&&!ad.stun&&r()<V('filets').p){fois(u,'filets');const ok=r()<V('filets').hit;ev.push({e:'filet',u:id(u),v:id(ad),ok,sk:'filets'});if(ok){ad.stun=V('filets').tours;ad.pris=true}}}
  const cible=()=>{const l=debout(1-u.s);return l.length&&r()<Math.min(.62,1-l.reduce((a,p)=>a*(1-p.garde),1))?pick(l,r):M[1-u.s]};
  // l'arme en main : il la garde, la lance sur l'adversaire (puis se bat à mains nues), ou en change
  const ars=u.has('arsenal');
  if(!u.pet&&u.w&&u.tours>0){const W=WEAPONS[u.w],vole=W.lance||u.w==='filet';
   if(!vole&&r()<(u.bag.length?.32:.18)){hit(u,cible(),0,{jet:1,w:u.w});u.w='';u.nu=!ars;if(u.sable)u.sable--;continue}
   if(u.bag.length&&r()<(vole?.28:.12))prend(u)}
  else if(!u.pet&&!u.w&&u.bag.length){if(u.nu)u.nu=0;else if(ars||r()<.5)prend(u)}
  if(u.w)u.tours++;
  const v=cible(),Wa=WEAPONS[u.w]||{},X=WEAPONS[v.w];
  // arme longue ou sixième sens : il touche l'adversaire pendant qu'il arrive, et peut l'arrêter net
  if(!u.pet&&!v.pet&&!v.stun&&!Wa.lance&&u.w!=='filet'){const lg=X?.avant&&X.port>(Wa.port||1)?X.avant[0]+(v.has('allonge')?V('allonge').avant:0):0,sens=v.has('sens')&&!X?.lance&&v.w!=='filet'?V('sens').p:0;
   if(lg||sens){const a=lg&&r()<lg,b=!a&&sens&&r()<sens;if(a||b){const ok=hit(v,u,1,{avant:1,sk:b?'sens':undefined});if(fini()||u.stun||(ok&&r()<.5)){if(u.sable)u.sable--;continue}}}}
  // les animaux : deux hyènes attaquent ensemble, le loup enchaîne, le lion bondit
  if(u.pet){const o2=u.P.meute&&debout(u.s).find(x=>x!==u&&x.k===u.k&&!x.stun);
   if(o2){o2.t=u.t;const x=hit(u,v,0,{duo:1});if(x!=='coupe'&&v.hp>0&&o2.hp>0&&u.hp>0&&!fini())hit(o2,v,1,{avec:1})}
   else{const x=hit(u,v,0,u.P.bond&&!v.pet&&r()<u.P.bond.p?{bond:1}:{});if(u.P.suite&&x!=='coupe')for(let n=1;n<u.P.suite[1]&&u.hp>0&&v.hp>0&&!u.stun&&!fini()&&r()<u.P.suite[0];n++)hit(u,v,1,{enc:n+1})}continue}
  const x0=hit(u,v);if(x0==='coupe'){if(u.sable)u.sable--;continue}
  // enchaînement : les armes rapides frappent deux ou trois fois de suite
  if(!u.pet&&!fini()){let[c,max]=u.w?SUITES(WEAPONS[u.w]):[.3,3];const c0=c;if(u.has('doublé')){c+=V('doublé').p;max++}
   let n=1;const q=V('furie');
   if(v.hp>0&&reste(u,'furie')&&!v.pet&&r()<(u.hp<u.max*.5?q.bas:q.p)){fois(u,'furie');ev.push({e:'cap',u:id(u),sk:'furie'});for(;n<=q.n&&u.hp>0&&v.hp>0;n++)hit(u,v,1,{enc:n+1,furie:1,sk:'furie'})}
   else for(;n<max&&u.hp>0&&v.hp>0&&!u.stun;n++){const x=r();if(x>=c)break;hit(u,v,1,{enc:n+1,sk:x>=c0||n>=max-1&&u.has('doublé')?'doublé':undefined})}
   // l'animal attaque avec lui
   const l=debout(u.s).filter(p=>!p.stun);if(u.has('duo')&&l.length&&u.hp>0&&!fini()&&r()<V('duo').p){ev.push({e:'cap',u:id(u),sk:'duo'});const p=pick(l,r),q=p.P.meute&&l.find(x=>x!==p&&x.k===p.k);hit(p,ad,1,q?{duo:1}:{});if(q&&!fini())hit(q,ad,1,{avec:1})}}
  if(u.sable)u.sable--}
 return{ev,win:M[0].hp/M[0].max>=M[1].hp/M[1].max,pv:M[0].hp,bt:betes(A).map(([k])=>[k,P[0].filter(p=>p.k===k&&p.hp>0).length]).filter(x=>x[1])}};
return{version:5,age,SEULES,WEAPONS,SK,PETS,LOURDE,FORCE,rng,pick,stats,grow,take,offers,offre,code,choix,simulate,betes,troupe,ESPECES,GAINS,POIDS,ENTRAINE}})();
