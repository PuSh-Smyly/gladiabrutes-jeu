/* Clans de « Sable et gnons » : données et règles, sans aucun écran (les écrans sont dans clans-ecrans.js).
   Mode d'emploi
   - Calendrier : quand(t) donne la saison (28 jours), la semaine et la guerre (2 jours) d'un instant. ORIGINE est le lundi 21 décembre 2026, minuit à Paris.
   - Équilibrage : tableau REG. Points d'un assaut : etoiles(). Classement : prestige().
   - Il n'y a que de vrais joueurs : aucune recrue ni aucun clan inventé par le jeu (demande de l’auteur).
   - Sauvegarde : un « dépôt » avec lire, ecrire, oter, suivre. DepotDb = données partagées entre joueurs, DepotLocal = cet appareil.
     clans/<id>                          le clan : nom, devise, blason, chef, adjoints, accès, saisons
     clans/<id>/membres/<gladiateur>     un document par gladiateur : u (joueur), g (gladiateur), cl (contributions)
     clans/<id>/guerres/<n°>             résumé d'une guerre finie
     tirages/<n° de guerre>              les paires de clans de cette guerre : p = [[clan, clan, identifiant de la guerre], …]
     guerres/<identifiant>               les deux équipes, photographiées au tirage
     guerres/<identifiant>/assauts/<joueur>   ses assauts (chacun n'écrit que le sien)
     clans/<id>/sujets/<id>              un sujet du forum
     clans/<id>/sujets/<id>/messages/<joueur>   ses messages, ses réactions et son vote (chacun n'écrit que le sien)
     clans/<id>/demandes/<joueur>        demandes d'entrée */
