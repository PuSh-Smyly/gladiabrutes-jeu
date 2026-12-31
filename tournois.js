/* Les rangs, la destinée et les tournois de « Gladiabrutes » (aucun dessin, aucun écran : les écrans sont dans index.html).
   Dans un gladiateur : rg rang (0 à 11), vr 1 s'il a gagné le tournoi de son rang et y est resté, tro trophées du tournoi quotidien,
     ds sa destinée : les deux gains proposés à chaque niveau, { niveau : « f|wp:glaive » }, b0 ses statistiques de départ, md 1 s'il a repris la même destinée,
     dc ce qu'il a choisi, niveau par niveau (« wp:glaive »), et dp ce qu'il avait choisi au rang d'avant, s'il a gardé sa destinée,
     ph {j, g} : sa photo d'avant la montée de rang, pour le tournoi quotidien du jour j (il y combat encore à son ancien niveau),
     hl ses rangs passés [{rg, lvl}], cr date de création, ins jour (numéro) du tournoi quotidien où il est inscrit,
     tr et tq sa place dans le dernier tournoi de rang et dans le dernier tournoi quotidien : {j jour, rg, n tableau (-1 : absent), vu tours déjà vus}.
   Tournoi de rang : tous les jours à HR heures (heure de Paris), entre brutes du même rang ; celles qui l'ont déjà gagné n'y sont plus. Inscription automatique.
   Tournoi quotidien : de HQ heures à HQ + 5, un tour par heure, tous rangs et tous niveaux ; il faut s'inscrire. Pièces et trophée, pas de rang.
   Un tableau est tiré une seule fois, par le premier appareil qui en a besoin, puis partagé : tableaux/<r ou q><jour>_<rang> (sommaire) et tableaux/<…>_<n° du tableau>.
   Il garde les gladiateurs tels qu'ils étaient au tirage et les vainqueurs (w). Les places vides sont prises par des brutes du jeu (sans i), qui s'effacent quand il y a assez de vrais joueurs. */
