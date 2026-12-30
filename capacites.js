/* Les capacités de « Sable et gnons » : fiches, raretés, réglages et médaillons (CAPAS).
   rar : 0 commune, 1 rare, 2 légendaire. fam : rayon du mur. v : tous les réglages d'équilibrage (les textes les relisent).
   txt : une ligne. det : l'explication de la fiche. contre : la contrepartie, s'il y en a une.
   mul : multiplie une statistique en combat (f force, a agilité, v vitesse, hp vie). croit : [stat, tout de suite, à chaque niveau].
   veut : n'est proposée que si le gladiateur a un animal. arme : familles d'armes concernées (moins proposée s'il n'en a pas).
   Les effets en combat sont dans regles.js, leur mise en scène dans moteur3d.js. */
window.FAMCAPAS={corps:'Entraînement',colosse:'Dons à double tranchant',arme:'Maîtrise des armes',equip:'Équipement',reflexe:'Réflexes',rage:'Force de frappe',vie:'Vie et potions',ruse:'Ruses et poisons',bete:'Animaux',public:'Voix et public'};
window.CAPAS=(()=>{
const p=x=>Math.round(x*100)+' %',C={
 // entraînement : +1 à chaque niveau
 hercule:{n:'Sang de taureau',fam:'corps',rar:1,croit:['f',5,1],txt:'+5 force, puis +1 à chaque niveau',det:'+5 force tout de suite, puis +1 à chaque niveau gagné.'},
 felin:{n:'Pieds de chat',fam:'corps',rar:1,croit:['a',5,1],txt:'+5 agilité, puis +1 à chaque niveau',det:'+5 agilité tout de suite, puis +1 à chaque niveau gagné.'},
 vent:{n:'Vent dans les sandales',fam:'corps',rar:1,croit:['v',5,1],txt:'+5 vitesse, puis +1 à chaque niveau',det:'+5 vitesse tout de suite, puis +1 à chaque niveau gagné.'},
 boeuf:{n:'Santé de fer',fam:'corps',rar:1,croit:['hp',30,10],txt:'+30 vie, puis +10 de plus à chaque niveau',det:'+30 vie tout de suite, puis +10 de plus à chaque niveau gagné.'},
 ecole:{n:'Bon élève',fam:'corps',rar:1,v:{xp:1},txt:'progresse plus vite',det:'+1 d’expérience à chaque victoire, à l’arène comme au tournoi.',contre:'N’aide pas pendant le combat.'},
 // dons
 volcan:{n:'Colère du volcan',fam:'colosse',rar:2,mul:{f:1.8,a:.75},txt:'force +80 %, mais agilité −25 %',det:'Force +80 %.',contre:'Agilité −25 % : il esquive et vise moins bien.'},
 roseau:{n:'Danse du roseau',fam:'colosse',rar:2,mul:{a:3,hp:.92},txt:'agilité triplée, mais vie −8 %',det:'Agilité triplée : il esquive et vise bien mieux.',contre:'Vie −8 %.'},
 foudre:{n:'Fils de la foudre',fam:'colosse',rar:2,mul:{v:2,f:.9},txt:'vitesse doublée, mais force −10 %',det:'Vitesse doublée.',contre:'Force −10 %.'},
 montagne:{n:'Montagne de chair',fam:'colosse',rar:2,mul:{hp:1.5,v:.85},txt:'vie +50 %, mais vitesse −15 %',det:'Vie +50 %.',contre:'Vitesse −15 % : il frappe moins souvent.'},
 // armes
 leste:{n:'Main leste',fam:'arme',rar:0,arme:['legere'],v:{d:1.35,s:.76},txt:'armes légères plus vives',det:()=>`Armes légères : ${p(1-C.leste.v.s)} plus rapides et ${p(C.leste.v.d-1)} de dégâts en plus.`},
 lame:{n:'Maître de lame',fam:'arme',rar:0,arme:['lame'],v:{d:1.25},txt:'grandes lames plus fortes',det:()=>`Grandes lames : ${p(C.lame.v.d-1)} de dégâts en plus.`},
 cogneur:{n:'Cogneur de métier',fam:'arme',rar:0,arme:['choc'],v:{d:1.15,stun:.08},txt:'armes contondantes plus fortes',det:()=>`Armes contondantes : ${p(C.cogneur.v.d-1)} de dégâts en plus, et sonnent plus souvent (+${p(C.cogneur.v.stun)}).`},
 allonge:{n:'Bras à rallonge',fam:'arme',rar:0,arme:['hast','souple'],v:{d:1.2,avant:.2},txt:'armes longues et souples plus fortes',det:()=>`Armes longues et souples : ${p(C.allonge.v.d-1)} de dégâts en plus, et frappent le premier plus souvent (+${p(C.allonge.v.avant)}).`},
 faucon:{n:'Œil de faucon',fam:'arme',rar:0,arme:['jet'],v:{d:1.4,hit:.1},txt:'lancers plus forts et précis',det:()=>`Tout ce qu’il lance fait ${p(C.faucon.v.d-1)} de dégâts en plus et rate moins souvent. Vaut aussi pour l’arme qu’il jette sur l’adversaire.`},
 prise:{n:'Prise de fer',fam:'arme',rar:0,v:{d:1.16},txt:'ne lâche jamais son arme',det:()=>`Impossible de le désarmer ou de lui voler son arme. Avec une arme en main, ${p(C.prise.v.d-1)} de dégâts en plus.`},
 titan:{n:'Bras de titan',fam:'arme',rar:1,v:{s:.62},txt:'manie les armes lourdes bien plus vite',det:()=>`Armes lourdes ${p(1-C.titan.v.s)} plus rapides.`},
 arsenal:{n:'Arsenal ambulant',fam:'arme',rar:1,v:{d:1.15},txt:'toujours une arme en main',det:()=>`Il entre une arme à la main et en ressort une aussitôt qu’il l’a perdue ou lancée. ${p(C.arsenal.v.d-1)} de dégâts en plus avec une arme.`},
 crochus:{n:'Doigts crochus',fam:'arme',rar:0,v:{p:.35,d:1.12},txt:'désarme plus souvent',det:()=>`À chaque coup porté, ${p(C.crochus.v.p)} de chances de plus de faire lâcher l’arme adverse. Contre un adversaire sans arme, ${p(C.crochus.v.d-1)} de dégâts en plus.`},
 chapardeur:{n:'Chapardeur',fam:'arme',rar:2,v:{p:.6,n:3,d:1.6},txt:'vole l’arme de l’adversaire',det:()=>`À chaque coup au contact, ${p(C.chapardeur.v.p)} de chances d’arracher l’arme adverse et de s’en servir. ${C.chapardeur.v.n} fois par combat au plus. Une arme volée fait ${p(C.chapardeur.v.d-1)} de dégâts en plus.`},
 // équipement
 bouclier:{n:'Bouclier rond',fam:'equip',rar:1,v:{p:.2,deux:.12,casse:.12},txt:'bloque des coups',det:()=>`Bloque ${p(C.bouclier.v.p)} des coups (${p(C.bouclier.v.deux)} avec une arme à deux mains).`,contre:'Une arme lourde peut le lui arracher pour le reste du combat.'},
 armure:{n:'Cuirasse de bronze',fam:'equip',rar:1,v:{d:.76},mul:{v:.94},txt:'beaucoup moins de dégâts',det:()=>`${p(1-C.armure.v.d)} de dégâts en moins.`,contre:'Vitesse −6 % : ça pèse.'},
 casque:{n:'Casque à crête',fam:'equip',rar:0,v:{crit:.35,stun:.5,d:.95},txt:'protège des critiques et des chocs',det:()=>`Les coups critiques lui font bien moins mal et il est sonné deux fois moins souvent. ${p(1-C.casque.v.d)} de dégâts en moins sur le reste.`},
 filets:{n:'Filets du rétiaire',fam:'equip',rar:1,v:{n:2,p:.25,hit:.85,tours:1},txt:'deux filets par combat',det:()=>`Il emporte ${C.filets.v.n} filets, en plus de ses armes. Pris dedans, l’adversaire perd un tour et n’esquive plus : il l’attaque dans la foulée.`},
 tortue:{n:'Dos de tortue',fam:'equip',rar:0,v:{d:.88},txt:'encaisse mieux',det:()=>`${p(1-C.tortue.v.d)} de dégâts en moins, sans contrepartie.`},
 // réflexes
 sens:{n:'Sixième sens',fam:'reflexe',rar:1,v:{p:.32},txt:'frappe avant d’être attaqué',det:()=>`${p(C.sens.v.p)} de chances de frapper pendant que l’adversaire arrive, avec n’importe quelle arme ou à mains nues. Une fois sur deux, ça l’arrête net.`},
 riposte:{n:'Mauvais caractère',fam:'reflexe',rar:0,v:{p:.2},txt:'contre souvent',det:()=>`Attaqué au contact, ${p(C.riposte.v.p)} de chances de plus de rendre le coup aussitôt.`},
 anguille:{n:'Huilé comme une anguille',fam:'reflexe',rar:0,v:{p:.12},txt:'esquive davantage',det:()=>`+${p(C.anguille.v.p)} de chances d’esquiver chaque coup.`},
 bois:{n:'Tête de bois',fam:'reflexe',rar:0,v:{d:.94},txt:'jamais sonné',det:()=>`Impossible de le sonner ou de le faire trébucher. Et comme il a la tête dure, ${p(1-C.bois.v.d)} de dégâts en moins.`},
 doublé:{n:'Et une de plus',fam:'reflexe',rar:0,v:{p:.13},txt:'enchaîne plus de coups',det:()=>`+${p(C.doublé.v.p)} de chances d’enchaîner, et un coup de plus au maximum. Vaut aussi avec une arme lourde.`},
 // force de frappe
 poings:{n:'Poings d’airain',fam:'rage',rar:1,v:{d:8.8,s:.74},txt:'mains nues fortes et rapides',det:'À mains nues, il frappe presque deux fois plus fort et nettement plus vite.'},
 chance:{n:'Osselet porte-bonheur',fam:'rage',rar:0,v:{p:.16},txt:'plus de coups critiques',det:()=>`+${p(C.chance.v.p)} de chances de coup critique.`},
 faible:{n:'Point faible',fam:'rage',rar:1,v:{m:2.6,p:.1},txt:'critiques dévastateurs',det:()=>`Ses coups critiques font ×${C.faible.v.m.toLocaleString('fr')} au lieu de ×1,8, et tombent un peu plus souvent.`},
 grace:{n:'Coup de grâce',fam:'rage',rar:0,v:{seuil:.45,d:1.6},txt:'achève les blessés',det:()=>`${p(C.grace.v.d-1)} de dégâts en plus quand l’adversaire a moins de ${p(C.grace.v.seuil)} de sa vie.`},
 dosmur:{n:'Dos au mur',fam:'rage',rar:0,v:{seuil:.45,d:1.4},txt:'plus fort quand il est blessé',det:()=>`${p(C.dosmur.v.d-1)} de dégâts en plus quand il lui reste moins de ${p(C.dosmur.v.seuil)} de vie.`},
 premier:{n:'Départ canon',fam:'rage',rar:0,v:{d:1.35},txt:'attaque en premier, très fort',det:()=>`Il commence toujours. Sa première attaque est plus précise et fait ${p(C.premier.v.d-1)} de dégâts en plus.`},
 furie:{n:'Pluie de gnons',fam:'rage',rar:2,v:{n:5,d:.9,p:.16,bas:.5},txt:'cinq coups d’un seul élan',det:()=>`Une fois par combat, il se déchaîne : ${C.furie.v.n} coups de plus à la suite, à ${p(C.furie.v.d)} de leur force.`},
 // vie et potions
 souffle:{n:'Second souffle',fam:'vie',rar:1,v:{seuil:.3,soin:.28},txt:'se soigne quand ça va mal',det:()=>`Une fois par combat, sous ${p(C.souffle.v.seuil)} de vie, il récupère ${p(C.souffle.v.soin)} de sa vie. Sans perdre de tour.`},
 ail:{n:'Cure d’ail',fam:'vie',rar:0,v:{soin:.018},txt:'se soigne un peu à chaque tour',det:()=>`Récupère ${(C.ail.v.soin*100).toLocaleString('fr')} % de sa vie à chaque tour.`},
 potion:{n:'Potion de vie',fam:'vie',rar:0,v:{seuil:.5,soin:.3},txt:'une fiole à boire par combat',det:()=>`Sous ${p(C.potion.v.seuil)} de vie, il boit sa fiole et récupère ${p(C.potion.v.soin)} de sa vie.`,contre:'Boire lui prend un tour.'},
 mystere:{n:'Potion mystère',fam:'vie',rar:0,v:{n:2,p:.3,soin:.25,rage:1.45,vite:.62,mal:.08,tours:4},txt:'deux fioles, effet au hasard',det:()=>`${C.mystere.v.n} fioles sans étiquette. Au hasard : ${p(C.mystere.v.soin)} de vie, une rage (${p(C.mystere.v.rage-1)} de dégâts en plus) ou un coup de fouet (bien plus rapide) pendant ${C.mystere.v.tours} tours.`,contre:'Une fois sur six, c’est du vinaigre : il perd un peu de vie.'},
 sangsue:{n:'Buveur de gnons',fam:'vie',rar:2,v:{p:.4},txt:'se soigne en frappant',det:()=>`Récupère en vie ${p(C.sangsue.v.p)} des dégâts qu’il inflige.`},
 miracule:{n:'Miraculé',fam:'vie',rar:2,v:{soin:.33},txt:'survit au coup fatal',det:()=>`Une fois par combat, le coup qui devait l’achever le met seulement à terre. Il se relève avec ${p(C.miracule.v.soin)} de sa vie.`},
 // ruses et poisons
 venin:{n:'Lame empoisonnée',fam:'ruse',rar:1,v:{p:.4,d:.032,tours:4},txt:'empoisonne l’adversaire',det:()=>`${p(C.venin.v.p)} de chances par coup, même à mains nues (il a mis du poison partout). L’adversaire perd ${(C.venin.v.d*100).toLocaleString('fr')} % de sa vie par tour pendant ${C.venin.v.tours} tours.`},
 antidote:{n:'Estomac de fer',fam:'ruse',rar:0,v:{pot:1.5,d:.92},txt:'digère poison et potions',det:()=>`Insensible au poison et au vinaigre, saigne deux fois moins, et ses potions soignent ${p(C.antidote.v.pot-1)} de plus. ${p(1-C.antidote.v.d)} de dégâts en moins.`},
 sable:{n:'Sable dans les yeux',fam:'ruse',rar:0,v:{n:2,p:.35,moins:.25,tours:3},txt:'aveugle l’adversaire',det:()=>`${C.sable.v.n} fois par combat, il jette du sable au visage : l’adversaire rate bien plus souvent pendant ${C.sable.v.tours} tours. Ne prend pas de tour.`},
 // animaux
 dresseur:{n:'Dresseur',fam:'bete',rar:0,veut:1,v:{hp:1.25,d:1.2},txt:'animaux plus forts et plus résistants',det:()=>`Chacun de ses animaux a ${p(C.dresseur.v.hp-1)} de vie et ${p(C.dresseur.v.d-1)} d’attaque en plus.`},
 duo:{n:'Chasse en duo',fam:'bete',rar:1,veut:1,v:{p:.45},txt:'l’animal attaque avec lui',det:()=>`Après son attaque, ${p(C.duo.v.p)} de chances que l’un de ses animaux attaque aussitôt. Deux hyènes y vont ensemble.`},
 bete:{n:'Ami des bêtes',fam:'bete',rar:1,v:{p:.5,taille:.6},txt:'charme les animaux',det:()=>`Sans animal, un petit chien errant combat à ses côtés. Et l’animal adverse refuse de l’attaquer ${p(C.bete.v.p)} du temps.`},
 // voix et public
 cri:{n:'Cri de stentor',fam:'public',rar:0,v:{seuil:.5},txt:'étourdit l’adversaire',det:'Dès l’entrée, un cri terrible : l’adversaire perd son premier tour. Il recommence une fois, quand il passe sous la moitié de sa vie.'},
 regard:{n:'Regard de marbre',fam:'public',rar:0,v:{n:5,d:.7},txt:'intimide l’adversaire',det:()=>`Les ${C.regard.v.n} premiers coups reçus font ${p(1-C.regard.v.d)} de dégâts en moins.`},
 foule:{n:'Chouchou des gradins',fam:'public',rar:2,v:{p:.3,d:5,niv:.8,stun:.3},txt:'le public lance des amphores',det:()=>`À chacun de ses tours, ${p(C.foule.v.p)} de chances que la foule lance une amphore sur l’adversaire. Elle peut le sonner.`}
};
// médaillons, dans un carré de -10 à 10 ; e : trait clair
const e='fill="none" stroke="#241236" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"',J='#ffe29a';
const I={
 hercule:`<path d="M-10-8q0 8 6 8h8q6 0 6-8-3 3-6 3h-8q-3 0-6-3z"/><path d="M-5 0h10l-2 9h-6z"/>`,
 felin:'<ellipse cx="0" cy="4" rx="5.5" ry="4.6"/><circle cx="-7" cy="-1" r="2.5"/><circle cx="-2.6" cy="-6" r="2.6"/><circle cx="2.6" cy="-6" r="2.6"/><circle cx="7" cy="-1" r="2.5"/>',
 vent:'<path d="M-2-9h6v8l6 4v5H-4v-5z"/><path d="M-4-7l-7 2 5 1-5 2 5 1-4 2 6 0z"/>',
 boeuf:'<path d="M0 9q-17-12-8-17 5-2 8 4 3-6 8-4 9 5-8 17z"/><path d="M-1.5-3h3v3h3v3h-3v3h-3V3h-3V0h3z" fill="#ffe29a"/>',
 ecole:'<path d="M-10-6q6-3 10 1 4-4 10-1V7q-6-3-10 1-4-4-10-1z"/><path d="M0-4V7" stroke="#ffe29a" stroke-width="1.5"/>',
 volcan:'<path d="M-10 9l6-11h8l6 11z"/><path d="M-3-3q-3-4 0-7 1 3 3 3 0-2 2-4 3 4 1 8z"/>',
 roseau:`<path d="M-6 9q8-8 2-18M0 9q9-9 5-16M6 9q5-5 4-11" ${e}/>`,
 foudre:'<path d="M3-11L-8 2h6l-3 9L8-3H2z"/>',
 montagne:'<path d="M-11 9L-3-8l4 7 3-4 7 14z"/><path d="M-3-8l3 5-2 1-2-1-2 1z" fill="#ffe29a"/>',
 leste:`<path d="M-8 8L6-8l1 5L-5 9z"/><path d="M-9-3h6M-10 1h4" ${e}/>`,
 lame:'<path d="M-2-11h4L3 3h5v3H2v5h-4V6h-6V3h5z"/>',
 cogneur:'<path d="M-9 9l8-9 3 3-8 9z"/><circle cx="4" cy="-4" r="6"/><path d="M4-12v4M12-4H8M10-10l-3 3" stroke="#241236" stroke-width="2.5"/>',
 allonge:`<path d="M-9 9L5-5" ${e}/><path d="M3-9l8-2-2 8z"/>`,
 faucon:'<path d="M-11 0q11-13 22 0-11 13-22 0z"/><circle r="4.4" fill="#ffe29a"/><circle r="2"/>',
 prise:'<path d="M-2-11h4v5h-4zM-2 6h4v5h-4z"/><rect x="-8" y="-6" width="15" height="12" rx="4"/><path d="M-6-2H5M-6 2H5" stroke="#ffe29a" stroke-width="1.4"/>',
 titan:'<path d="M-9 6V0q3-9 8-9 4 0 3 4l-3 2q8-3 10 3 0 7-8 7z"/>',
 arsenal:`<path d="M-8 9L6-9M8 9L-6-9M0 10V-10" ${e}/>`,
 crochus:`<path d="M-6 9V2q0-6 5-6 5 0 5-4 0-3-3-3M-1-4q8-1 8 8M-1-1q3 0 3 7" ${e}/>`,
 chapardeur:'<path d="M-10-3q10-6 20 0-1 7-6 6-3 0-4-3-1 3-4 3-5 1-6-6z"/><circle cx="-4.5" cy="-1" r="1.5" fill="#ffe29a"/><circle cx="4.5" cy="-1" r="1.5" fill="#ffe29a"/>',
 bouclier:'<circle r="10"/><circle r="7" fill="#ffe29a"/><circle r="5.6"/><circle r="2" fill="#ffe29a"/>',
 armure:'<path d="M-9-8l5-2q4 4 8 0l5 2-2 6v10q-7 4-14 0V-2z"/><path d="M0-4v12M-5 1q5 3 10 0" fill="none" stroke="#ffe29a" stroke-width="1.6"/>',
 casque:'<path d="M-8 9V-1q0-8 8-8t8 8V9H3V1h-6v8z"/><path d="M-9-5q3-8 13-6-6 1-8 4z"/>',
 filets:`<path d="M-9-5q9-7 18 0L5 8h-10zM-5-8L2 8M5-8L-2 8M-8-1H8M-6 4H6" fill="none" stroke="#241236" stroke-width="2"/>`,
 tortue:'<path d="M-9 5q0-14 9-14t9 14z"/><path d="M-5 4l2-6h6l2 6M-3-2l3-5 3 5" fill="none" stroke="#ffe29a" stroke-width="1.4"/>',
 sens:'<path d="M-9 3Q0-6 9 3 0 11-9 3z"/><circle cy="3" r="2.6" fill="#ffe29a"/><path d="M0-10v4M-7-8l2 4M7-8l-2 4" stroke="#241236" stroke-width="2.4" stroke-linecap="round"/>',
 riposte:'<path d="M-10-3h10v-5l9 8-9 8V3h-10z" transform="rotate(180)"/>',
 anguille:'<path d="M-9 3q4-10 9-3t9-4" fill="none" stroke="#241236" stroke-width="4" stroke-linecap="round"/>',
 bois:'<path d="M-7 9V-4q0-6 7-6t7 6V9z"/><path d="M-3 6v-8M3 6v-8" stroke="#ffe29a" stroke-width="1.5"/><circle cy="-5" r="1.8" fill="#ffe29a"/>',
 doublé:'<circle cx="-5" cy="-3" r="5"/><circle cx="5" cy="4" r="5"/>',
 poings:'<path d="M-8-5q0-3 3-3 1-2 4-1 2-1 4 1 4-1 4 3v5q0 6-6 6h-5q-4-1-4-6z"/><path d="M-4-6v4M0-7v5M4-6v4" stroke="#ffe29a" stroke-width="1.2"/>',
 chance:'<path d="M-7-7h14v14h-14z"/><g fill="#ffe29a"><circle cx="-3" cy="-3" r="2"/><circle cx="3" cy="3" r="2"/></g>',
 faible:`<circle r="8" fill="none" stroke="#241236" stroke-width="2.6"/><circle r="3"/><path d="M0-11v5M0 6v5M-11 0h5M6 0h5" stroke="#241236" stroke-width="2.6"/>`,
 grace:'<path d="M-8-3q0-7 8-7t8 7q0 4-3 5v4h-10V2q-3-1-3-5zM-5 7h10v3H-5z"/><circle cx="-3.3" cy="-3" r="2" fill="#ffe29a"/><circle cx="3.3" cy="-3" r="2" fill="#ffe29a"/>',
 dosmur:'<path d="M3-10h8V10H3z"/><path d="M3-3h8M3 4h8M7-10v7M7 4v6" stroke="#ffe29a" stroke-width="1.2"/><circle cx="-5" cy="-6" r="3"/><path d="M-8-2h6l3 5-4 7h-3l1-5-4-1z"/>',
 premier:'<path d="M-10-9L2 0-10 9zM0-9L12 0 0 9z"/>',
 furie:'<g transform="scale(.55)"><path d="M-8-5q0-3 3-3 1-2 4-1 2-1 4 1 4-1 4 3v5q0 6-6 6h-5q-4-1-4-6z" transform="translate(-10 -9)"/><path d="M-8-5q0-3 3-3 1-2 4-1 2-1 4 1 4-1 4 3v5q0 6-6 6h-5q-4-1-4-6z" transform="translate(10 -7)"/><path d="M-8-5q0-3 3-3 1-2 4-1 2-1 4 1 4-1 4 3v5q0 6-6 6h-5q-4-1-4-6z" transform="translate(0 11)"/></g>',
 souffle:'<path d="M0 9q-18-13-7-17 5-1 7 4 2-5 7-4 11 4-7 17z"/>',
 ail:'<path d="M0-10q1 5 5 8 6 9-5 10-11-1-5-10 4-3 5-8z"/>',
 potion:'<path d="M-3-10h6v3H2v4q7 3 6 8-1 5-8 5t-8-5q-1-5 6-8v-4h-1z"/><path d="M-5 5h10" stroke="#ffe29a" stroke-width="2"/>',
 mystere:'<path d="M-3-10h6v3H2v4q7 3 6 8-1 5-8 5t-8-5q-1-5 6-8v-4h-1z"/><path d="M-2.4 2q0-2.4 2.4-2.4T2.4 2Q2.4 3.600 0 4.400M0 7v.2" fill="none" stroke="#ffe29a" stroke-width="1.7" stroke-linecap="round"/>',
 sangsue:'<path d="M0-10q8 9 8 13 0 7-8 7t-8-7q0-4 8-13z"/><path d="M-1 0h2v2.500h2.500v2H1V7h-2V4.500h-2.500v-2H-1z" fill="#ffe29a"/>',
 miracule:'<path d="M0-3q-3-7-10-6 1 9 8 9zM0-3q3-7 10-6-1 9-8 9z"/><path d="M-3 0h6l2 9h-10z"/><ellipse cy="-9" rx="4" ry="1.600" fill="none" stroke="#241236" stroke-width="1.700"/>',
 venin:'<path d="M-2-11h4l1 9h-6zM-6-2H6V1H-6zM-1.500 1h3v4h-3z"/><path d="M6 2q4 5 0 7-4-2 0-7zM-6 3q3 4 0 6-3-2 0-6z"/>',
 antidote:'<path d="M-4-10v6q-6 1-5 8 1 6 8 6 9 0 10-9 0-7-5-7-3 0-4-4z"/><path d="M-3 4l2 3 5-6" fill="none" stroke="#ffe29a" stroke-width="2"/>',
 sable:'<path d="M-10 9q3-9 9-9l2 9z"/><g><circle cx="2" cy="-3" r="1.600"/><circle cx="6" cy="-6" r="1.600"/><circle cx="6" cy="-1" r="1.500"/><circle cx="9.500" cy="-3" r="1.300"/><circle cx="1" cy="-8" r="1.300"/><circle cx="9" cy="-9" r="1.300"/><circle cx="5" cy="4" r="1.300"/></g>',
 dresseur:`<path d="M-9 9L-1-2" ${e}/><path d="M-1-2q3-9 9-6 4 4-1 6-5 1-4 5 1 3 5 3" fill="none" stroke="#241236" stroke-width="2" stroke-linecap="round"/>`,
 duo:'<circle cx="-5" cy="-6" r="3.400"/><path d="M-10 9q0-10 5-10T0 9z"/><path d="M2 9V4q0-3 4-3l1-4 2 2 2 1-2 3v6H8V6H4v3z"/>',
 bete:'<path d="M0 9q-13-9-6-13 4-1 6 3 2-4 6-3 7 4-6 13z"/><circle cx="-8" cy="-7" r="2"/><circle cx="-3" cy="-9.500" r="2"/><circle cx="3" cy="-9.500" r="2"/><circle cx="8" cy="-7" r="2"/>',
 cri:'<path d="M-10 1.800l2.200-1.400q2.700 4 6.300 3 4-1.200 4.500-6.600l-2.200-1.300 8.200-6q3.200 5 1 11-2.600 7-9 8.400-7.200 1.200-11-7.100z"/><path d="M-1.200-4.400l-4.200-2.200.8-1.600 4.300 2.200zM.6-7.200l-2.700-4 1.600-1 2.600 4zM-1.900-1.300l-4.500-.3.100-1.800 4.500.3z"/>',
 regard:'<path d="M-10-6L-1-2v3h-7zM10-6L1-2v3h7z"/><path d="M-6 7h12" stroke="#241236" stroke-width="3" stroke-linecap="round"/>',
 foule:'<circle cx="-6.500" cy="-1" r="3"/><circle cx="6.500" cy="-1" r="3"/><circle cy="-4" r="3.500"/><path d="M-11 9q0-7 4.500-7T-2 9zM2 9q0-7 4.500-7T11 9zM-4 9q0-9 4-9t4 9z"/>'};
for(const k in C){C[k].id=k;C[k].svg=I[k];const t=C[k].det;if(typeof t==='function')Object.defineProperty(C[k],'det',{get:t,enumerable:true})}
return C})();