window.CLANS=(()=>{
const{rng,simulate,WEAPONS,SK}=REGLES,VR=REGLES.version;
const JOUR=864e5,ORIGINE=Date.UTC(2026,11,20,23),MAX=50;
const REG={assauts:3,          // assauts par gladiateur de joueur et par guerre
 trophees:{v:30,n:15,d:8},     // victoire, nul, défaite
 lauriers:{v:20,n:12,d:8,absent:4,objectif:15}, // gagnés par un joueur ; chaque étoile vaut aussi 1 laurier
 actif:4,                      // un clan sans visite depuis plus de 4 jours n'est plus tiré au sort
 dernier:6};                   // pas de nouveau tirage dans les 6 dernières heures d'une guerre
let decale=0;const now=()=>Date.now()+decale;
const quand=(t=now())=>{const j=Math.floor((t-ORIGINE)/JOUR),g=Math.floor(j/2),s=Math.floor(j/28);return{jour:j,sem:Math.floor(j/7),sais:s,num:s+1,g,rang:g-s*14+1,debut:ORIGINE+g*2*JOUR,fin:ORIGINE+(g+1)*2*JOUR,finSais:ORIGINE+(s+1)*28*JOUR,finSem:ORIGINE+(Math.floor(j/7)+1)*7*JOUR}};
const hash=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};
const pick=(l,r)=>l[r()*l.length|0];
// ---------- blasons. Emblèmes en polygones, dans un carré de -10 à 10 (y vers le bas) : [points, 1 si la pièce est creuse]
const COUL=[['Rouge','#d92b45'],['Bordeaux','#7a1a33'],['Orange','#e2702a'],['Safran','#f3b562'],['Or','#dca437'],['Ivoire','#fff0d2'],['Vert','#3f7d4e'],['Turquoise','#1f9c9c'],['Bleu','#2e78b8'],['Nuit','#24355e'],['Violet','#6b3fa0'],['Encre','#241236'],['Gris fer','#7d8794'],['Terre','#8a4f2f']];
const FORMES=[['Écu','M4 4h92v52q0 34-46 60Q4 90 4 56z'],['Bannière','M6 4h88v112L50 94 6 116z'],['Rond','M50 8a50 50 0 0 1 0 104a50 50 0 0 1 0-104z'],['Pavois','M20 4h60l16 18v64l-46 30L4 86V22z'],['Fanion','M6 4h88L50 118z'],['Dentelé','M6 4h88v100l-14.6 12-14.8-12-14.6 12-14.6-12-14.8 12L6 104z']];
const MOTIFS=['Uni','Parti','Coupé','Bande','Chevrons','Pals','Bordure','Quartiers'];
const cer=(x,y,r,n=20,e=1,a0=0)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*2*Math.PI;return[+(x+Math.cos(a)*r).toFixed(2),+(y+Math.sin(a)*r*e).toFixed(2)]});
const doux=(p,n=5)=>{const o=[],L=p.length;for(let i=0;i<L;i++){const[a,b,c,d]=[p[(i+L-1)%L],p[i],p[(i+1)%L],p[(i+2)%L]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>+(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)).toFixed(2)))}}return o};
const rayons=(n,r,q,a0=-Math.PI/2)=>Array.from({length:n*2},(_,i)=>{const a=a0+i/n*Math.PI,k=i%2?q:r;return[+(Math.cos(a)*k).toFixed(2),+(Math.sin(a)*k).toFixed(2)]});
const mir=p=>p.map(([x,y])=>[-x,y]).reverse();
const EMB=[['Étoile',[[rayons(5,10,4.2)]]],['Losange',[[[[0,-10],[8,0],[0,10],[-8,0]]],[[[0,-5],[4,0],[0,5],[-4,0]],1]]],['Éclair',[[[[3,-10],[-6,1.5],[-.8,1.5],[-3.5,10],[6,-2.6],[1,-2.6]]]]],
 ['Glaive',[[[[0,-10],[1.7,-7.6],[1.7,2.6],[-1.7,2.6],[-1.7,-7.6]]],[[[-5.4,2.6],[5.4,2.6],[5.4,4.5],[-5.4,4.5]]],[[[-.95,4.5],[.95,4.5],[.95,8.2],[-.95,8.2]]],[cer(0,8.9,1.6,14)]]],
 ['Hache',[[[[-.95,-9.5],[.95,-9.5],[.95,10],[-.95,10]]],[[[.95,-6.2],[3.4,-6.8],[6.6,-9],[8,-5],[8,-1.5],[6.6,2.5],[3.4,.3],[.95,-.4]]],[mir([[.95,-6.2],[3.4,-6.8],[6.6,-9],[8,-5],[8,-1.5],[6.6,2.5],[3.4,.3],[.95,-.4]])]]],
 ['Couronne',[[[[-8,6.5],[-9.4,-5],[-4.6,-.4],[0,-8],[4.6,-.4],[9.4,-5],[8,6.5]]],[[[-7,3.4],[7,3.4],[6.9,4.7],[-6.9,4.7]],1],[cer(0,-8.4,1.5,12)],[cer(-9.2,-5.6,1.4,12)],[cer(9.2,-5.6,1.4,12)]]],
 ['Montagne',[[[[-10,7.5],[-3.2,-7],[.4,-.4],[3.2,-4.2],[10,7.5]]],[[[-3.2,-7],[-.9,-2.8],[-2.4,-1.4],[-3.5,-2.8],[-4.6,-1.2],[-5.6,-1.9]],1]]],
 ['Flamme',[[doux([[0,-10],[2.6,-5.4],[6.4,-1.6],[6.6,4.4],[2.8,9.2],[-2.8,9.2],[-6.6,4.4],[-5.4,-1.2],[-3,-2.4],[-2.2,-6]])],[doux([[.4,-1.4],[2.9,3],[2.4,6.8],[0,8],[-2.4,6.8],[-2.9,3.6]]),1]]],
 ['Crâne',[[doux([[0,-9],[5.6,-7.4],[7.8,-2],[6.6,2.4],[4,4],[4,8],[-4,8],[-4,4],[-6.6,2.4],[-7.8,-2],[-5.6,-7.4]],4)],[cer(-3.1,-1.4,2.1,14),1],[cer(3.1,-1.4,2.1,14),1],[[[0,1],[1.2,3.4],[-1.2,3.4]],1],[[[-1.7,5.2],[-1.1,5.2],[-1.1,8.2],[-1.7,8.2]],1],[[[1.1,5.2],[1.7,5.2],[1.7,8.2],[1.1,8.2]],1]]],
 ['Tour',[[[[-6.6,-9],[-3.8,-9],[-3.8,-6.4],[-1.4,-6.4],[-1.4,-9],[1.4,-9],[1.4,-6.4],[3.8,-6.4],[3.8,-9],[6.6,-9],[6.6,-3.6],[5,-2.2],[5,6.6],[7,9.4],[-7,9.4],[-5,6.6],[-5,-2.2],[-6.6,-3.6]]],[[[-1.8,9.4],[-1.8,4.8],[-1,3.4],[0,2.9],[1,3.4],[1.8,4.8],[1.8,9.4]],1]]],
 ['Taureau',[[[[-3.6,-4],[3.6,-4],[5.2,-.4],[3.2,3.4],[2.8,8],[0,9.6],[-2.8,8],[-3.2,3.4],[-5.2,-.4]]],[doux([[3.2,-3.8],[6.8,-4.2],[8.2,-8.8],[9.6,-4.6],[7.4,-.8],[4.4,-1]],4)],[mir(doux([[3.2,-3.8],[6.8,-4.2],[8.2,-8.8],[9.6,-4.6],[7.4,-.8],[4.4,-1]],4))],[cer(-2,.2,.8,8),1],[cer(2,.2,.8,8),1],[cer(-1.1,6.9,.6,8),1],[cer(1.1,6.9,.6,8),1]]],
 ['Soleil',[[rayons(12,10,6.6)],[cer(0,0,5.4,24),1],[cer(0,0,4.4,24)]]],
 ['Patte',[[doux([[0,-.8],[3.6,1.8],[5.4,5.6],[3.4,8.6],[0,7.4],[-3.4,8.6],[-5.4,5.6],[-3.6,1.8]])],[cer(-6.6,-1,2,12,1.35)],[cer(-2.6,-5.6,2.1,12,1.4)],[cer(2.6,-5.6,2.1,12,1.4)],[cer(6.6,-1,2,12,1.35)]]],
 ['Amphore',[[[[-2.6,-9.6],[2.6,-9.6],[2.6,-8],[1.5,-7.2],[1.6,-4.6],[5,-2],[5.4,2],[2.6,7.4],[2.6,9.6],[-2.6,9.6],[-2.6,7.4],[-5.4,2],[-5,-2],[-1.6,-4.6],[-1.5,-7.2],[-2.6,-8]]],[[[-5.1,-.4],[5.1,-.4],[5.3,1.2],[-5.3,1.2]],1],[doux([[1.8,-7.6],[5,-7.2],[6.2,-4],[4.6,-1.6],[3.9,-2.6],[4.9,-4.2],[4.2,-6]],3)],[mir(doux([[1.8,-7.6],[5,-7.2],[6.2,-4],[4.6,-1.6],[3.9,-2.6],[4.9,-4.2],[4.2,-6]],3))]]]];