window.TOURNOIS=(()=>{
const{rng,simulate,offers,offre,code}=REGLES,VR=REGLES.version,hash=CLANS.hash,H=36e5,J=864e5;
const RANGS=['Balayeur de sable','Chair à gradins','Mordeur de poussière','Distributeur de gnons','Chouchou du public','Briseur de casques','Terreur des vestiaires','Cauchemar des champions','Idole de marbre','Favori de l’empereur','Demi-dieu du sable','Mythe de l’arène'];
// ---------- réglages
const HR=20,HQ=14,TAILLE={r:16,q:64},GRAND=32, // tournoi de rang : 16 places (8es de finale), 32 dès que plus de 16 vrais gladiateurs sont inscrits
 PIECES=[3,5,10,20,35,60],SACRE=150,CREDITS={r:50,q:150},           // tournoi quotidien : sesterces de chaque tour gagné, puis du vainqueur
 NEUFS=6,                                       // combats rendus à celui qui monte de rang
 ACTIF=7;                                       // un joueur absent depuis plus de 7 jours n'est plus inscrit d'office
// niveaux des brutes du jeu. Rang : du plus faible au plus fort, de plus en plus haut avec le rang. Quotidien : de 1 au niveau du meilleur inscrit + 1, surtout des petits
const niveauR=(rg,r)=>Math.max(1,Math.round(1+rg*.35+(8+rg*.65)*r()**1.15)),niveauQ=(max,r)=>1+Math.floor(r()**1.7*(Math.max(6,max)+1));
// ---------- heures, toujours à Paris : le tournoi est le même instant pour tout le monde
let decale=0,F;const now=()=>Date.now()+decale;
try{F=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch{}
const mur=t=>{if(!F)return t-new Date(t).getTimezoneOffset()*6e4;const o={};for(const p of F.formatToParts(t))o[p.type]=+p.value;return Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)};
const jour=(t=now())=>Math.floor(mur(t)/J),inst=(j,h)=>{const m=j*J+h*H,t=m-H;return m-(mur(t)-Math.floor(t/1e3)*1e3)};
const debut=(k,j)=>inst(j,k==='r'?HR:HQ),dernier=(k,t=now())=>{const j=jour(t);return t<debut(k,j)?j-1:j},prochain=(k,t=now())=>dernier(k,t)+1;
// tours déjà joués : tous à 20 h pour le rang, un par heure pour le tournoi quotidien
const joues=(k,j,n,t=now())=>k==='r'?n:Math.max(0,Math.min(n,Math.floor((t-debut(k,j))/H)+1));
const TOURS=['Finale','Demi-finale','Quart de finale','Huitième de finale','Seizième de finale','Trente-deuxième de finale'],nomTour=(n,r)=>TOURS[n-1-r],nbTours=T=>Math.log2(T.l.length);
// ---------- destinée
// les deux gains du prochain niveau à choisir : ceux de sa destinée s'il est déjà passé par là, sinon un tirage, qui est noté. Un gain qu'il a déjà est remplacé
const propose=(g,tirage=offers)=>{const n=g.lvl-g.pending+1,d=(g.ds||={})[n];if(!d){const o=tirage(g);g.ds[n]=o.map(code).join('|');return o}
 const o=d.split('|').map(c=>offre(g,c));for(let i=0;i<o.length;i++)for(let k=0;!o[i]&&k<80;k++){const x=offers(g).find(x=>i?x.id||k>60:!x.id);if(x&&!o.some(y=>y&&code(y)===code(x)))o[i]=x}return o.filter(Boolean)};
// un gladiateur d'avant la version 18 n'a rien de noté : ses armes, ses capacités et ses animaux deviennent les choix de ses niveaux passés
const reconstitue=(g,R=Math.random)=>{if(g.ds)return g;g.ds={};const l=[...g.wp.map(k=>'wp:'+k),...g.sk.map(k=>'sk:'+k),...REGLES.betes(g).flatMap(([k,n])=>Array(n).fill('pet:'+k))],m=(a)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},niv=m(Array.from({length:Math.max(0,g.lvl-g.pending-1)},(_,i)=>i+2));m(l).forEach((c,i)=>{if(niv[i])g.ds[niv[i]]=['f','a','v','hp'][R()*4|0]+'|'+c});return g};
// ce qui a été choisi : prend(g, o) applique le gain o et le note. Pour un gladiateur d'avant la version 19, on le retrouve d'après ce qu'il possède : photo = lui au niveau où il en était
const prend=(g,o)=>{const n=g.lvl-g.pending+1;REGLES.take(g,o);(g.dc||={})[n]=code(o);g.offer=null;g.pending--};
const devine=(ds,x)=>{const a=[...(x.wp||[]).map(k=>'wp:'+k),...(x.sk||[]).map(k=>'sk:'+k),...REGLES.betes(x).flatMap(([k,n])=>Array(n).fill('pet:'+k))],o={};for(const n of Object.keys(ds||{}).map(Number).sort((a,b)=>a-b)){if(n>x.lvl)break;const[s,c]=ds[n].split('|'),i=a.indexOf(c);if(i>=0)a.splice(i,1);o[n]=i>=0?c:s}return o};
const retrouve=g=>{reconstitue(g);if(g.dc)return g;g.dc=devine(g.ds,{...g,lvl:g.lvl-(g.pending||0)});const h=g.hl?.[g.hl.length-1],x=h&&(g.hist||[]).map(y=>y.me).find(m=>m?.lvl===h.lvl);if(x){if(g.md)g.dp=devine(g.ds,x);if(g.lvl<h.lvl&&g.ins>=dernier('q')&&g.tq?.j!==g.ins)g.ph={j:g.ins,g:x}}if(h&&g.lvl===1&&!g.left)g.left=NEUFS;return g};
const depart=(R=Math.random)=>{const o=[3,3,3];for(let i=0;i<4;i++)o[R()*3|0]++;return o};
// monter de rang : retour au niveau 1, sans avantage, mais avec NEUFS combats de plus. neuve : nouvelle destinée, sinon les mêmes choix reviendront
const peutMonter=g=>!!g.vr&&(g.rg||0)<RANGS.length-1;
const monte=(g,neuve)=>{if(!peutMonter(g))return false;retrouve(g);g.ph={j:prochain('q'),g:cx?cx.slim(g):null};g.dp=neuve?{}:g.dc;g.dc={};g.left=(g.left||0)+NEUFS;g.sup=(g.sup||0)+NEUFS;(g.hl||=[]).push({rg:g.rg||0,lvl:g.lvl});g.rg=(g.rg||0)+1;g.vr=0;if(neuve){g.ds={};g.b0=null}g.md=neuve?0:1;const[f,a,v]=g.b0||=depart();
 delete g.pet;delete g.nb;Object.assign(g,{lvl:1,xp:0,hp:60,f,a,v,wp:[],sk:[],bt:[],pending:0,offer:null,foes:null});return true};
// ---------- tableaux
const mele=(l,r)=>{for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},ROM=['','',' II',' III',' IV',' V',' VI',' VII',' VIII',' IX',' X'];
// l : les vrais inscrits {i identifiant « joueur|gladiateur », u joueur, g}. foe(niveau, hasard) fabrique une brute du jeu. Rend la liste des tableaux
const tirage=(k,j,rg,l,foe)=>{const sd=hash('tournoi',k,j,rg),r=rng(sd|0),par=new Map;for(const x of mele([...l].sort((a,b)=>a.i<b.i?-1:1),r)){if(!par.has(x.u))par.set(x.u,[]);par.get(x.u).push(x)}
 // les gladiateurs d'un même joueur se suivent : ils sont répartis entre les tableaux, puis aux quatre coins de chacun, pour se rencontrer le plus tard possible
 const suite=[...par.values()].sort((a,b)=>b.length-a.length).flat(),t=k==='r'?suite.length>TAILLE.r?GRAND:TAILLE.r:TAILLE.q,nb=Math.max(1,Math.ceil(suite.length/t)),bits=Math.log2(t),max=Math.max(1,...l.map(x=>x.g.lvl)),o=[];
 for(let n=0;n<nb;n++){const T={k,j,rg,n,r:VR,sd:hash(sd,n),l:Array(t).fill(null)},masque=r()*t|0;suite.filter((_,i)=>i%nb===n).forEach((x,i)=>{let s=0;for(let b=0;b<bits;b++)if(i>>b&1)s|=1<<bits-1-b;T.l[s^masque]={i:x.i,u:x.u,g:x.g}});
  // jamais deux fois le même nom : le second vrai joueur à le porter devient « Untel II », les brutes du jeu en prennent un autre
  const cle=MODERE.cle,noms=new Set,unique=n=>{let x=n;for(let q=2;noms.has(cle(x));q++)x=n+(ROM[q]??' '+q);noms.add(cle(x));return x};
  for(const x of T.l)if(x){const n=unique(x.g.name);if(n!==x.g.name)x.g={...x.g,name:n}}for(let i=0;i<t;i++)if(!T.l[i]){const g=foe(k==='r'?niveauR(rg,r):niveauQ(max,r),r,noms);g.name=unique(g.name);T.l[i]={g}}
  T.w=resultats(T);o.push(T)}return o};
const graine=(T,r,m)=>hash(T.sd,r,m)&0x7fffffff;
// vainqueurs, un texte par tour : « 0 » si le premier des deux gagne, « 1 » sinon
const resultats=T=>{let c=T.l.map((_,i)=>i);const w=[];for(let r=0;c.length>1;r++){let s='';const n=[];for(let m=0;m<c.length;m+=2){const q=simulate(T.l[c[m]].g,T.l[c[m+1]].g,graine(T,r,m/2)).win?0:1;s+=q;n.push(c[m+q])}w.push(s);c=n}return w};
// tous les combats, tour par tour : {a, b places des deux, v place du vainqueur, sd graine}
const tours=T=>{let c=T.l.map((_,i)=>i);return T.w.map((s,r)=>{const o=[...s].map((q,m)=>({a:c[2*m],b:c[2*m+1],v:c[2*m+(+q)],sd:graine(T,r,m)}));c=o.map(x=>x.v);return o})};
// le parcours d'un gladiateur : {r tour, foe place de l'adversaire, win, sd, inv 1 s'il était le second des deux}
const parcours=(T,id)=>{const s=T.l.findIndex(x=>x.i===id),o=[];if(s<0)return o;for(const[r,l]of tours(T).entries()){const x=l.find(x=>x.a===s||x.b===s);if(!x)break;o.push({r,foe:x.a===s?x.b:x.a,win:x.v===s,sd:x.sd,inv:x.b===s?1:0})}return o};
// le même combat vu de l'autre côté : le second gladiateur passe à gauche
const face=s=>typeof s==='string'&&/^[mp][01]/.test(s)?s[0]+(1-s[1])+s.slice(2):s;
const miroir=q=>({win:!q.win,ev:q.ev.map(x=>{const o={...x};for(const k of['u','v','p','par'])if(k in o)o[k]=face(o[k]);if(o.l)o.l=o.l.map(face);return o})});
const combat=(moi,foe,sd,inv)=>inv?miroir(simulate(foe,moi,sd)):simulate(moi,foe,sd);
// ---------- partage et suivi
// cx : gs() mes gladiateurs, ouvert(), slim(g), foe(niveau, hasard), tous() promesse des vrais gladiateurs, solde(g, k) règle les tours pas encore vus, sauve(), maj()
const CLE='sableEtGnonsTournois',M={d:null,uid:'moi',pret:false,T:{},echecs:0};let cx,occupe=false,attend=0;
const cleT=(k,j,rg,n)=>`${k}${j}_${k==='q'?0:rg}_${n}`,champ=k=>k==='r'?'tr':'tq',place=(g,k)=>g[champ(k)],moi=g=>M.uid+'|'+g.id;
const garde=()=>{const o={};for(const g of cx.gs())for(const k of'rq'){const p=place(g,k),c=p&&p.n>=0&&cleT(k,p.j,p.rg,p.n);if(c&&M.T[c])o[c]=M.T[c]}M.T=o;try{localStorage[CLE]=JSON.stringify(o)}catch{}};
const tableau=(g,k)=>{const p=place(g,k);return p&&p.n>=0?M.T[cleT(k,p.j,p.rg,p.n)]||null:null};
// identifiant dans ce tableau : celui du tirage (la partie a pu être jouée hors connexion, sous « moi »)
const idDans=(T,g)=>T.l.find(x=>x.i&&x.i.endsWith('|'+g.id))?.i;
// où en est un gladiateur dans son dernier tournoi : l parcours connu à cette heure, vu tours déjà vus, av tours à voir, fini, gagne
const etat=(g,k,t=now())=>{const p=place(g,k),T=tableau(g,k);if(!T)return null;const n=nbTours(T),jo=joues(k,p.j,n,t),l=parcours(T,idDans(T,g)).filter(x=>x.r<jo),vu=Math.min(p.vu||0,l.length),d=l[vu-1];return{T,p,n,jo,l,vu,av:l.length-vu,fini:!!d&&(!d.win||vu===n),gagne:!!d&&d.win&&vu===n}};
const aVoir=g=>['r','q'].reduce((a,k)=>a+(etat(g,k)?.av||0),0);
// peut-il jouer le prochain tournoi (ou celui du jour j) ?
// tel qu'il se présente au tournoi quotidien du jour j : sa photo d'avant, s'il est monté de rang depuis le tournoi précédent
const photo=(g,j)=>g.ph?.j===j&&g.ph.g||g;
const inscrit=(g,k,j)=>k==='q'?g.ins===j:!g.vr&&(g.cr||0)<debut('r',j);
// lit un tableau partagé, ou le tire si personne ne l'a encore fait
const cherche=async(k,j,rg,l)=>{const som=`tableaux/${k}${j}_${k==='q'?0:rg}`,vrais=async()=>{const seuil=debut(k,j),v=(await cx.tous()).filter(x=>x.u!==M.uid&&(k==='q'?x.ins===j:x.rg===rg&&!x.vr&&x.po&&(x.cr||0)<seuil&&x.m>seuil-ACTIF*J));return[...v.map(x=>({i:x.id,u:x.u,g:cx.slim(k==='q'&&x.ph?.j===j?x.ph.g:x.g)})),...l.map(mien)]},mien=g=>({i:moi(g),u:M.uid,g:cx.slim(k==='q'?photo(g,j):g)});
 if(!M.d){const L=tirage(k,j,k==='q'?0:rg,l.map(mien),cx.foe);return L}
 let s=await M.d.lire(som);if(!s){if(!await M.d.verrou(som,M.uid,async()=>{if(await M.d.lire(som))return;const L=tirage(k,j,k==='q'?0:rg,await vrais(),cx.foe),ou=[],no=[];for(const T of L){await M.d.ecrire(`${som}_${T.n}`,T);for(const x of T.l)if(x.i){ou.push(x.i);no.push(T.n)}}await M.d.ecrire(som,{j,n:L.length,ou,no,t:now()});menage(k,j,rg)}))throw{code:'occupe'};s=await M.d.lire(som);if(!s)throw{code:'vide'}}
 const n=new Set(l.map(g=>s.no[s.ou.indexOf(moi(g))]).filter(x=>x>=0)),o=[];for(const x of n){const T=await M.d.lire(`${som}_${x}`);if(T)o.push(T)}return o};
// les tableaux d'il y a cinq jours sont effacés
const menage=async(k,j,rg)=>{try{const s=`tableaux/${k}${j-5}_${k==='q'?0:rg}`,x=await M.d.lire(s);if(!x)return;for(let n=0;n<x.n;n++)await M.d.oter(`${s}_${n}`);await M.d.oter(s)}catch{}};
// à lancer souvent : ne fait quelque chose que si un tournoi vient de commencer pour l'un de mes gladiateurs
const cycle=async()=>{if(occupe||!M.pret||!cx.ouvert()||now()<attend)return;occupe=true;let change=false;try{for(const k of'rq'){const j=dernier(k),b=new Map;
  for(const g of[...cx.gs()]){const p=place(g,k);
   if(p&&p.n>=0&&!tableau(g,k)&&M.d&&p.j>=j-1){const T=await M.d.lire('tableaux/'+cleT(k,p.j,p.rg,p.n));if(T){M.T[cleT(k,p.j,p.rg,p.n)]=T;change=true}}
   if(p?.j>=j)continue;if(p&&etat(g,k)?.av){cx.solde(g,k);change=true}
   if(!inscrit(g,k,j))continue;const rg=k==='q'?0:g.rg||0;if(!b.has(rg))b.set(rg,[]);b.get(rg).push(g)}
  for(const[rg,l]of b){const L=await cherche(k,j,rg,l);for(const T of L)M.T[cleT(k,j,rg,T.n)]=T;for(const g of l){const T=L.find(T=>idDans(T,g));g[champ(k)]={j,rg,n:T?T.n:-1,vu:0};if(k==='q'&&g.ph?.j<=j)delete g.ph}change=true}}M.echecs=0}
 catch(e){console.warn('tournoi',e);attend=now()+(e?.code==='occupe'?6e3:3e4);if(e?.code!=='occupe'&&++M.echecs>=4)M.d=null}
 finally{occupe=false}if(change){garde();cx.sauve();cx.maj()}};
const init=c=>{cx=c;try{M.T=JSON.parse(localStorage[CLE])||{}}catch{}};
const brancher=(db,uid)=>{M.d=db?new CLANS.DepotDb(db):null;if(db)M.uid=uid;M.pret=true;return cycle()};
return{RANGS,HR,HQ,PIECES,SACRE,CREDITS,M,now,jour,debut,dernier,prochain,joues,nomTour,nbTours,propose,prend,retrouve,photo,NEUFS,depart,peutMonter,monte,tirage,tours,parcours,combat,miroir,etat,aVoir,inscrit,place,tableau,cycle,init,brancher,garde,avance:ms=>decale+=ms}})();
