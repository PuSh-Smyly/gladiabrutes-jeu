/* Boutique de « Gladiabrutes » : sesterces, crédits, tenues, coffres, potions et quêtes (aucun dessin).
   Sesterces (S.bourse) : tenues, coffres, potions. Crédits violets (S.credits) : seulement les places de l'écurie ; ils viennent des raids (raid.js) et des tournois gagnés (tournois.js).
   Un coffre ne donne jamais une pièce déjà possédée. Il ne se paie qu'avec des sesterces gagnés en jouant : S.payes compte ceux de la bourse qui ont été achetés avec de l'argent (achats.js).
   Une tenue ou une potion prend d'abord les sesterces achetés, pour laisser les autres aux coffres.
   En commun dans la partie S : bourse, credits, tenues (pièces possédées), coffres, potions, etal (la sélection du jour).
   Deux familles de quêtes, bien séparées :
   - individuelles, rangées dans chaque gladiateur g : elles n'avancent que par ce qu'il fait lui-même. Tous les exploits rares en font partie (tournoi, rang, trophée, champion) ;
   - collectives, rangées dans S : toute l'écurie les fait avancer ensemble. Leurs buts grandissent avec le nombre de gladiateurs.
   Une même forme pour les deux porteurs o (g ou S) : cp ou comptes (ce qui a été fait), qjour et qsem ({j, l:[{id, b but, n fait, pris}], bonus, plein}), quetes (palier pris de chaque grande quête).
   Les récompenses vont à toute l'écurie : n'importe quelle brute peut boire la potion gagnée par une autre.
   Potions : g.plus compte les combats ajoutés aujourd'hui au gladiateur g ; il revient à 0 chaque jour. Chaque gladiateur a sa propre limite, PLUSMAX.
   Ces combats en plus (g.sup, ceux qui restent) sont livrés d'abord et ne se perdent pas ; pendant ce temps, les autres reviennent quand même. */