// niveau de clan qui débloque un emblème, une forme ou un motif
const VERROU={e:{8:2,9:3,10:4,11:5,12:6,13:7},f:{3:2,4:4,5:6},m:{6:3,7:5}};
const borne=(x,n)=>{x=x|0;return x>=0&&x<n?x:0},blasonPropre=b=>({f:borne(b?.f,FORMES.length),m:borne(b?.m,MOTIFS.length),a:borne(b?.a,COUL.length),b:borne(b?.b,COUL.length),e:borne(b?.e,EMB.length),c:borne(b?.c,COUL.length)});
const pts=l=>l.map(p=>p.join(' ')).join('L');let nb=0;
const blason=(b,cl='')=>{b=blasonPropre(b);const id='bl'+(++nb),A=COUL[b.a][1],B=COUL[b.b][1],K=COUL[b.c][1],f=FORMES[b.f][1],m=[`` ,`M50 0h50v120H50z`,`M0 58h100v62H0z`,`M0 22V0h12L100 96v24H86z`,`M50 16l50 34v20L50 36 0 70V50zM50 62l50 34v20L50 82 0 116V96z`,`M16 0h16v120H16zM68 0h16v120H68z`,``,`M50 0h50v58H50zM0 58h50v62H0z`][b.m],cy=b.f===4?42:b.f===2?60:54,k=b.f===4?2.5:2.95;
 const cle=[b.f,b.m,b.a,b.b,b.e,b.c].join('-'),u=window.RELIEF?.image(cle,()=>({f,m,bord:b.m===6,rond:b.f===2,A,B,K,cy,k,poly:EMB[b.e][1]}));if(u)return`<svg class="bl ${cl}" viewBox="0 0 100 122" aria-hidden="true">${RELIEF.dedans(u)}</svg>`;
 return`<svg class="bl ${cl}" data-bl="${cle}" viewBox="0 0 100 122" aria-hidden="true"><clipPath id="${id}"><path d="${f}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h100v122H0z" fill="${A}"/>${m?`<path d="${m}" fill="${B}"/>`:''}${b.m===6?`<path d="${f}" fill="none" stroke="${B}" stroke-width="22"/>`:''}<path d="M50 0h50v122H50z" fill="#000" opacity=".10"/><g transform="translate(50 ${cy}) scale(${k})">${EMB[b.e][1].map(([p,q])=>`<path d="M${pts(p)}z" fill="${q?A:K}"/>`).join('')}</g></g><path d="${f}" fill="none" stroke="#241236" stroke-width="5" stroke-linejoin="round"/><path d="${f}" fill="none" stroke="#fff6e4" stroke-width="1.5" stroke-linejoin="round" opacity=".55"/></svg>`};
