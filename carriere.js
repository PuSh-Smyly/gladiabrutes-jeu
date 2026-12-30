/* La carrière de « Sable et gnons » : sept arènes, sept champions, et l'ouverture progressive du jeu (aucun dessin).
   Dans la partie : S.car = {n : champions battus, v : victoires dans l'arène du moment, h : exploits, def, defj : défenses du titre}
   et S.ouv = {n : dernier écran ouvert, vu : dernier écran annoncé}.
   La carrière appartient à l'écurie : n'importe quel gladiateur peut la faire avancer.
   Réglages : ETAPES (but : victoires à réunir, niv : niveau du champion, k : dureté, st : stats), PORTES (ouverture de chaque écran : cb combats livrés, ou niv niveau du meilleur gladiateur). */
window.CARRIERE=(()=>{
const look=o=>({v:3,sex:0,corps:2,skin:2,face:0,hair:1,hc:0,beard:0,lips:0,eye:0,scar:0,war:0,paint:0,freck:0,top:0,topc:0,model:0,cloth:0,motif:0,belt:0,...o});
const pan=(s,sans=[])=>Object.fromEntries(TENUES.deSet(s).map(k=>[TENUES.items[k].slot,k]).filter(([x])=>!sans.includes(x)));
// st : parts de force, agilité, vitesse. gain : s sesterces, c coffre, p potion. La pièce t du champion est donnée en plus.
const ETAPES=[
 {ar:'fosse',but:3,niv:3,n:'Louchard',titre:'le Cuistot de la Fosse',mot:'Il cuisine pour les gladiateurs. Certains ont préféré se battre.',
  defi:'Ici, c’est moi qui sers les gnons. Entrée, plat, dessert.',perdu:'Bon. Je retourne à mes marmites.',
  look:look({corps:5,skin:1,face:3,hc:2,beard:4,cloth:1}),set:'cuistot',sans:['dos'],wp:['gourdin','couteau'],sk:['ail'],st:[5,3,3],k:0.97,t:'cuistot_tete',gain:{s:80,p:2}},
 {ar:'jardins',but:5,niv:5,n:'Hortensia',titre:'la Gardienne des fleurs',mot:'Interdiction de marcher sur la pelouse. Interdiction de saigner dessus aussi.',
  defi:'Tes sandales. Sur ma pelouse. Dégaine.',perdu:'D’accord. Mais tu passes par l’allée.',
  look:look({sex:1,corps:3,skin:3,face:2,hair:19,hc:3,lips:2,eye:2,top:4,topc:6,cloth:6,model:3,belt:1}),set:'legion',sans:['tete'],wp:['lance','faucille'],sk:['allonge','riposte'],st:[3,5,4],k:1.01,t:'legion_epaules',gain:{s:120,c:'bois'}},
 {ar:'ponton',but:8,niv:7,n:'Morvan',titre:'le Rétiaire des marées',mot:'Il pêche au filet. Surtout des gladiateurs.',
  defi:'La mer monte dans une heure. Ça me laisse le temps de déjeuner après.',perdu:'Belle prise. Je me rejette à l’eau.',
  look:look({corps:3,skin:3,face:5,hair:9,hc:7,beard:2,eye:3,cloth:8,model:5}),set:'maree',wp:['trident','filet'],sk:['filets','anguille','antidote'],st:[4,4,4],k:1.03,t:'maree_tete',gain:{s:180,c:'bronze'}},
 {ar:'canyon',but:12,niv:10,n:'Sirocca',titre:'le Dard du canyon',mot:'Elle pique une fois. En général, ça suffit.',
  defi:'Écoute l’écho : il dit déjà que tu as perdu.',perdu:'L’écho s’est trompé. Trois fois.',
  look:look({sex:1,corps:2,skin:4,face:7,hair:21,hc:0,lips:4,eye:5,war:2,paint:4,top:2,topc:5,cloth:5,model:2,belt:2}),set:'scorpion',wp:['cimeterre','dague','shuriken'],sk:['venin','sable','felin'],st:[3,5,5],k:1.22,t:'scorpion_tete',gain:{s:400,c:'bronze'}},
 {ar:'glace',but:15,niv:13,n:'Bjarnulf',titre:'le Loup du lac',mot:'Il est venu à pied du Nord. Il cherchait un endroit frais.',
  defi:'Il fait doux aujourd’hui. Ça va te faire de la buée, une hache.',perdu:'Hm. Tu ferais un bon ours.',
  look:look({corps:6,skin:0,face:4,hair:17,hc:4,beard:6,eye:3,scar:6,cloth:12}),set:'meute',wp:['hache2','hache','hachettes'],sk:['cri','bois','boeuf'],pet:'belier',st:[6,3,3],k:0.97,t:'meute_tete',gain:{s:350,c:'or'}},
 {ar:'volcan',but:18,niv:16,n:'Cendrine',titre:'la Fille du cratère',mot:'Elle prend ses bains dans la lave. Elle trouve l’eau trop tiède.',
  defi:'Approche. Non, plus près. Tu sens le grillé, là ?',perdu:'Tu m’as refroidie. Personne n’avait réussi.',
  look:look({sex:1,corps:4,skin:5,face:4,hair:5,hc:6,lips:5,eye:6,war:6,paint:4,top:2,topc:13,cloth:13,model:5,belt:2}),set:'volcan',wp:['marteau','fleau','masse'],sk:['cogneur','souffle','furie','armure'],st:[5,3,4],k:1,t:'volcan_tete',gain:{s:800,c:'or'}},
 {ar:'cirque',but:25,niv:20,n:'Maximilien',titre:'l’Invaincu du Grand Cirque',mot:'Deux cent douze victoires. Il a arrêté de compter ses dents, pas les tiennes.',
  defi:'Le public est venu pour moi. Il restera pour te voir tomber.',perdu:'Écoute-les. C’est ton nom qu’ils crient, maintenant.',
  look:look({corps:4,skin:3,face:2,hair:3,hc:4,beard:2,eye:3,scar:2,cloth:2}),set:'or',wp:['espadon','glaive','javelots','hallebarde'],sk:['bouclier','sens','lame','faible','prise'],st:[5,4,4],k:1.15,t:'or_tete',gain:{s:1500,c:'or'}}];
const PORTES=[
 {id:'ecurie',cb:1,n:'L’écurie',mot:'Tu as deux places libres : recrute d’autres gladiateurs dès maintenant. Chacun a ses six combats du jour, et tous font avancer la même carrière.',go:['tab','ecurie'],bt:'Voir l’écurie'},
 {id:'boutique',cb:3,n:'La boutique',mot:'Des tenues, des coffres, des potions, et deux sortes de quêtes : celles de chaque gladiateur et celles de l’écurie. La première : un gladiateur qui livre ses six combats le jour de son arrivée gagne une grande potion, qui en donne six de plus.',go:['bout','quetes'],bt:'Voir les quêtes'},
 {id:'armes',niv:2,n:'La caserne',mot:'Toutes les armes et les capacités du jeu, avec leurs forces et leurs défauts. Celles que tu n’as pas encore restent dans l’ombre.',go:['tab','armes'],bt:'Voir la caserne'},
 {id:'tournoi',niv:3,n:'Les tournois',mot:'Chaque soir à 20 h, un tournoi oppose les brutes du même rang : gagne la finale, et tu pourras monter de rang. L’après-midi, le tournoi quotidien mélange tout le monde, pour des sesterces et un trophée. Gagner un tournoi donne aussi des crédits violets.',go:['tab','tournoi'],bt:'Voir les tournois'},
 {id:'raid',niv:4,n:'Les raids',mot:'Une fois par jour, toute l’écurie part ensemble contre un boss géant. Plus vous êtes nombreux et forts, mieux ça se passe. Il rapporte des crédits violets, qui agrandissent l’écurie.',go:['tab','raid'],bt:'Voir le boss du jour'},
 {id:'clans',niv:5,n:'Les clans',mot:'Fonde ton clan ou rejoins celui d’un ami pour les guerres de saison.',go:['tab','clans'],bt:'Voir les clans'}];
const N=ETAPES.length,DEF={s:60};
// stats d'un gladiateur moyen de ce niveau, multipliées par la dureté k et réparties selon st
const champion=(i,niv)=>{const E=ETAPES[i],l=niv||E.niv,tot=(14+1.35*(l-1))*E.k,q=E.st[0]+E.st[1]+E.st[2];
 return{name:E.n,look:{...E.look,t:pan(E.set,E.sans)},lvl:l,hp:Math.round((60+8.2*(l-1))*E.k),f:Math.round(tot*E.st[0]/q),a:Math.round(tot*E.st[1]/q),v:Math.round(tot*E.st[2]/q),wp:[...E.wp],sk:[...E.sk],pet:E.pet||''}};
// une partie commencée avant la carrière garde tous ses écrans ouverts
const init=S=>{S.car??={n:0,v:0,h:[]};S.ouv??=S.gs.length?{n:PORTES.length,vu:PORTES.length,r:2}:{n:0,vu:0,r:2};if(S.ouv.r!==2)S.ouv={n:S.ouv.n>=PORTES.length?PORTES.length:0,vu:0,r:2}; // r : ordre des écrans
 
 const m=Math.max(0,...S.gs.map(g=>g.lvl));const c=S.comptes?.combats||0,va=p=>p.cb?c>=p.cb:m>=p.niv;while(S.ouv.n<PORTES.length&&va(PORTES[S.ouv.n]))S.ouv.n++;return S};
const ouvert=(S,id)=>{const i=PORTES.findIndex(p=>p.id===id);return i<0||S.ouv.n>i};
const etape=S=>ETAPES[S.car.n]||null,pret=S=>!!etape(S)&&S.car.v>=etape(S).but;
const victoire=S=>{const E=etape(S);if(E&&S.car.v<E.but)S.car.v++};
// champion battu : donne la récompense et passe à l'arène suivante
const passe=(S,g,jour)=>{const i=S.car.n,E=ETAPES[i],o={i,s:E.gain.s||0,c:E.gain.c,p:E.gain.p};S.car.n++;S.car.v=0;S.car.h.push({i,g:g.name,l:g.lvl,d:jour});
 if(!S.tenues.includes(E.t)){S.tenues.push(E.t);o.t=E.t}else o.s+=TENUES.PRIX[TENUES.items[E.t].rar]/2;
 S.bourse+=o.s;if(o.c)S.coffres[o.c]=(S.coffres[o.c]||0)+1;if(o.p)S.potions[o.p]=(S.potions[o.p]||0)+1;return o};
return{ETAPES,PORTES,N,DEF,champion,init,ouvert,etape,pret,victoire,passe}})();