window.BOUTIQUE=(()=>{
const I=TENUES.items,PRIX=TENUES.PRIX;
// ---------- réglages
// revus à la baisse le 31 décembre 2026, à la demande de l’auteur : une grande potion doit se mériter (mesure : outils/economie.cjs)
const GAINS={victoire:5,defaite:2,tour:5,sacre:50,niveau:5};
// chances par rareté : commune, rare, légendaire
const COFFRES={bois:{n:'Coffre de bois',prix:120,p:[.80,.18,.02]},bronze:{n:'Coffre de bronze',prix:300,p:[.35,.55,.10]},or:{n:'Coffre d’or',prix:650,p:[0,.60,.40]}};
const ETAL=[3,2,1];
// ---------- potions : combats en plus pour un gladiateur, le jour même, PLUSMAX au plus pour chacun. La grande coûte autant qu'une tenue rare, les autres en proportion
const PLUSMAX=8,POTIONS={2:{n:'Petite potion',prix:PRIX[1]/3},4:{n:'Potion moyenne',prix:PRIX[1]/3*2},6:{n:'Grande potion',prix:PRIX[1]}};
// ---------- quêtes : k ce qui est compté, but (nombre, ou but(n) selon le nombre de gladiateurs), e effort (les plus dures reçoivent les plus belles récompenses), si(S,g) : condition pour être proposée, d(b) : le texte
const tourn=S=>CARRIERE.ouvert(S,'tournoi'),raids=S=>CARRIERE.ouvert(S,'raid'),vetu=(S,g)=>Object.keys(g.look?.t||{}).length||S.tenues.length>2,plus=(n,m=1)=>Math.max(m,Math.ceil(n));
const INDIV={
 qjour:[{id:'j_combats',k:'combats',but:6,e:1,d:b=>`Livrer ${b} combats`},{id:'j_victoires',k:'victoires',but:3,e:2,d:b=>`Gagner ${b} combats`},{id:'j_tours',k:'tours',but:1,e:3,d:()=>'Gagner un tour de tournoi',si:tourn},{id:'j_inscrits',k:'inscrits',but:1,e:1,d:()=>'S’inscrire au tournoi quotidien',si:tourn},{id:'j_niveaux',k:'niveaux',but:1,e:3,d:()=>'Gagner un niveau',si:(S,g)=>g.lvl<=4},{id:'j_habilles',k:'habilles',but:3,e:1,d:b=>`Livrer ${b} combats avec une pièce de tenue`,si:vetu},{id:'j_defaites',k:'defaites',but:1,e:1,d:()=>'Perdre un combat (ça forge le caractère)'},{id:'j_critiques',k:'critiques',but:4,e:2,d:b=>`Placer ${b} coups critiques`},{id:'j_contres',k:'contres',but:1,e:2,d:()=>'Rendre un coup en contre'},{id:'j_esquives',k:'esquives',but:8,e:1,d:b=>`Esquiver ou parer ${b} coups`},{id:'j_nettes',k:'nettes',but:1,e:3,d:()=>'Gagner avec plus de la moitié de sa vie'}],
 qsem:[{id:'s_combats',k:'combats',but:25,e:1,d:b=>`Livrer ${b} combats`},{id:'s_victoires',k:'victoires',but:12,e:2,d:b=>`Gagner ${b} combats`},{id:'s_tours',k:'tours',but:3,e:4,d:b=>`Gagner ${b} tours de tournoi`,si:tourn},{id:'s_inscrits',k:'inscrits',but:4,e:1,d:b=>`S’inscrire ${b} jours au tournoi quotidien`,si:tourn},{id:'s_niveaux',k:'niveaux',but:1,e:3,d:()=>'Gagner un niveau',si:(S,g)=>g.lvl<=12},{id:'s_critiques',k:'critiques',but:18,e:2,d:b=>`Placer ${b} coups critiques`},{id:'s_contres',k:'contres',but:4,e:3,d:b=>`Rendre ${b} coups en contre`},{id:'s_esquives',k:'esquives',but:40,e:1,d:b=>`Esquiver ou parer ${b} coups`},{id:'s_nettes',k:'nettes',but:4,e:4,d:b=>`Gagner ${b} fois avec plus de la moitié de sa vie`},{id:'s_habilles',k:'habilles',but:15,e:1,d:b=>`Livrer ${b} combats avec une pièce de tenue`,si:vetu},{id:'s_jours',k:'jours',but:4,e:2,d:b=>`Finir toutes ses quêtes du jour, ${b} jours`}]};
const COLL={
 qjour:[{id:'ej_combats',k:'combats',but:n=>5*n,e:1,d:b=>`Livrer ${b} combats`},{id:'ej_victoires',k:'victoires',but:n=>plus(2.5*n),e:2,d:b=>`Gagner ${b} combats`},{id:'ej_raids',k:'raids',but:1,e:1,d:()=>'Partir en raid tous ensemble',si:raids},{id:'ej_vagues',k:'vagues',but:4,e:2,d:b=>`Repousser ${b} vagues de raid`,si:raids},{id:'ej_boss',k:'boss',but:1,e:4,d:()=>'Vaincre le boss du jour',si:raids},{id:'ej_potions',k:'potions',but:1,e:1,d:()=>'Boire une potion',si:S=>Object.values(S.potions).some(n=>n)},{id:'ej_critiques',k:'critiques',but:n=>4*n,e:2,d:b=>`Placer ${b} coups critiques`},{id:'ej_esquives',k:'esquives',but:n=>8*n,e:1,d:b=>`Esquiver ou parer ${b} coups`},{id:'ej_niveaux',k:'niveaux',but:n=>plus(n/3),e:3,d:b=>b>1?`Gagner ${b} niveaux`:'Gagner un niveau',si:S=>S.gs.some(g=>g.lvl<=6)},{id:'ej_jours',k:'jours',but:n=>plus(n/2),e:3,d:b=>b>1?`Finir les quêtes du jour de ${b} gladiateurs`:'Finir les quêtes du jour d’un gladiateur'}],
 qsem:[{id:'es_combats',k:'combats',but:n=>25*n,e:1,d:b=>`Livrer ${b} combats`},{id:'es_victoires',k:'victoires',but:n=>12*n,e:2,d:b=>`Gagner ${b} combats`},{id:'es_raids',k:'raids',but:4,e:1,d:b=>`Partir ${b} fois en raid`,si:raids},{id:'es_vagues',k:'vagues',but:16,e:2,d:b=>`Repousser ${b} vagues de raid`,si:raids},{id:'es_boss',k:'boss',but:2,e:4,d:b=>`Vaincre ${b} boss de raid`,si:raids},{id:'es_potions',k:'potions',but:3,e:2,d:b=>`Boire ${b} potions`},{id:'es_critiques',k:'critiques',but:n=>18*n,e:2,d:b=>`Placer ${b} coups critiques`},{id:'es_esquives',k:'esquives',but:n=>40*n,e:1,d:b=>`Esquiver ou parer ${b} coups`},{id:'es_niveaux',k:'niveaux',but:n=>plus(n*.8),e:3,d:b=>b>1?`Gagner ${b} niveaux`:'Gagner un niveau',si:S=>S.gs.some(g=>g.lvl<=12)},{id:'es_jours',k:'jours',but:n=>2*n+1,e:3,d:b=>`Finir ${b} fois les quêtes du jour d’un gladiateur`}]};
// récompenses, de la quête la plus facile à la plus dure, puis celle qui les couronne toutes
const LOTI={qjour:{l:[{s:5},{s:5},{s:10}],bonus:{s:5}},qsem:{l:[{s:20},{s:30},{s:50}],bonus:{c:'bois'}}},LOTC={qjour:{l:[{s:15},{s:25},{p:2}],bonus:{s:30}},qsem:{l:[{s:80},{s:120},{c:'bronze'},{p:6}],bonus:{c:'or'}}};
// grandes quêtes, sans limite de temps. gain : s sesterces, c coffre, p potion (2, 4 ou 6 combats), t pièce de tenue réservée aux quêtes (si l'écurie l'a déjà : la moitié de son prix)
const GRANDI=[
 {id:'sacres',n:'Entrer dans le mythe',k:'sacres',d:b=>b>1?`Remporter ${b} tournois`:'Remporter un tournoi',p:[[1,{c:'bronze'}],[5,{t:'mythe'}],[15,{c:'or'}]]},
 {id:'rangs',n:'De rang en rang',k:'rangs',d:b=>b>1?`Monter ${b} fois de rang`:'Monter de rang',p:[[1,{s:300}],[3,{c:'or'}],[6,{s:2000}],[11,{s:6000}]]},
 {id:'trophees',n:'Les coupes de l’après-midi',k:'trophees',d:b=>b>1?`Gagner ${b} trophées du tournoi quotidien`:'Gagner un trophée du tournoi quotidien',p:[[1,{c:'or'}],[5,{s:1500}],[20,{s:4000}]]},
 {id:'champions',n:'Tombeur de champions',k:'champions',d:b=>b>1?`Battre ${b} champions, ou défendre le titre`:'Battre un champion, ou défendre le titre',p:[[1,{s:80}],[4,{c:'or'}],[12,{s:3000}],[17,{s:8000}]]},
 {id:'tours',n:'Favori des gradins',k:'tours',d:b=>`Gagner ${b} tours de tournoi`,p:[[10,{t:'supporter'}],[40,{c:'bronze'}]]},
 {id:'niveau',n:'La longue route',k:'max',d:b=>`Atteindre le niveau ${b}`,p:[[5,{s:50}],[10,{t:'tortue'}],[20,{c:'or'}]]},
 {id:'victoires',n:'Collection de gnons',k:'victoires',d:b=>`Gagner ${b} combats`,p:[[5,{t:'fleurs'}],[25,{s:40}],[100,{c:'bronze'}],[300,{c:'or'}]]},
 {id:'defaites',n:'Le vrai courage',k:'defaites',d:b=>`Perdre ${b} combats sans se vexer`,p:[[15,{t:'chaussettes'}],[60,{c:'bronze'}]]},
 {id:'critiques',n:'Là où ça fait mal',k:'critiques',d:b=>`Placer ${b} coups critiques`,p:[[50,{s:30}],[250,{s:80}],[1000,{c:'bronze'}]]},
 {id:'tenue',n:'Toujours présentable',k:'habilles',d:b=>`Livrer ${b} combats avec une pièce de tenue`,p:[[10,{s:20}],[60,{s:60}],[200,{c:'bronze'}]]},
 {id:'complets',n:'Assorti de la tête aux pieds',k:'complets',d:b=>b>1?`Gagner ${b} combats en panoplie complète`:'Gagner un combat en panoplie complète',p:[[1,{s:40}],[15,{s:100}],[60,{c:'or'}]]}];
const GRANDC=[
 {id:'e_boss',n:'Chasseurs de boss',k:'boss',d:b=>b>1?`Vaincre ${b} boss de raid`:'Vaincre un boss de raid',p:[[1,{s:100}],[5,{c:'bronze'}],[20,{c:'or'}],[50,{s:4000}]]},
 {id:'e_raids',n:'Tous dans la fosse',k:'raids',d:b=>`Partir ${b} fois en raid`,p:[[5,{s:80}],[20,{p:6}],[60,{c:'or'}]]},
 {id:'e_taille',n:'On se serre un peu',k:'taille',d:b=>`Réunir ${b} gladiateurs`,p:[[2,{s:30}],[3,{p:2}],[5,{c:'bronze'}],[8,{c:'or'}],[12,{s:3000}]]},
 {id:'e_niveaux',n:'La force du groupe',k:'cumul',d:b=>`Cumuler ${b} niveaux dans l’écurie`,p:[[10,{s:50}],[30,{c:'bois'}],[75,{c:'bronze'}],[150,{c:'or'}]]},
 {id:'e_combats',n:'Une écurie qui cogne',k:'combats',d:b=>`Livrer ${b} combats`,p:[[50,{s:80}],[250,{c:'bronze'}],[1000,{c:'or'}],[3000,{s:3000}]]},
 {id:'e_pieces',n:'Garde-robe',k:'pieces',d:b=>`Posséder ${b} pièces de tenue`,p:[[5,{s:50}],[20,{c:'bronze'}],[45,{c:'or'}]]},
 {id:'e_panoplies',n:'Grand couturier',k:'panoplies',d:b=>b>1?`Compléter ${b} panoplies`:'Compléter une panoplie',p:[[1,{c:'bronze'}],[4,{s:1500}],[9,{s:5000}]]},
 {id:'e_soif',n:'Grande soif',k:'potions',d:b=>`Boire ${b} potions`,p:[[3,{p:2}],[20,{p:6}],[75,{c:'or'}]]}];
// ---------- les deux porteurs de quêtes : un gladiateur, ou l'écurie entière (la partie S)
const tous=o=>!!o.gs,LISTES=o=>tous(o)?COLL:INDIV,LOTS=o=>tous(o)?LOTC:LOTI,QUETES=o=>tous(o)?GRANDC:GRANDI,PERIODES=['qjour','qsem'];
const fiche=(o,q,x)=>LISTES(o)[q].find(y=>y.id===x.id),faite=x=>x.n>=x.b;
const equipe=o=>{if(!tous(o))o.cp||={};o.quetes||={};for(const q of PERIODES)if(o[q]&&!o[q].l.every(x=>x.b&&fiche(o,q,x)))o[q]=null;return o};
// ---------- partie
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const init=S=>{for(const k of['bourse','credits'])S[k]=Math.max(0,+S[k]||0);S.payes=Math.min(S.bourse,Math.max(0,+S.payes||0));S.tenues=(S.tenues||[]).filter(k=>I[k]);S.coffres||={};for(const c in COFFRES)S.coffres[c]||=0;S.potions||={};for(const p in POTIONS)S.potions[p]||=0;for(const k of['taches','plus','insj','v20','neuf20'])delete S[k];
 if(!S.comptes){const g=S.gs||[],s=k=>g.reduce((a,x)=>a+(x[k]||0),0);S.comptes={combats:s('w')+s('l'),victoires:s('w'),defaites:s('l')}}
 equipe(S);for(const g of S.gs||[])equipe(g);return S};
const boutique=k=>!I[k].src;
// tire les quêtes d'un porteur ; celles d'avant, finies mais pas encore prises, sont données d'abord
const tire=(S,o,q,j,R)=>{if(o[q]?.j===j)return;if(o[q])ramasse(S,o,q);const n=Math.max(1,S.gs.length),D=LISTES(o)[q].filter(x=>!x.si||x.si(S,o)),l=[];while(l.length<LOTS(o)[q].l.length&&D.length)l.push(D.splice(R()*D.length|0,1)[0]);l.sort((a,b)=>a.e-b.e);o[q]={j,l:l.map(x=>({id:x.id,b:typeof x.but==='function'?x.but(n):x.but,n:0,pris:0})),bonus:0}};
// sélection du jour, quêtes du jour (j) et de la semaine (sem : date du lundi), pour l'écurie et pour chacun
const jour=(S,j,sem=j,R=Math.random)=>{if(S.etal?.j!==j){const ids=[];ETAL.forEach((n,r)=>{const l=Object.keys(I).filter(k=>I[k].rar===r&&boutique(k)),a=l.filter(k=>!S.tenues.includes(k)),q=a.length>=n?a:[...a,...l.filter(k=>!a.includes(k))];for(let i=0;i<n;i++)ids.push(q.splice(R()*(a.length>=n?q.length:i<a.length?a.length-i:q.length)|0,1)[0])});S.etal={j,ids}}
 if(!S.gs?.length)return S;for(const o of[S,...S.gs]){equipe(o);if(!tous(o))expire(o,j);tire(S,o,'qsem',sem,R);tire(S,o,'qjour',j,R)}return S};
const avance=(o,k,n)=>{const c=tous(o)?o.comptes:o.cp;c[k]=(c[k]||0)+n;for(const q of PERIODES)for(const x of o[q]?.l||[])if(x.n<x.b&&fiche(o,q,x).k===k)x.n=Math.min(x.b,x.n+n)};
// toute l'écurie a fait n fois k ensemble (raids, vagues, boss) : seulement les quêtes collectives
const compteE=(S,k,n=1)=>avance(equipe(S),k,n);
// g a fait n fois k : ses quêtes à lui, puis celles de l'écurie
const compte=(S,g,k,n=1)=>{avance(equipe(g),k,n);compteE(S,k,n);if(k!=='jours'&&g.qjour&&!g.qjour.plein&&g.qjour.l.every(faite)){g.qjour.plein=1;compte(S,g,'jours')}};
const complet=g=>{const l=Object.values(g.look?.t||{});return l.length>2&&Object.keys(TENUES.SETS).some(s=>{const p=TENUES.deSet(s);return p.length&&p.every(k=>l.includes(k))})};
// max : le plus haut niveau qu'il a atteint, même à un rang d'avant
const haut=g=>Math.max(g.lvl||1,...(g.hl||[]).map(h=>h.lvl));
const valeur=(o,k)=>tous(o)?k==='pieces'?o.tenues.length:k==='panoplies'?Object.keys(TENUES.SETS).filter(s=>TENUES.deSet(s).every(x=>o.tenues.includes(x))).length:k==='taille'?o.gs.length:k==='cumul'?o.gs.reduce((a,g)=>a+haut(g),0):o.comptes[k]||0
 :k==='max'?haut(o):k==='rangs'?o.rg||0:k==='trophees'?o.tro||0:o.cp?.[k]||0;
// ce que donne vraiment une récompense, puis son versement à l'écurie
const vrai=(S,g)=>g.t&&S.tenues.includes(g.t)?{s:PRIX[I[g.t].rar]>>1}:g;
const donne=(S,g)=>{g=vrai(S,g);if(g.p)S.potions[g.p]++;if(g.s)S.bourse+=g.s;if(g.c)S.coffres[g.c]++;if(g.t)S.tenues.push(g.t);return g};
// fin d'un combat : rend les sesterces gagnés
const combat=(S,g,win,up,o={})=>{let s=0;const a=(k,n=1)=>compte(S,g,k,n);
 if(o.tournoi){if(win){a('tours');s+=o.s??GAINS.tour}if(o.sacre){a('sacres');if(o.s===undefined)s+=GAINS.sacre}}else{a('combats');a(win?'victoires':'defaites');s+=win?GAINS.victoire:GAINS.defaite}
 if(Object.keys(g.look.t||{}).length)a('habilles');if(win&&complet(g))a('complets');if(up){a('niveaux',up);s+=GAINS.niveau*up}
 // ce qu'il a fait pendant le combat
 const n={critiques:0,contres:0,esquives:0};let vie=1;for(const e of o.ev||[]){if(e.e==='hit'&&e.u==='m0'){if(e.crit)n.critiques++;if(e.contre)n.contres++}if(e.e==='miss'&&e.v==='m0')n.esquives++;if(e.u==='m0'&&e.hp!==undefined&&e.e!=='hit')vie=e.hp;if(e.v==='m0'&&e.hp!==undefined)vie=e.hp}for(const k in n)if(n[k])a(k,n[k]);if(win&&o.ev&&vie>.5)a('nettes');
 S.bourse+=s;return s};
// toute pièce de la boutique s'achète n'importe quel jour : la sélection du jour n'est qu'une vitrine
const enVente=(S,k)=>!!I[k]&&boutique(k)&&!S.tenues.includes(k),reste=S=>Object.keys(I).filter(k=>enVente(S,k));
const gagnes=S=>S.bourse-(S.payes||0),paie=(S,p)=>S.bourse>=p&&(S.bourse-=p,S.payes=Math.max(0,(S.payes||0)-p),true);
const achete=(S,k)=>enVente(S,k)&&paie(S,PRIX[I[k].rar])&&(S.tenues.push(k),true),achetePotion=(S,p)=>!!POTIONS[p]&&paie(S,POTIONS[p].prix)&&(S.potions[p]++,true);
// un coffre ne se vend que s'il peut encore donner une pièce (ceux qui attendent déjà sont comptés)
const coffreOk=S=>reste(S).length>Object.values(S.coffres).reduce((a,b)=>a+b,0),acheteCoffre=(S,c)=>!!COFFRES[c]&&coffreOk(S)&&gagnes(S)>=COFFRES[c].prix&&(S.bourse-=COFFRES[c].prix,S.coffres[c]++,true);
// inscription d'un gladiateur au tournoi quotidien du jour j : elle compte une fois par jour pour ses quêtes
const inscrit=(S,g,j)=>{if(g.insj===j)return;g.insj=j;compte(S,g,'inscrits')};
// ouvre un coffre : une pièce nouvelle, de la rareté tirée ou de la plus proche s'il n'en reste plus ; plus rien à trouver : la moitié de son prix
const ouvre=(S,c,R=Math.random)=>{if(!S.coffres[c])return null;S.coffres[c]--;const l=reste(S);if(!l.length){const s=COFFRES[c].prix>>1;S.bourse+=s;return{s}}
 const p=COFFRES[c].p;let r=R(),q=0;while(q<2&&(r-=p[q])>=0)q++;const ordre=[[0,1,2],[1,0,2],[2,1,0]][q].find(x=>l.some(k=>I[k].rar===x)),m=l.filter(k=>I[k].rar===ordre),t=m[R()*m.length|0];S.tenues.push(t);return{t}};
// récompense de la quête n du porteur o, ou celle qui les couronne toutes
const prend=(S,o,q,n)=>{const x=o[q]?.l[n];if(!x||x.pris||!faite(x))return null;x.pris=1;return donne(S,LOTS(o)[q].l[n])};
const prendBonus=(S,o,q)=>{if(!o[q]||o[q].bonus||!o[q].l.every(x=>x.pris))return null;o[q].bonus=1;return donne(S,LOTS(o)[q].bonus)};
const ramasse=(S,o,q)=>{const l=[];(o[q]?.l||[]).forEach((x,n)=>{const c=prend(S,o,q,n);if(c)l.push(c)});const c=prendBonus(S,o,q);if(c)l.push(c);return l};
const palier=(o,q)=>q.p[o.quetes?.[q.id]||0],mur=(o,q)=>{const p=palier(o,q);return!!p&&valeur(o,q.k)>=p[0]};
const prendQuete=(S,o,id)=>{const q=QUETES(o).find(x=>x.id===id);if(!q||!mur(o,q))return null;const p=palier(o,q);o.quetes[id]=(o.quetes[id]||0)+1;return donne(S,p[1])};
// tout ce qui attend, pour les porteurs donnés
const prendTout=(S,l)=>{const r=[];for(const o of l){if(!tous(o)&&bienvenue(S).some(x=>x.ok&&x.g===o))r.push(prendBienv(S,o.id));r.push(...ramasse(S,o,'qjour'),...ramasse(S,o,'qsem'));for(const q of QUETES(o))for(let c;c=prendQuete(S,o,q.id);)r.push(c)}return r};
// potions : la potion doit tenir entière sous la limite du jour
const bu=g=>g.plus||0,peutBoire=(S,g,p)=>S.potions[p]>0&&bu(g)+ +p<=PLUSMAX;
const boit=(S,g,p)=>{if(!peutBoire(S,g,p))return false;S.potions[p]--;g.plus=bu(g)+ +p;g.left+= +p;g.sup=(g.sup||0)+ +p;compte(S,g,'potions');return true};
// baptême du sable : une grande potion, une seule fois par gladiateur, pour ses BIENV premiers combats livrés le jour de son arrivée (g.ne : jour d'arrivée, g.bv : prise ou expirée)
const BIENV=6,expire=(g,j)=>{if(g.ne&&!g.bv&&g.ne!==j&&(g.w||0)+(g.l||0)<BIENV)g.bv=1},bienvenue=S=>S.gs.filter(g=>g.ne&&!g.bv).map(g=>{const n=Math.min(BIENV,(g.w||0)+(g.l||0));return{g,n,ok:n>=BIENV}}),prendBienv=(S,id)=>{const x=bienvenue(S).find(x=>x.g.id===id);if(!x?.ok)return null;x.g.bv=1;return donne(S,{p:6})};
// récompenses à prendre : pour une page de quêtes d'un porteur, pour lui, pour tous les gladiateurs, pour tout
const pret=(S,o,q)=>q==='grandes'?QUETES(o).filter(x=>mur(o,x)).length:(q==='qjour'&&!tous(o)?bienvenue(S).filter(x=>x.ok&&x.g===o).length:0)+(o[q]?o[q].l.filter(x=>!x.pris&&faite(x)).length+(!o[q].bonus&&o[q].l.every(x=>x.pris)?1:0):0);
const pour=(S,o)=>pret(S,o,'qjour')+pret(S,o,'qsem')+pret(S,o,'grandes'),pourG=S=>S.gs.reduce((a,g)=>a+pour(S,g),0),aPrendre=S=>S.gs.length?pour(S,S)+pourG(S):0;
const attente=S=>aPrendre(S)+Object.values(S.coffres).reduce((a,b)=>a+b,0);
// tenue d'un adversaire : plus il est fort, plus il est habillé
const habille=(lvl,R=Math.random)=>{const t={};if(lvl<3||R()>Math.min(.75,.12*lvl))return t;const m=lvl<7?0:lvl<14?1:2,l=Object.keys(TENUES.SETS).filter(s=>TENUES.SETS[s].rar<=m),s=l[R()*l.length|0];for(const k of TENUES.deSet(s))if(R()<Math.min(.95,.3+lvl*.04))t[I[k].slot]=k;return t};
return{expire,BIENV,bienvenue,prendBienv,GAINS,COFFRES,POTIONS,PLUSMAX,INDIV,COLL,GRANDI,GRANDC,QUETES,LISTES,LOTS,PRIX,init,jour,compte,compteE,combat,enVente,achete,achetePotion,coffreOk,gagnes,acheteCoffre,inscrit,ouvre,fiche,faite,prend,prendBonus,prendQuete,prendTout,bu,peutBoire,boit,palier,mur,valeur,vrai,pret,pour,pourG,attente,aPrendre,reste,complet,habille,rng}})();