// le même blason pour l'étendard porté dans le dos
const blason3d=b=>{b=blasonPropre(b);return{c1:COUL[b.a][1],c2:COUL[b.b][1],c3:COUL[b.c][1],e:b.e,poly:EMB[b.e][1].map(([p,q])=>[p,q?1:0])}};
const blasonHasard=(r=Math.random,niv=1)=>{const li=(n,v)=>Array.from({length:n},(_,i)=>i).filter(i=>(v[i]||1)<=niv),clair=[3,4,5],fonce=[0,1,6,7,8,9,10,11,13],a=pick(fonce,r);let b=pick([...fonce,12],r);if(b===a)b=11===a?0:11;return{f:pick(li(6,VERROU.f),r),m:pick(li(8,VERROU.m),r),a,b,e:pick(li(14,VERROU.e),r),c:pick(clair,r)}};
const PA=[4,8,14],PC=[6,12,22],puissance=g=>Math.round(g.lvl*10+g.wp.reduce((a,k)=>a+(PA[WEAPONS[k]?.rar]||0),0)+g.sk.reduce((a,k)=>a+(PC[SK[k]?.rar]||0),0)+REGLES.betes(g).reduce((a,[k,n])=>a+n*[8,16,28][ANIMAUX[k].rar],0));
// ---------- classement
const prestige=(force,tr)=>force+tr*10;
// ---------- niveau du clan
const PALIERS=[0,40,110,220,380,600,900,1300,1800,2500],nivClan=xp=>{let n=1;while(n<PALIERS.length&&xp>=PALIERS[n])n++;return{n,bas:PALIERS[n-1],haut:PALIERS[n]||null}};
// ---------- membres
const equipe=(docs,propre)=>docs.filter(m=>m.g).map(m=>{const g=propre(m.g);return{m,id:m.id,u:m.u,t:m.t||0,g,p:puissance(g)}}).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1)).slice(0,MAX);
// ---------- guerre
const etoiles=(att,def)=>def-att>=2?3:def-att>=-1?2:1;
// tirage : les clans actifs sans adversaire sont rangés par force, puis opposés à un voisin, si possible différent de la dernière fois
const actif=(c,t=now())=>(+c.som?.nb||0)>0&&(+c.som?.vu||0)>=quand(t).jour-REG.actif;
const paires=(clans,avant=[])=>{const l=[...clans].sort((a,b)=>(+b.som.force||0)-(+a.som.force||0)||(a.id<b.id?-1:1)),vu=(a,b)=>avant.some(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)),o=[];while(l.length>1){const a=l.shift();let i=l.slice(0,4).findIndex(b=>!vu(a.id,b.id));if(i<0)i=0;o.push([a.id,l.splice(i,1)[0].id])}return o};
// une guerre : a et b sont les deux camps, l leurs gladiateurs au moment du tirage. Les défenseurs sont ces photographies.
const camp=(c,eq,slim)=>({id:c.id,nom:String(c.nom).slice(0,40),blason:blasonPropre(c.blason),l:eq.map(x=>({id:x.id,u:x.u,g:slim(x.g)}))});
const creerGuerre=(g,A,B,t=now())=>({g,sais:Math.floor(g/14),t,r:VR,a:A,b:B,n:Math.min(A.l.length,B.l.length)});
// clans de tailles différentes : seuls comptent les meilleurs assauts, autant pour chaque camp
const compteurs=(w,docs,id)=>docs.flatMap(d=>(d.l||[]).filter(x=>x.k===id).map(x=>({...x,u:d.id,e:Math.max(0,Math.min(3,x.e|0))})));
const score1=(w,docs,id)=>compteurs(w,docs,id).map(x=>x.e).sort((a,b)=>b-a).slice(0,w.n*REG.assauts).reduce((a,b)=>a+b,0);
const cotes=(w,id)=>w.a.id===id?[w.a,w.b]:[w.b,w.a];
const score=(w,docs,id)=>{const[n,e]=cotes(w,id);return{nous:score1(w,docs,n.id),eux:score1(w,docs,e.id)}};
const clore=(w,docs,id)=>{const[,E]=cotes(w,id),s=score(w,docs,id),h={},parts={};for(const x of compteurs(w,docs,id)){(h[x.i]||=[String(x.n||'').slice(0,40),0])[1]+=x.e;parts[x.u]=(parts[x.u]||0)+x.e}const best=Object.values(h).sort((a,b)=>b[1]-a[1])[0];
 const q=s.nous>s.eux?'v':s.nous<s.eux?'d':'n';return{g:w.g,sais:w.sais,tr:Object.keys(parts).length?REG.trophees[q]:0,adv:{id:E.id,nom:E.nom,blason:E.blason},clos:1,nous:s.nous,eux:s.eux,q,heros:best?.[1]?best:null,parts}};
