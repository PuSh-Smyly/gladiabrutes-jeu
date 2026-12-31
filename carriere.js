/* La carrière de « Sable et gnons » : sept arènes, douze champions jusqu'au niveau 50, puis cinq légendes tous les dix niveaux, et l'ouverture progressive du jeu (aucun dessin).
   Dans la partie : S.car = {n : champions battus, v : victoires dans l'arène du moment, h : exploits, def, defj : défenses du titre}
   et S.ouv = {n : dernier écran ouvert, vu : dernier écran annoncé}.
   La carrière appartient à l'écurie : n'importe quel gladiateur peut la faire avancer.
   Les champions battus sont notés par leur place dans ETAPES : n'en ajouter qu'à la fin (niveau 110, 120…).
   Réglages : ROUTE (nombre de champions avant les légendes), ETAPES (but : victoires à réunir, niv : niveau du champion, k : dureté, st : stats), PORTES (ouverture de chaque écran : cb combats livrés, ou niv niveau du meilleur gladiateur). */
window.CARRIERE=(()=>{
const look=o=>({v:3,sex:0,corps:2,skin:2,face:0,hair:1,hc:0,beard:0,lips:0,eye:0,scar:0,war:0,paint:0,freck:0,top:0,topc:0,model:0,cloth:0,motif:0,belt:0,...o});
// panoplie portée : s sans les pièces « sans », avec d'autres pièces « plus »
const pan=(s,sans=[],plus=[])=>Object.fromEntries([...TENUES.deSet(s),...plus].map(k=>[TENUES.items[k].slot,k]).filter(([x,k])=>plus.includes(k)||!sans.includes(x)));
const ROUTE=12;
// st : parts de force, agilité, vitesse. bt : animaux. gain : s sesterces, c coffre, p potion. La pièce t du champion est donnée en plus.
const ETAPES=[
 {ar:'fosse',but:3,niv:3,n:'Louchard',titre:'le Cuistot de la Fosse',mot:'Il cuisine pour les gladiateurs. Certains ont préféré se battre.',
  defi:'Ici, c’est moi qui sers les gnons. Entrée, plat, dessert.',perdu:'Bon. Je retourne à mes marmites.',
  look:look({corps:5,skin:1,face:3,hc:2,beard:4,cloth:1}),set:'cuistot',sans:['dos'],wp:['gourdin','couteau'],sk:['ail'],st:[5,3,3],k:0.82,t:'cuistot_tete',gain:{s:80,p:2}},
 {ar:'jardins',but:5,niv:6,n:'Hortensia',titre:'la Gardienne des fleurs',mot:'Interdiction de marcher sur la pelouse. Interdiction de saigner dessus aussi.',
  defi:'Tes sandales. Sur ma pelouse. Dégaine.',perdu:'D’accord. Mais tu passes par l’allée.',
  look:look({sex:1,corps:3,skin:3,face:2,hair:19,hc:3,lips:2,eye:2,top:4,topc:6,cloth:6,model:3,belt:1}),set:'legion',sans:['tete'],wp:['lance','faucille'],sk:['allonge','riposte'],st:[3,5,4],k:0.8,t:'legion_epaules',gain:{s:120,c:'bois'}},
 {ar:'ponton',but:8,niv:10,n:'Morvan',titre:'le Rétiaire des marées',mot:'Il pêche au filet. Surtout des gladiateurs.',
  defi:'La mer monte dans une heure. Ça me laisse le temps de déjeuner après.',perdu:'Belle prise. Je me rejette à l’eau.',
  look:look({corps:3,skin:3,face:5,hair:9,hc:7,beard:2,eye:3,cloth:8,model:5}),set:'maree',wp:['trident','filet'],sk:['filets','anguille','antidote'],st:[4,4,4],k:0.85,t:'maree_tete',gain:{s:180,c:'bronze'}},
 {ar:'canyon',but:12,niv:14,n:'Sirocca',titre:'le Dard du canyon',mot:'Elle pique une fois. En général, ça suffit.',
  defi:'Écoute l’écho : il dit déjà que tu as perdu.',perdu:'L’écho s’est trompé. Trois fois.',
  look:look({sex:1,corps:2,skin:4,face:7,hair:21,hc:0,lips:4,eye:5,war:2,paint:4,top:2,topc:5,cloth:5,model:2,belt:2}),set:'scorpion',wp:['cimeterre','dague','shuriken'],sk:['venin','sable','felin'],st:[3,5,5],k:0.95,t:'scorpion_tete',gain:{s:250,c:'bronze'}},
 {ar:'glace',but:15,niv:18,n:'Bjarnulf',titre:'le Loup du lac',mot:'Il est venu à pied du Nord. Il cherchait un endroit frais.',
  defi:'Il fait doux aujourd’hui. Ça va te faire de la buée, une hache.',perdu:'Hm. Tu ferais un bon ours.',
  look:look({corps:6,skin:0,face:4,hair:17,hc:4,beard:6,eye:3,scar:6,cloth:12}),set:'meute',wp:['hache2','hache','hachettes'],sk:['cri','bois','boeuf'],st:[6,3,3],k:0.97,t:'meute_tete',gain:{s:400,c:'or'}},
 {ar:'volcan',but:20,niv:22,n:'Cendrine',titre:'la Fille du cratère',mot:'Elle prend ses bains dans la lave. Elle trouve l’eau trop tiède.',
  defi:'Approche. Non, plus près. Tu sens le grillé, là ?',perdu:'Tu m’as refroidie. Personne n’avait réussi.',
  look:look({sex:1,corps:4,skin:5,face:4,hair:5,hc:6,lips:5,eye:6,war:6,paint:4,top:2,topc:13,cloth:13,model:5,belt:2}),set:'volcan',wp:['marteau','fleau','masse'],sk:['cogneur','souffle','furie','armure'],st:[5,3,4],k:0.78,t:'volcan_tete',gain:{s:600,c:'or'}},
 {ar:'jardins',but:25,niv:26,n:'Narcisse',titre:'le Beau des allées',mot:'Il se recoiffe avant chaque combat. Certains adversaires sont morts de vieillesse.',
  defi:'Vise où tu veux, sauf le visage. C’est mon gagne-pain.',perdu:'Tu m’as décoiffé. Personne n’avait osé.',
  look:look({corps:3,skin:2,face:7,hair:10,hc:4,eye:3,cloth:1,model:4}),set:'legion',sans:['tete'],plus:['fleurs'],wp:['epee','fouet','couteaux'],sk:['regard','anguille','lame','felin','leste'],st:[4,5,4],k:1.07,t:'legion_torse',gain:{s:750,c:'bronze'}},
 {ar:'ponton',but:30,niv:30,n:'Berthe',titre:'la Capitaine sans bateau',mot:'Son navire a coulé il y a dix ans. Elle est toujours à la barre.',
  defi:'Monte à bord ! Attention à la marche, elle est sous l’eau.',perdu:'Un capitaine coule avec son ponton. Tu m’aides à remonter ?',
  look:look({sex:1,corps:5,skin:2,face:3,hair:19,hc:5,eye:3,cloth:9}),set:'maree',sans:['tete','torse'],plus:['mariniere'],wp:['rame','amphore','filet','boulet'],sk:['cogneur','boeuf','bois','tortue','poings'],st:[6,3,3],k:1.11,t:'maree_torse',gain:{s:900,c:'or'}},
 {ar:'canyon',but:35,niv:35,n:'Nour',titre:'la Meneuse de hyènes',mot:'Elle a apprivoisé deux hyènes. Depuis, plus personne n’ose raconter de blague.',
  defi:'Elles n’ont pas mangé depuis hier. Moi non plus, remarque.',perdu:'Elles te suivent déjà. Traîtresses.',
  look:look({sex:1,corps:1,skin:5,face:2,hair:13,hc:0,lips:4,eye:5,war:5,paint:2,top:1,topc:4,cloth:4,model:3,belt:1}),set:'scorpion',sans:['tete','dos'],wp:['fouet','lance','sica','fronde'],sk:['dresseur','duo','sable','faucon','vent'],bt:[['hyene',2]],st:[3,4,5],k:0.96,t:'scorpion_torse',gain:{s:1100,c:'bronze'}},
 {ar:'glace',but:40,niv:40,n:'Ragnhild',titre:'l’Avalanche',mot:'Elle a éternué une fois en montagne. Il en reste la moitié.',
  defi:'Je préviens : quand je commence à descendre, je ne sais pas m’arrêter.',perdu:'D’habitude, quand je tombe, il y a quelqu’un dessous.',
  look:look({sex:1,corps:6,skin:0,face:4,hair:20,hc:4,eye:3,scar:3,cloth:12}),set:'meute',sans:['tete'],wp:['massue','hache2','boulet','enclume'],sk:['montagne','cri','bois','souffle','cogneur'],bt:[['ours',1]],st:[6,3,3],k:0.9,t:'meute_dos',gain:{s:1300,c:'or'}},
 {ar:'volcan',but:40,niv:45,n:'Basalte',titre:'l’Enclume du volcan',mot:'Un jour, la lave l’a touché. C’est elle qui a refroidi.',
  defi:'Tape le premier coup. J’aime bien commencer par rire.',perdu:'Une fissure. Trois cents ans que j’attendais ça.',
  look:look({corps:6,skin:6,face:4,hair:0,scar:5,eye:6,war:4,paint:0,cloth:13}),set:'volcan',sans:['tete'],wp:['enclume','marteau','fleau','masse','espadon'],sk:['armure','bois','volcan','dosmur','poings','boeuf'],st:[6,2,4],k:0.94,t:'volcan_torse',gain:{s:1600,c:'or'}},
 {ar:'cirque',but:50,niv:50,n:'Maximilien',titre:'l’Invaincu du Grand Cirque',mot:'Deux cent douze victoires. Il a arrêté de compter ses dents, pas les tiennes.',
  defi:'Le public est venu pour moi. Il restera pour te voir tomber.',perdu:'Écoute-les. C’est ton nom qu’ils crient, maintenant.',
  look:look({corps:4,skin:3,face:2,hair:3,hc:4,beard:2,eye:3,scar:2,cloth:2}),set:'or',wp:['espadon','glaive','javelots','hallebarde','epee','marteau'],sk:['bouclier','sens','lame','faible','prise','souffle','foule','hercule','titan'],st:[5,4,4],k:0.94,t:'or_tete',gain:{s:3000,c:'or'}},
 // les légendes, après le Grand Cirque
 {ar:'fosse',but:50,niv:60,n:'Clotilde',titre:'la Doyenne de la Fosse',mot:'Elle est dans la fosse depuis soixante-dix ans. Elle cherche toujours la sortie.',
  defi:'Approche, mon petit. Plus près : j’entends mal quand ça craque.',perdu:'Et voilà, j’ai raté l’heure de ma sieste.',
  look:look({sex:1,corps:2,skin:1,face:6,hair:11,hc:5,eye:4,top:3,topc:11,cloth:11,model:1}),set:'recrue',sans:['torse'],plus:['tortue'],wp:['baton','couteau','massue','faux','hachettes'],sk:['sens','riposte','potion','ail','miracule','chapardeur','antidote','ecole'],st:[4,5,4],k:1,t:'lune_jambes',gain:{s:3500,c:'or'}},
 {ar:'canyon',but:50,niv:70,n:'Gaspard',titre:'le Berger sans moutons',mot:'Il avait trente moutons et trois chiens. Il lui reste trois chiens bien nourris.',
  defi:'Couché ! Pas vous, les chiens. Toi.',perdu:'Même les chiens applaudissent. Enfin, ils bavent.',
  look:look({corps:4,skin:3,face:6,hair:16,hc:1,beard:6,eye:1,cloth:6,model:5}),set:'meute',sans:['tete','dos'],wp:['baton','gourdin','fronde','faucille','lance'],sk:['dresseur','duo','faucon','vent','titan','cri','bois'],bt:[['chien',3]],st:[5,3,4],k:1.23,t:'lune_bras',gain:{s:4000,c:'or'}},
 {ar:'glace',but:60,niv:80,n:'Isaure',titre:'la Dame de la nuit polaire',mot:'Six mois de nuit, six mois de mauvaise humeur. Tu tombes pendant les deux.',
  defi:'Marche doucement. Le lac dort, et il se réveille en craquant.',perdu:'Tiens, le jour se lève. C’est toi qui as fait ça ?',
  look:look({sex:1,corps:2,skin:0,face:7,hair:17,hc:5,lips:3,eye:4,war:3,paint:3,top:1,topc:10,cloth:10,model:4,belt:6}),set:'lune',wp:['faux','cimeterre','shuriken','dague','epee'],sk:['roseau','felin','venin','faible','leste','premier','anguille','lame'],st:[4,5,5],k:0.93,t:'lune_tete',gain:{s:5000,c:'or'}},
 {ar:'volcan',but:60,niv:90,n:'Fulgor',titre:'le Fils de l’orage',mot:'La foudre est tombée sur lui deux fois. La deuxième, c’était pour s’excuser.',
  defi:'Compte entre l’éclair et le tonnerre. J’arrive au milieu.',perdu:'Plus une étincelle. Tu m’as éteint.',
  look:look({corps:4,skin:4,face:5,hair:5,hc:4,beard:3,eye:5,war:2,paint:4,cloth:5,model:3,belt:3}),set:'lune',sans:['tete','bas','jambes'],plus:['legion_jambes'],wp:['marteau','javelots','hallebarde','hache','fleau','espadon'],sk:['foudre','vent','doublé','furie','cogneur','chance','souffle','boeuf'],st:[5,3,6],k:1.29,t:'lune_torse',gain:{s:6000,c:'or'}},
 {ar:'cirque',but:70,niv:100,n:'Primus',titre:'le Tout Premier',mot:'Il a gagné le premier combat de l’histoire. Il attend le deuxième.',
  defi:'Avant moi, l’arène n’était qu’un tas de sable. Montre-moi ce que vous en avez fait.',perdu:'Alors c’est toi, la suite.',
  look:look({corps:4,skin:4,face:6,hair:2,hc:5,beard:5,eye:5,scar:2,cloth:1}),set:'or',sans:['tete'],plus:['mythe'],wp:['glaive','espadon','trident','hache2','javelots','marteau','massue'],sk:['hercule','boeuf','armure','casque','sens','lame','grace','miracule','sangsue','regard'],bt:[['lion',1]],st:[5,4,4],k:1.11,t:'or_dos',gain:{s:10000,c:'or'}}];
const PORTES=[
 {id:'ecurie',cb:1,n:'L’écurie',mot:'Tu as deux places libres : recrute d’autres gladiateurs dès maintenant. Chacun a ses propres combats, qui reviennent toutes les trois heures, et tous font avancer la même carrière.',go:['tab','ecurie'],bt:'Voir l’écurie'},
 {id:'boutique',cb:3,n:'La boutique',mot:'Des tenues, des coffres, des potions, et deux sortes de quêtes : celles de chaque gladiateur et celles de l’écurie. La première : un gladiateur qui livre ses six combats le jour de son arrivée gagne une grande potion, qui en donne six de plus.',go:['bout','quetes'],bt:'Voir les quêtes'},
 {id:'armes',niv:2,n:'La caserne',mot:'Toutes les armes et les capacités du jeu, avec leurs forces et leurs défauts. Celles que tu n’as pas encore restent dans l’ombre.',go:['tab','armes'],bt:'Voir la caserne'},
 {id:'tournoi',niv:3,n:'Les tournois',mot:'Chaque soir à 20 h, un tournoi oppose les brutes du même rang : gagne la finale, et tu pourras monter de rang. L’après-midi, le tournoi quotidien mélange tout le monde, pour des sesterces et un trophée. Gagner un tournoi donne aussi des crédits violets.',go:['tab','tournoi'],bt:'Voir les tournois'},
 {id:'raid',niv:4,n:'Les raids',mot:'Une fois par jour, toute l’écurie part ensemble contre un boss géant. Plus vous êtes nombreux et forts, mieux ça se passe. Il rapporte des crédits violets, qui agrandissent l’écurie.',go:['tab','raid'],bt:'Voir le boss du jour'},
 {id:'clans',niv:5,n:'Les clans',mot:'Fonde ton clan ou rejoins celui d’un ami pour les guerres de saison.',go:['tab','clans'],bt:'Voir les clans'}];
const N=ETAPES.length,DEF={s:60};
// vie et stats d'un gladiateur moyen de ce niveau (mesurées le 31 décembre 2026), multipliées par la dureté k et réparties selon st
const champion=(i,niv)=>{const E=ETAPES[i],l=niv||E.niv,n=l-1,tot=(13+2.2*n+.011*n*n)*E.k,q=E.st[0]+E.st[1]+E.st[2];
 return{name:E.n,look:{...E.look,t:pan(E.set,E.sans,E.plus)},lvl:l,hp:Math.round((60+11.5*n+.033*n*n)*E.k),f:Math.round(tot*E.st[0]/q),a:Math.round(tot*E.st[1]/q),v:Math.round(tot*E.st[2]/q),wp:[...E.wp],sk:[...E.sk],bt:(E.bt||[]).map(b=>[...b])}};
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
return{ETAPES,ROUTE,PORTES,N,DEF,champion,init,ouvert,etape,pret,victoire,passe}})();