const bilan=(guerres,sais)=>{const o={tr:0,v:0,n:0,d:0};for(const w of guerres)if(w.clos&&w.sais===sais){o[w.q]++;o.tr+=+w.tr||0}return o};
// ---------- objectifs de la semaine, proportionnels au nombre de gladiateurs du clan. Le dernier n'apparaît que si le clan a eu un adversaire.
const OBJ=[['v','Gagner des combats du jour',12],['t','Gagner des tours de tournoi',7],['n','Gagner des niveaux',2],['e','Décrocher des étoiles de guerre',7]];
const objectifs=(sem,docs,guerre)=>{const l=docs.filter(m=>m.g);return OBJ.filter(o=>o[0]!=='e'||guerre).map(([k,n,x])=>{const but=x*Math.max(1,l.length),fait=l.reduce((a,m)=>a+(m.cl?.s===sem?+m.cl[k]||0:0),0);return{k,n,but,fait:Math.min(but,fait),ok:fait>=but}})};
// ---------- saisons : une récompense à chaque palier de lauriers
const SAISONS=[{n:'Saison des Lauriers',c:'#dca437',p:['titreL','cadreL','capeR','auraO','laurier','etendard']},{n:'Saison des Braises',c:'#e2622a',p:['titreB','cadreB','cornes','capeC','auraF','lames']},{n:'Saison du Givre',c:'#6cc3ea',p:['titreG','cadreG','givre','auraG','capeG','ailesG']},{n:'Saison des Tempêtes',c:'#9a6bff',p:['titreT','cadreT','panache','capeT','auraT','ailesO']}];
// podium : dernière place concernée, récompenses, nom, nombre de clans classés qu'il faut pour que cette place compte
const SEUILS=[20,60,120,200,300,420],saison=n=>SAISONS[((n%4)+4)%4],PODIUM=[[1,['champion','titreC','cadreP','titreP','titreD'],'1re place',4],[3,['titreP','cadreP','titreD'],'2e et 3e places',8],[10,['titreD'],'De la 4e à la 10e place',20]];
// ---------- dépôts
const copie=x=>JSON.parse(JSON.stringify(x));
class DepotDb{constructor(db){this.db=db;this.partage=true;this.q=new Map}
 file(p,f){const a=(this.q.get(p)||Promise.resolve()).catch(()=>{}).then(f);this.q.set(p,a);a.catch(()=>{}).then(()=>{if(this.q.get(p)===a)this.q.delete(p)});return a}
 async essai(f){try{return await f()}catch(e){if(e?.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,400+Math.random()*600));return f()}}
 async lire(p){const s=await this.essai(()=>this.db.doc(p).get());if(!s.exists&&s.metadata?.fromCache)throw{code:'unavailable'};return s.exists?copie(s.data()):null}
 async liste(c){const s=await this.essai(()=>this.db.collection(c).limit(1000).get());return s.docs.map(d=>({...copie(d.data()),id:d.id}))}
 ecrire(p,d){d=copie(d);return this.file(p,()=>this.essai(()=>this.db.doc(p).set(d)))}
 modifier(p,d){d=copie(d);return this.file(p,()=>this.essai(()=>this.db.doc(p).update(d)))}
 oter(p){return this.file(p,()=>this.essai(()=>this.db.doc(p).delete()))}
 // un seul appareil à la fois fait le tirage
 async verrou(p,qui,f){const x=await this.db.doc(p).acquire({holder:qui,ttlMs:20000});if(!x?.acquired)return false;await f();return true}
 suivre(c,cb,err){return this.db.collection(c).limit(1000).onSnapshot(s=>cb(s.docs.map(d=>({...copie(d.data()),id:d.id})),!!s.metadata?.fromCache),err)}}
const CLE='sableEtGnonsClans';
class DepotLocal{constructor(){this.partage=false;this.s=new Set;try{this.d=JSON.parse(localStorage[CLE])||{}}catch{this.d={}}}
 garde(p){try{localStorage[CLE]=JSON.stringify(this.d)}catch{}const c=p.split('/').slice(0,-1).join('/');for(const x of this.s)if(x.c===c)setTimeout(()=>this.s.has(x)&&x.cb(this.sous(c),false))}
 sous(c){const n=c.split('/').length+1;return Object.keys(this.d).filter(p=>p.startsWith(c+'/')&&p.split('/').length===n).sort().map(p=>({...copie(this.d[p]),id:p.split('/').pop()}))}
 async lire(p){return this.d[p]?copie(this.d[p]):null}async liste(c){return this.sous(c)}
 async ecrire(p,d){this.d[p]=copie(d);this.garde(p)}async modifier(p,d){if(!this.d[p])throw{code:'invalid_argument'};this.d[p]={...this.d[p],...copie(d)};this.garde(p)}async oter(p){delete this.d[p];this.garde(p)}
 suivre(c,cb){const x={c,cb};this.s.add(x);setTimeout(()=>this.s.has(x)&&cb(this.sous(c),false));return()=>this.s.delete(x)}}
return{REG,JOUR,ORIGINE,MAX,VR,now,quand,hash,rng,COUL,FORMES,MOTIFS,EMB,VERROU,blason,blason3d,blasonPropre,blasonHasard,puissance,prestige,nivClan,equipe,etoiles,actif,paires,camp,creerGuerre,compteurs,cotes,score,clore,bilan,objectifs,SAISONS,SEUILS,PODIUM,saison,DepotDb,DepotLocal,avance:ms=>decale+=ms}})();
