/* Tenues de « Sable et gnons » : catalogue, matières peintes sur le corps, pièces en 3D et capes.
   Purement décoratif : rien ici ne touche aux règles du combat.
   Un gladiateur porte look.t = {tete, epaules, torse, dos, bras, bas, jambes}, chaque valeur étant l'identifiant d'une pièce. Sans look.t, il garde son allure de base.
   Pièce : n nom, slot emplacement, rar 0 commune, 1 rare, 2 légendaire, set panoplie, m modèle, c couleurs, cache : cache les cheveux.
   src : 'quete' (récompense de quête seulement), 'saison' (réservé à un futur pass), sinon boutique et coffres.
   Les identifiants sont enregistrés dans les sauvegardes : ne pas les renommer. */
window.TENUES=(()=>{
const SLOTS={tete:'Tête',epaules:'Épaules',torse:'Torse',dos:'Dos',bras:'Bras',bas:'Bas',jambes:'Jambes'};
const SETS={
 recrue:{n:'Recrue des faubourgs',rar:0,mot:'Du cuir, de la ficelle et beaucoup d’espoir.'},
 cuistot:{n:'Cuistot du cirque',rar:0,mot:'La cuisine est fermée, le chef est sorti.'},
 maree:{n:'Pêcheur des marées',rar:1,mot:'Il sent un peu l’algue, mais personne n’ose le dire.'},
 legion:{n:'Légion d’airain',rar:1,mot:'Astiquée chaque matin, cabossée chaque soir.'},
 meute:{n:'Meute du Nord',rar:1,mot:'Chaud l’hiver. Beaucoup trop chaud l’été.'},
 scorpion:{n:'Scorpion des sables',rar:1,mot:'Attention à ce qui dépasse derrière.'},
 lune:{n:'Oracle de la Lune',rar:2,mot:'Il avait prévu que tu la voudrais.'},
 volcan:{n:'Cœur de volcan',rar:2,mot:'Ne pas ranger près des rideaux.'},
 or:{n:'Champion doré',rar:2,mot:'Discret, sobre, modeste : aucun des trois.'}};
const P=(slot,set,rar,n,m,c,mot,o={})=>({slot,set,rar,n,m,c,mot,...o});
const CUIR='#8a5530',CUIRF='#5a3421',LIN='#dcc9a0',BR='#b9793b',ORC='#dca437',ACI='#a9b8c4';
const items={
 // --- Recrue des faubourgs
 recrue_tete:P('tete','recrue',0,'Bandeau de recrue','bandeau',['#a5342a'],'Pour la sueur, et pour le style.'),
 recrue_epaules:P('epaules','recrue',0,'Épaulières de cuir','cuir',[CUIR,CUIRF,ORC],'Taillées dans une vieille selle.'),
 recrue_torse:P('torse','recrue',0,'Gilet lacé',1,[CUIR,CUIRF,LIN],'Le lacet a déjà servi trois fois.'),
 recrue_bras:P('bras','recrue',0,'Bandes de lin',1,[LIN,'#b79f73','#8c7a58'],'Propres du matin.'),
 recrue_bas:P('bas','recrue',0,'Pagne de cuir cousu',6,['#7b4a2a',CUIRF,LIN],'Cousu main. Pas forcément la bonne main.'),
 recrue_jambes:P('jambes','recrue',0,'Sandales lacées',1,[CUIR,CUIRF,ORC],'Le nœud est un secret de famille.'),
 // --- Cuistot du cirque
 cuistot_tete:P('tete','cuistot',0,'Marmite de campagne','marmite',['#66747f'],'Il reste un peu de soupe au fond.',{cache:1}),
 cuistot_torse:P('torse','cuistot',0,'Tablier taché',9,['#efe6d2','#b3402c','#c9b88f'],'Rouge tomate. Enfin, sûrement.'),
 cuistot_dos:P('dos','cuistot',0,'Nappe à carreaux',7,['#efe6d2','#b8322b','#8e2420'],'Empruntée à la table du lanista.'),
 cuistot_bras:P('bras','cuistot',0,'Gants de four',2,['#c8462f','#efe6d2','#8e2c1f'],'Pour les plats chauds et les gnons brûlants.'),
 cuistot_bas:P('bas','cuistot',0,'Torchon noué',7,['#e9e2cf','#3d6f9c','#c9bd9c'],'Essuie tout, même les défaites.'),
 cuistot_jambes:P('jambes','cuistot',0,'Sabots de bois',2,['#b98246','#7a4c26','#efe6d2'],'On l’entend arriver de loin.'),
 // --- Pêcheur des marées
 maree_tete:P('tete','maree',1,'Heaume à nageoires','poisson',['#2f8f93','#e07f45','#d7b45a'],'Étanche, à condition de ne pas parler.',{cache:1}),
 maree_epaules:P('epaules','maree',1,'Garde-épaule du rétiaire','coquille',['#e3b48c','#c9785a','#f3e2c4'],'Une coquille grande comme une assiette.'),
 maree_torse:P('torse','maree',1,'Cotte d’écailles',2,['#2b8588','#d7b45a','#1b5a66'],'Chaque écaille raconte un poisson.'),
 maree_dos:P('dos','maree',1,'Cape en filet',2,['#d2b888','#8f7747','#2b8588'],'On a retiré presque toutes les moules.'),
 maree_bras:P('bras','maree',1,'Manche écaillée',3,['#2b8588','#d7b45a','#1b5a66'],'Un bras de poisson, un bras de brute.'),
 maree_bas:P('bas','maree',1,'Jupe des vagues',8,['#2f8f93','#e9f1e6','#1b5a66'],'Marée haute à chaque pas.'),
 maree_jambes:P('jambes','maree',1,'Jambières de corail',3,['#d9654a','#f0b08a','#1b5a66'],'Ça gratte, mais quelle couleur.'),
 // --- Légion d'airain
 legion_tete:P('tete','legion',1,'Casque à grand plumet','legion',[BR,'#a5252b',ORC],'Le balai le plus respecté de l’empire.',{cache:1}),
 legion_epaules:P('epaules','legion',1,'Spalières à lames','lames',[ACI,'#7c8b98',ORC],'Quatre lames par épaule, zéro courant d’air.'),
 legion_torse:P('torse','legion',1,'Cuirasse segmentée',3,[ACI,ORC,'#7a2d25'],'Se plie sans rompre. Couine un peu.'),
 legion_dos:P('dos','legion',1,'Cape rouge de parade',1,['#a5252b','#dca437','#7a1a20'],'Se porte au vent, même sans vent.'),
 legion_bras:P('bras','legion',1,'Bracelets d’airain',4,[BR,ORC,'#6b3b1c'],'Arrêtent les lames et les poignées de main.'),
 legion_bas:P('bas','legion',1,'Ptéruges cloutées',9,['#7a2d25','#5a201c',ORC],'Cliquetis garanti.'),
 legion_jambes:P('jambes','legion',1,'Cnémides polies',4,[BR,ORC,'#6b3b1c'],'On peut se coiffer dedans.'),
 // --- Meute du Nord
 meute_tete:P('tete','meute',1,'Tête de loup','loup',['#7d7873','#4d4845','#e9dfcf'],'Lui aussi avait mauvais caractère.',{cache:1}),
 meute_epaules:P('epaules','meute',1,'Fourrures d’épaules','fourrure',['#75695f','#4b423c','#cfc3b2'],'Deux coussins très sauvages.'),
 meute_torse:P('torse','meute',1,'Harnais croisé',4,['#5a3421','#8f8378',ACI],'Tout tient avec un seul anneau.'),
 meute_dos:P('dos','meute',1,'Grande peau d’ours',3,['#6a5143','#3f2f28','#8c705c'],'L’ours n’a pas donné son avis.'),
 meute_bras:P('bras','meute',1,'Mitaines fourrées',5,['#5a3421','#8f8378','#3c2418'],'Les doigts restent libres pour les gnons.'),
 meute_bas:P('bas','meute',1,'Jupe de peaux',10,['#7a675a','#4b3c34','#5a3421'],'Quatre saisons, surtout la quatrième.'),
 meute_jambes:P('jambes','meute',1,'Bottes fourrées',5,['#5f3d28','#93867a','#3c2418'],'Laissent des traces de géant.'),
 // --- Scorpion des sables
 scorpion_tete:P('tete','scorpion',1,'Heaume à mandibules','scorpion',['#8b5a2b','#4b2d1c','#e6b45c'],'Sourit même quand il ne faut pas.',{cache:1}),
 scorpion_epaules:P('epaules','scorpion',1,'Pinces d’épaules','pinces',['#8b5a2b','#4b2d1c','#e6b45c'],'Ne jamais lui taper sur l’épaule.'),
 scorpion_torse:P('torse','scorpion',1,'Carapace des dunes',5,['#96602c','#e6b45c','#4b2d1c'],'Polie par dix ans de tempêtes.'),
 scorpion_dos:P('dos','scorpion',1,'Queue de scorpion','queue',['#8b5a2b','#4b2d1c','#e6b45c'],'Le dard est décoratif. Normalement.'),
 scorpion_bras:P('bras','scorpion',1,'Brassards de chitine',6,['#96602c','#e6b45c','#4b2d1c'],'Craquent quand il plie le coude.'),
 scorpion_bas:P('bas','scorpion',1,'Plaques articulées',11,['#96602c','#e6b45c','#4b2d1c'],'Pour s’asseoir, prévoir du temps.'),
 scorpion_jambes:P('jambes','scorpion',1,'Pattes blindées',6,['#96602c','#e6b45c','#4b2d1c'],'Il n’en a mis que deux sur huit.'),
 // --- Oracle de la Lune
 lune_tete:P('tete','lune',2,'Diadème de pleine lune','lune',['#c9d6e8','#7fa8ff','#eef4ff'],'Brille un peu plus les soirs de victoire.'),
 lune_epaules:P('epaules','lune',2,'Ailes d’argent','ailes',['#c9d6e8','#8ea4c8','#7fa8ff'],'Ne permettent pas de voler. Il a vérifié.'),
 lune_torse:P('torse','lune',2,'Corselet des marées hautes',6,['#2b3566','#c9d6e8','#8fb4ff'],'Tissé une nuit d’éclipse.'),
 lune_dos:P('dos','lune',2,'Cape étoilée',4,['#1f2852','#c9d6e8','#8fb4ff'],'Chaque étoile est à sa place.'),
 lune_bras:P('bras','lune',2,'Anneaux de l’oracle',7,['#c9d6e8','#8fb4ff','#5b6c96'],'Tintent juste avant un mauvais coup.'),
 lune_bas:P('bas','lune',2,'Drapé de minuit',12,['#2b3566','#c9d6e8','#8fb4ff'],'Fendu, pour courir vers son destin.'),
 lune_jambes:P('jambes','lune',2,'Sandales d’argent',7,['#c9d6e8','#8fb4ff','#5b6c96'],'Il marche, et le sable se tait.'),
 // --- Cœur de volcan
 volcan_tete:P('tete','volcan',2,'Heaume d’obsidienne','volcan',['#2c2529','#ff7a1f','#4a3b40'],'La fumée, c’est normal.',{cache:1}),
 volcan_epaules:P('epaules','volcan',2,'Épaules de basalte','roches',['#2c2529','#ff7a1f','#4a3b40'],'Refroidies pendant mille ans, presque.'),
 volcan_torse:P('torse','volcan',2,'Plastron en fusion',7,['#30282c','#ff7a1f','#ffd257'],'Tient chaud au cœur.'),
 volcan_dos:P('dos','volcan',2,'Cape de braises',5,['#33262a','#ff7a1f','#ffd257'],'Se consume depuis toujours, sans finir.'),
 volcan_bras:P('bras','volcan',2,'Poings de lave',8,['#30282c','#ff7a1f','#ffd257'],'Serre la main, une seule fois.'),
 volcan_bas:P('bas','volcan',2,'Lambeaux ardents',13,['#3a2a2c','#ff7a1f','#241b1e'],'Le bord brûle encore.'),
 volcan_jambes:P('jambes','volcan',2,'Bottes du cratère',8,['#30282c','#ff7a1f','#ffd257'],'Le sable fond derrière lui. Ou presque.'),
 // --- Champion doré
 or_tete:P('tete','or',2,'Couronne de lauriers','laurier',[ORC,'#f4d27a'],'Se fane quand il perd, dit la légende.'),
 or_epaules:P('epaules','or',2,'Lions d’épaules','lions',[ORC,'#a8701f','#f4d27a'],'Celui de gauche s’appelle Kévinus.'),
 or_torse:P('torse','or',2,'Cuirasse du triomphe',8,['#dca437','#f8e2a0','#9a641e'],'Les muscles sont compris.'),
 or_dos:P('dos','or',2,'Pourpre impériale',6,['#6b2358','#dca437','#48163c'],'Vingt mille coquillages ont participé.'),
 or_bras:P('bras','or',2,'Canons d’or',9,['#dca437','#f8e2a0','#9a641e'],'Lourds, brillants, indiscutables.'),
 or_bas:P('bas','or',2,'Ptéruges du triomphe',14,['#f1e7d0','#6b2358','#dca437'],'Portées une fois par siècle, ou le mardi.'),
 or_jambes:P('jambes','or',2,'Cnémides du champion',9,['#dca437','#f8e2a0','#9a641e'],'Cirées par le public lui-même.'),
 // --- Pièces seules
 fleurs:P('tete','',0,'Couronne de fleurs','fleurs',['#4f7d3a'],'Cueillie entre deux combats.',{src:'quete'}),
 mariniere:P('torse','',0,'Marinière',10,['#efe9dc','#2c4f86','#c9bfa8'],'Souvenir du grand port.'),
 chaussettes:P('jambes','',0,'Sandales et chaussettes',10,['#efe9dc','#b8322b',CUIR],'Le vrai courage.',{src:'quete'}),
 comedie:P('tete','',1,'Masque de comédie','comedie',['#efe3c8','#8e2c2c',ORC],'Il rit. L’adversaire, moins.'),
 tortue:P('dos','',1,'Carapace de tortue','tortue',['#7a8f3f','#8a5230','#d8b36a'],'Rend un peu lent à se relever.',{src:'quete'}),
 supporter:P('dos','',1,'Cape de supporter',8,['#d92b45','#fff0d2','#f3b562'],'Offerte par les gradins.',{src:'quete'}),
 mythe:P('tete','',2,'Auréole du mythe','aureole',['#ffd257','#fff3c4'],'Personne ne sait comment elle tient.',{src:'quete'})};
const PRIX=[150,450,1200];
const deSet=s=>Object.keys(items).filter(k=>items[k].set===s);
const propre=t=>{const o={};for(const s in SLOTS)if(items[t?.[s]]?.slot===s)o[s]=t[s];return o};

// ---------- matières peintes : le corps est repéré sur le corps de référence (f), zn = (poids du bras, avancée sur le bras : 1 coude, 2 poignet)
const FORME=`uniform float tT,tB,tJ,tC;
 float colT(vec3 f){float x=abs(f.x);return mix(mix(7.9,7.05,smoothstep(.1,.5,f.z)),9.4,smoothstep(.50,1.22,x))-f.y;}
 float croix(vec3 f){return f.y>7.35?abs(abs(f.x)-1.19):min(abs(f.y-5.75-1.34*f.x),abs(f.y-5.75+1.34*f.x))/1.67;}
 float eT(vec3 f,vec2 z){if(tT<.5||f.y>8.95&&z.x<.02||f.y>9.4)return -1.;float x=abs(f.x),y=f.y,br=step(.5,z.x),cot=mix(2.45,1.62,smoothstep(4.9,6.8,y))-x;
  if(tT>8.5&&tT<9.5){if(br>.5)return -1.;float e=min(min(1.32+.10*(6.6-y)-x,6.75-y),y-2.7);e=f.z>.15?e:-1.;e=max(e,.13-abs(y-3.45));return max(e,f.z>-.2?min(.12-abs(x-1.0-.18*(y-6.7)),y-6.5):min(.12-abs(x-.9),y-7.6));}
  if(tT>9.5){float e=(f.z>0.?8.0:8.3)-y+smoothstep(.3,1.2,x)*.75;return min(e,br>.5?(.86-z.y)*3.:y-2.7);}
  if(tT>1.5&&tT<2.5){float e=(f.z>0.?7.5:8.0)-y+smoothstep(.3,1.1,x)*1.1;return min(e,br>.5?(.34-z.y)*3.:y-2.7);}
  if(br>.5&&x>2.3)return -1.;
  if(tT<1.5){float e=min(y-2.7,cot);return min(e,f.z>0.?min(8.35-y+smoothstep(.5,1.1,x)*.2,(x-(.10+.42*smoothstep(5.2,7.6,y)))*(y>2.7?1.:1.)+.16):8.1-y);}
  if(tT>3.5&&tT<4.5){float d=croix(f);float e=min(.27-d,cot+.3);e=max(e,f.z>0.?.52-length(vec2(f.x,y-5.75)):-1.);return max(e,min(.24-abs(y-3.1),1.));}
  if(tT>5.5&&tT<6.5)return min(min(y-2.7,cot),(f.z>0.?6.9:7.6)+.75*smoothstep(.0,1.15,x)-y+.25*smoothstep(.2,.0,x));
  return min(min(y-2.7,cot),colT(f));}
 float eB(vec3 f,vec2 z){if(tB<.5||z.x<.5)return -1.;float s=z.y,dr=step(f.x,0.);vec2 r;
  if(tB<1.5)r=vec2(1.42,2.22);else if(tB<2.5)r=vec2(1.82,4.);else if(tB<3.5)r=mix(vec2(1.36,1.95),vec2(.62,1.98),dr);else if(tB<4.5)r=vec2(1.20,1.92);else if(tB<5.5)r=vec2(1.24,2.42);else if(tB<6.5)r=vec2(1.12,1.95);
  else if(tB<7.5)return max(min(s-1.70,1.94-s),max(min(s-1.36,1.48-s),min(s-.40,.58-s)))*3.;else if(tB<8.5)r=vec2(1.10,4.);else r=vec2(1.14,1.94);
  return min(s-r.x,r.y-s)*3.;}
 float lac(vec3 f,float haut){float y=f.y,a=atan(abs(f.x)-1.95-(-y)*.03,f.z)*.9,k=(y+7.2)*.95;float d=min(abs(fract(k+a)-.5),abs(fract(k-a)-.5));return min((.11-d)*1.05,haut-y);}
 float sandale(vec3 f){float y=f.y,z=f.z;float e=-7.98-y;if(y<-6.9)e=max(e,max(.19-abs(z-1.38+.25*(y+8.)),.15-abs(z-.62-(y+7.6)*.75)));e=max(e,.13-abs(y+7.05));return e;}
 float eJ(vec3 f,vec2 z){if(tJ<.5||z.x>.5||f.y>-.5)return -1.;float y=f.y,fr=smoothstep(-.3,.8,f.z),j=min(y+7.15,mix(-3.15,-2.05,fr)-y);
  if(tJ<1.5)return max(sandale(f),lac(f,-3.9));if(tJ<2.5)return -5.1-y;if(tJ<4.5||tJ>8.5&&tJ<9.5||tJ>5.5&&tJ<6.5)return max(j,sandale(f));if(tJ<5.5)return -3.55-y;
  if(tJ<7.5)return max(sandale(f),max(.10-abs(abs(y+5.0)-.75),.17-abs(y+4.25)));if(tJ<8.5)return mix(-3.15,-2.05,fr)-y;return -4.7-y;}
 float epais(vec3 f,vec2 z){float a=eT(f,z),b=eB(f,z),c=eJ(f,z),r=0.;
  if(a>-.05)r=max(r,smoothstep(-.03,.12,a)*(tT<1.5?.11:tT<2.5?.13:tT<4.5&&tT>3.5?.13:tT>8.5?.07:.17));
  if(b>-.05)r=max(r,smoothstep(-.03,.12,b)*(tB<1.5?.05:tB<2.5||tB>7.5&&tB<8.5?.10:tB>4.5&&tB<5.5?.15:.12));
  if(c>-.05)r=max(r,smoothstep(-.03,.12,c)*(tJ<1.5||tJ>6.5&&tJ<7.5||tJ>9.5?.055:tJ<2.5?.05:tJ>4.5&&tJ<5.5?.20:.13));
  if(tC>.5&&f.z>.2&&z.x<.5&&f.y>6.5)r=max(r,.07*smoothstep(-.03,.08,.13-abs(f.y-7.75-.20*f.x*f.x*.5)));return r;}`;
const PEINT=`uniform vec3 pal[9];uniform float temps,gemme;
 float h1_(float x){return fract(sin(x*127.1)*43758.5);}
 vec2 h2_(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
 ${LUMIERE.POILS}
 // fentes de lave : bord des cellules
 float fente(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),r=g+.15+.7*h2_(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 vec3 lave(vec3 b,vec3 n,vec2 p,vec3 c1,vec3 c2,out float lum){float d=fente(p),q=.75+.25*sin(temps*2.2+p.x*2.+p.y*1.3);lum=smoothstep(.12,.03,d);vec3 c=vernis(b*(.85+.3*smoothstep(.1,.5,d)),relief(n,smoothstep(.0,.3,d),.10));c+=c1*.18*smoothstep(.36,.06,d)*q;return mix(c,mix(c1,c2,smoothstep(.09,.01,d)*q),lum);}
 // écailles : bas arrondi, rangs décalés ; rend l'ombre et le relief
 vec2 ecaille(vec2 p){float r=floor(p.y);vec2 q=vec2(fract(p.x+.5*mod(r,2.))-.5,fract(p.y));float d=.52-length(vec2(q.x,max(0.,.52-q.y)));return vec2(d,d<0.?0.:1.-q.y*.8);}
 float bord(float d,float w){float a=fwidth(d)*.8;return smoothstep(w+a,w-a,d);}
 vec3 habitT(vec3 f,vec2 z,vec3 n,float e){vec3 A=pal[0],B=pal[1],D=pal[2],c;float x=abs(f.x),y=f.y,an=atan(f.x,f.z-.25),u=an*1.75;if(z.x>.5)u=f.z*1.2+f.x;
  if(tT<1.5){c=toon(A*(.94+.08*sin(y*7.+f.x*3.)),relief(n,.5*sin(y*3.+u*2.)*.1,.3),0.,.03);if(f.z>0.){float bx=x-(.10+.42*smoothstep(5.2,7.6,y))+.16;}
   float ed=e;c=mix(c,toon(B,n,.05,.02),bord(ed,.17));float co=abs(fract(y*2.6+u*.0)-.5);c=mix(c,toon(D,n,.1,.02),bord(abs(ed-.105),.028)*step(.22,co));}
  else if(tT<2.5){vec2 q=ecaille(vec2(u*2.3,y*2.6));float r=h1_(floor(y*2.6)*3.+floor(u*2.3+.5*mod(floor(y*2.6),2.)));vec3 b=mix(A,D,r*.55);b=mix(D*.6,b,smoothstep(0.,.05,q.x));c=metal(b,relief(n,q.y,.16),0.);c=mix(c,c*.45,1.-smoothstep(.0,.045,q.x));c=mix(c,metal(B,n,.1),bord(e,.20));}
  else if(tT<3.5){float k=y<6.35?(y-2.7)/.62:(y-6.35)/.9+6.,h=fract(k);if(y>6.35)h=fract((y-6.35)/1.02);float ft=smoothstep(1.,.86,h)*(.4+.6*h);c=metal(A,relief(n,ft,.30),0.);c*=mix(1.,.36,bord(min(h,1.-h),.05));
   if(y<6.35){float m=min(x,abs(abs(an)-3.14)*1.);if(f.z>0.){c*=mix(1.,.4,bord(abs(x-.0),.03));vec2 q=vec2(x-.30,(h-.5)*.62);c=mix(c,metal(B,n,.1),bord(length(q),.12));c=mix(c,toon(D,n,0.,.02),bord(max(abs(q.y)-.035,x-.24),.0));}}
   else{vec2 q=vec2(x-.95,y-6.85);c=mix(c,metal(B,n,.1),bord(length(q),.13));c*=mix(1.,.4,bord(abs(length(q)-.14),.02));}
   c=mix(c,metal(B,n,.1),bord(e,.11));}
  else if(tT<4.5){float d=.27-croix(f);c=toon(A,n,0.,.03);if(abs(y-3.1)<.26)d=.24-abs(y-3.1);c=mix(c,toon(B,n,.1,.05),bord(d,.07));float t=length(vec2(f.x,y-5.75));if(f.z>0.){vec2 q=vec2(d-.15,fract(y*1.35)-.5);c=mix(c,metal(D,n,.1),bord(length(q*vec2(1.,.74)),.065));c=mix(c,metal(D,relief(n,smoothstep(.52,.30,t),.25),0.),bord(t,.50));c=mix(c,A*.55,bord(t,.22));c*=mix(1.,.4,bord(abs(t-.22),.025)+bord(abs(t-.49),.03));}}
  else if(tT<5.5){float k=(y-2.7)/.86+.22*x*x*(f.z>0.?1.:-.3),h=fract(k);vec3 b=mix(A,D,.55*smoothstep(.75,1.,h)+.25*smoothstep(1.,2.1,x));c=vernis(b,relief(n,smoothstep(1.,.80,h)*(.3+h*.7),.34));c=mix(c,B,.55*bord(abs(h-.10),.05));c*=mix(1.,.34,bord(min(h,1.-h),.045));if(f.z>0.){float s=bord(x,.16+.05*sin(y*8.));c=mix(c,vernis(B,n),s*.9);c*=mix(1.,.45,bord(abs(x-.17-.05*sin(y*8.)),.025));}c=mix(c,vernis(B,n),bord(e,.10));}
  else if(tT<6.5){c=toon(A,relief(n,sin(u*9.)*.5,.05),.08*sin(u*5.),.03);vec2 q=vec2(f.x,y-6.05);float r=length(q);if(f.z>0.){float ra=atan(q.y,q.x);float ray=bord(abs(fract(ra*2.5465)-.5)*r*.39,.022)*step(.5,r)*step(r,.86+.16*sin(ra*16.));c=mix(c,metal(B,n,.1),ray);c=mix(c,mix(B,D,.35+.25*sin(temps*1.4))*1.1,bord(r,.40));c=mix(c,B*.8,bord(length(q-vec2(-.1,.08)),.09)+bord(length(q-vec2(.12,-.1)),.06));c=mix(c,metal(B,n,.1),bord(abs(r-.45),.045));}
   vec2 g=vec2(u*1.5,y*1.5),i=floor(g),o=h2_(i)*.6+.2;c=mix(c,D*1.15,bord(length(fract(g)-o),.045)*step(.45,h2_(i+3.).x)*step(.95,r));float w=abs(y-3.75-.25*cos(an*4.));c=mix(c,metal(B,n,.1),bord(w,.06));c=mix(c,metal(B,n,.1),bord(e,.13));c=mix(c,D,bord(abs(e-.2),.02));}
  else if(tT<7.5){float l;c=lave(A,n,vec2(u*1.15,y*1.0),B,D,l);if(f.z>0.){float r=length(vec2(f.x,y-6.0));float q=.8+.2*sin(temps*3.);c=mix(c,mix(B,D,smoothstep(.36,.08,r)*q),bord(r,.34));c=mix(c,vernis(A*1.4,relief(n,-abs(r-.44)*4.,.2)),bord(abs(r-.44),.09));}c=mix(c,vernis(A*1.5,n),bord(e,.12)*(1.-l));}
  else if(tT<8.5){float pm=abs(y-6.02+.105*x*x);c=metal(A,n,(x<1.45?-.0:0.));c*=1.-.45*bord(pm,.04)*step(x,1.45);c*=1.-.4*bord(x,.03)*step(y,5.95);for(int i=0;i<3;i++)c*=1.-.32*bord(abs(y-5.2+float(i)*.72+.10*x*x),.025)*step(x,.85-.08*float(i));
   c=mix(c,metal(B,n,.2),bord(abs(e-.30),.05));vec2 q=vec2(x-.72,y-6.75);float s=length(q),a=atan(q.y,q.x);c=mix(c,metal(B,n,.2),bord(s,.20+.10*abs(cos(a*2.5)))*step(0.,f.z));c=mix(c,D,bord(abs(s-.13),.02)*step(0.,f.z));c=mix(c,metal(B,n,.15),bord(e,.17));c*=mix(1.,.45,bord(abs(e-.18),.02));}
  else if(tT<9.5){c=toon(A*(.97+.05*sin(f.x*6.)),n,.06*sin(f.x*5.+y),.03);if(f.z>.15&&y<6.7){float t=min(length((f.xy-vec2(.45,5.4))*vec2(1.,1.25))-.42-.09*sin(atan(y-5.4,f.x-.45)*5.),min(length(f.xy-vec2(-.55,4.3))-.24-.06*sin(atan(y-4.3,f.x+.55)*4.),length(f.xy-vec2(.1,4.55))-.10));c=mix(c,toon(B,n,0.,.02),bord(t,0.));float po=max(abs(f.x)-.62,abs(y-3.62)-.42);c*=mix(1.,.55,bord(abs(po),.025));c=mix(c,toon(D,n,0.,.02),bord(abs(y-4.0),.05)*step(abs(f.x),.6));}else c=toon(D,n,0.,.02);}
  else{c=toon(A,n,.05*sin(u*6.),.03);float k=z.x>.5?z.y*5.2+.2:(y+.1)*1.75;c=mix(c,toon(B,n,0.,.03),bord(abs(fract(k)-.5),.22)*step(y,7.6));c=mix(c,toon(A,n,.1,.02),bord(e,.10));}
  return c*mix(1.,.36,bord(e,.035));}
 vec3 habitB(vec3 f,vec2 z,vec3 n,float e){vec3 A=pal[3],B=pal[4],D=pal[5],c;float s=z.y,dr=step(f.x,0.);vec3 q=vec3(abs(f.x),f.yz)-vec3(4.99,4.83,1.31),dx=normalize(vec3(1.48,-1.42,2.19)),up=normalize(vec3(.0,.84,.545)),si=cross(dx,up);float a=atan(dot(q,si),dot(q,up)),u=a*.75;if(s<1.){q=vec3(abs(f.x),f.yz)-vec3(3.25,6.67,.2);a=atan(q.z,dot(q,vec3(.756,.655,0.)));u=a*.95;}
  if(tB<1.5){float k=s*8.+a*.32,h=fract(k);c=toon(A*(.92+.12*h1_(floor(k))),relief(n,h,.10),0.,.03);c*=mix(1.,.55,bord(min(h,1.-h),.06));}
  else if(tB<2.5){c=toon(A,relief(n,sin(s*13.)*sin(u*7.),.05),.0,.04);if(s<2.12){c=toon(B,n,0.,.03);c=mix(c,toon(A,n,0.,.03),step(.5,fract(u*1.6))*step(2.0,s)*0.+bord(abs(s-1.98),.03));}c*=mix(1.,.5,bord(abs(s-2.12),.014));}
  else if(tB<3.5){vec2 g=ecaille(vec2(u*2.6,-s*7.4));c=metal(mix(A,D,.5*h1_(floor(-s*7.4)+floor(u*2.6)*3.)),relief(n,g.y,.13),0.);c=mix(c,c*.42,1.-smoothstep(0.,.05,g.x));c=mix(c,metal(B,n,.1),bord(e,.17));}
  else if(tB<4.5||tB>8.5){c=metal(A,relief(n,-abs(fract(s*3.2)-.5),tB>8.5?.0:.10),0.);if(tB>8.5){float v=abs(abs(a)-.55-.35*sin((s-1.2)*4.4));c=mix(c,metal(B,n,.2),bord(v,.10)*step(abs(a),2.));float r=length(vec2(u,(s-1.52)*2.9));c=mix(c,vec3(.42,.10,.34),bord(r,.17));c=mix(c,vec3(.85,.5,.78),bord(length(vec2(u+.05,(s-1.50)*2.9)),.05));c=mix(c,metal(B,n,.2),bord(abs(r-.21),.045));}else{c=mix(c,c*.5,bord(abs(fract(s*3.2)-.5),.05));}c=mix(c,metal(B,n,.15),bord(e,.17));c*=mix(1.,.45,bord(abs(e-.18),.02));}
  else if(tB<5.5){c=toon(A,n,0.,.03);if(s<1.50||s>2.30)c=poil(B,n,vec2(u*1.3,s*3.));else{float k=min(abs(fract(s*5.+u*.9)-.5),abs(fract(s*5.-u*.9)-.5));c=mix(c,toon(D,n,0.,.02),bord(k,.05)*step(abs(a),1.5));}c*=mix(1.,.5,bord(abs(s-1.50),.012));}
  else if(tB<6.5){float k=(s-1.12)*4.6+.10*a*a,h=fract(k);c=vernis(mix(A,D,.6*smoothstep(.7,1.,h)),relief(n,smoothstep(1.,.8,h)*(.3+.7*h),.22));c*=mix(1.,.34,bord(min(h,1.-h),.05));c=mix(c,vernis(B,n),bord(abs(a),.16)*step(.12,min(h,1.-h)));}
  else if(tB<7.5){c=metal(A,relief(n,-abs(e-.17)*2.,.15),.05);c=mix(c,B*(1.05+.15*sin(temps*1.4)),bord(length(vec2(u,(s>1.6?s-1.82:s>1.?s-1.42:s-.49)*3.)),.13));}
  else{float l;c=lave(A,n,vec2(u*1.7,s*4.),B,D,l);if(s<2.)c=mix(c,vernis(A*1.5,n),bord(e,.14)*(1.-l));}
  return c*mix(1.,.36,bord(e,.035));}
 vec3 habitJ(vec3 f,vec2 z,vec3 n,float e){vec3 A=pal[6],B=pal[7],D=pal[8],c;float y=f.y,x=abs(f.x)-1.95+(y+5.)*.09,a=atan(x,f.z-.05),u=a*.85;float j=y+7.12;bool cn=tJ>2.5&&tJ<4.5||tJ>8.5&&tJ<9.5||tJ>5.5&&tJ<6.5;
  if(tJ<1.5||(cn&&j<0.)){bool so=y<-7.98;c=toon(so?(cn?D:B):(cn?D*1.15:A),n,0.,.03);if(tJ<1.5&&!so){c=mix(c,metal(D,n,.1),bord(length(vec2(f.z-1.05,x)),.11)*step(y,-7.));}}
  else if(tJ<2.5){c=toon(D,n,0.,.03);c=mix(c,toon(vec3(.72,.20,.16),n,0.,.03),bord(abs(abs(y+5.75)-.17),.07));}
  else if(tJ<3.5){float g=fente(vec2(u*1.5,y*1.1)),r=smoothstep(.0,.35,g);c=toon(mix(B,A,r),relief(n,r,.16),0.,.03);vec2 q=fract(vec2(u*4.,y*4.))-.5;c=mix(c,B*1.05,bord(length(q),.10)*r);c=mix(c,toon(D,n,0.,.02),bord(abs(j-1.),.09)+bord(abs(j-3.4),.09));}
  else if(tJ<4.5||cn&&tJ>8.5){c=metal(A,relief(n,-abs(a)*1.4,.10),0.);float g=length(vec2(u,(y+2.75)*.95));c=mix(c,metal(A,relief(n,smoothstep(.5,.0,g),.3),0.),bord(g,.48));c*=mix(1.,.45,bord(abs(g-.48),.025)*step(abs(a),1.6));if(tJ>8.5){float v=abs(abs(a)-.55*sin(j*1.05));c=mix(c,metal(B,n,.2),bord(v,.10)*step(.5,j)*step(j,3.6));float r=g;c=mix(c,metal(B,n,.2),bord(r,.16+.08*cos(atan(y+2.75,u)*8.)));}else c*=1.-.35*bord(abs(a),.045)*step(j,3.8);c=mix(c,metal(B,n,.15),bord(e,.15));c*=mix(1.,.45,bord(abs(e-.16),.02));}
  else if(tJ<5.5){c=y>-4.35||y<-7.0&&y>-7.35?poil(B,n,vec2(u*1.2,y*.8)):toon(A,relief(n,sin(y*2.4+u),.10),0.,.03);if(y<-4.35&&y>-7.){float k=min(abs(fract(y*.9+u*.7)-.5),abs(fract(y*.9-u*.7)-.5));c=mix(c,toon(D,n,0.,.02),bord(k,.06));}c*=mix(1.,.5,bord(abs(y+4.35),.035));}
  else if(tJ<6.5){float k=j/.84+.18*a*a,h=fract(k);c=vernis(mix(A,D,.6*smoothstep(.7,1.,h)),relief(n,smoothstep(1.,.8,h)*(.3+.7*h),.3));c*=mix(1.,.34,bord(min(h,1.-h),.045));c=mix(c,vernis(B,n),bord(abs(a),.17-.03*h)*step(.10,min(h,1.-h)));}
  else if(tJ<7.5){c=metal(y<-7.98?D:A,relief(n,-abs(e-.1)*2.,.1),.05);c=mix(c,B*(1.05+.15*sin(temps*1.4)),bord(length(vec2(u,y+4.25)),.12));}
  else if(tJ<8.5){float l;c=lave(A,n,vec2(u*1.4,y*1.15),B,D,l);c=mix(c,vernis(A*1.5,n),bord(e,.15)*(1.-l));}
  else{c=toon(A*.97,n,.02,.03);c=mix(c,toon(B,n,0.,.03),bord(abs(abs(y+5.25)-.17),.075));float s=sandale(f);if(s>0.)c=toon(D,n,0.,.03)*mix(1.,.45,bord(s,.03));}
  return c*mix(1.,.36,bord(e,.035));}
 // bride de la cape
 bool bride(vec3 f,vec2 z,vec3 n,inout vec3 c){if(tC<.5||f.z<.2||z.x>.5||f.y<6.5)return false;float e=.13-abs(f.y-7.75-.10*f.x*f.x);if(e<0.||f.y>8.7)return false;c=metal(vec3(.80,.58,.22),n,0.);c=mix(c,metal(vec3(.95,.76,.36),n,.1),bord(abs(fract(f.x*2.6)-.5),.14));c*=mix(1.,.36,bord(e,.03));return true;}`;
// bas : longueur selon l'angle (hem) puis dessin. Modèles 6 à 14.
const OURLET=`if(model>5.5){if(model<6.5)return 4.0-.35*cos(a*2.);if(model<7.5)return 3.7+.9*smoothstep(1.2,2.2,abs(a-.9));if(model<8.5)return 4.5+.38*sin(a*9.);if(model<9.5||model>13.5)return mix(3.0,model>13.5?5.0:4.5,step(.09,abs(fract(a*3.5014+.5)-.5)));if(model<10.5)return 4.7+.75*sin(a*3.+1.)*.5-.8*abs(fract(a*1.9099)-.5)-.35*abs(fract(a*5.73)-.5);if(model<11.5)return 4.55-1.1*pow(abs(fract(a*1.27324+.5)-.5)*2.,3.);if(model<12.5)return mix(2.2,7.3,smoothstep(.10,.22,abs(a-.95)));return 5.1+1.0*abs(fract(a*2.387)-.5)*2.-2.0*pow(abs(fract(a*1.591+.3)-.5)*2.,5.)+.4*sin(a*17.);}`;
const JUPE=`vec3 jupe(vec3 A,float g,float H,float a,vec3 n,float r){float e=H-g;vec3 b=r>5.5?cloth:cloth,c;float fold=.16*sin(a*13.+sin(g*.7))+.10*sin(a*29.+1.);fold*=smoothstep(.6,2.2,g);
  if(model<6.5){c=toon(b,n,fold*.4,.03);c=mix(c,toon(gem3,n,.1,.02),bord(abs(e-.32),.045)*step(.2,abs(fract(a*7.003)-.5)));}
  else if(model<7.5){float k=step(.5,fract(a*2.5465)),l=step(.5,fract(g*.62));b=mix(b,gem2,.55*(k+l)*.5+.45*k*l);c=toon(b,n,fold,.03);c=mix(c,toon(gem2,n,fold,.03),bord(abs(e-.3),.05));float s=length(vec2((a-.9)*1.8,g-.9));c=mix(c,toon(cloth*.92,relief(n,smoothstep(.55,.0,s),.3),0.,.03),bord(s,.45));c*=mix(1.,.45,bord(abs(s-.46),.03));}
  else if(model<8.5){float w=g+.30*sin(a*9.);float k=fract(w*.95);b=mix(b,gem3,smoothstep(1.5,4.8,g)*.7);c=toon(b,n,fold,.03);c=mix(c,toon(gem2,n,fold,.03),bord(abs(k-.5),.09)+bord(e,.20));}
  else if(model<9.5||model>13.5){float s=abs(fract(a*3.5014+.5)-.5);bool d=s<.10;c=d?toon(gem2*.8,n,0.,.03):toon(b,relief(n,smoothstep(.10,.2,s),.12),0.,.03);if(!d){vec2 q=vec2((.5-s)*1.8,mod(g-.2,.72)-.36);c=mix(c,metal(gem3,relief(n,-length(q),.4),.1),bord(length(q),model>13.5?.0:.15));c=mix(c,metal(gem3,n,.1),bord(e,.38));c*=mix(1.,.5,bord(abs(e-.39),.03));if(model>13.5){c=mix(c,toon(gem2,n,0.,.02),bord(abs(abs((.5-s)*1.8)-.42),.05));}c*=mix(1.,.4,bord(s-.10,.025));}
   float t=abs(fract(a*3.5014)-.5);if(g>.5&&g<1.75-.5*t*t*4.){c=metal(gem3,relief(n,-t*2.,.2),0.);c*=mix(1.,.4,bord(1.75-.5*t*t*4.-g,.05)+bord(.5-t,.03));c=mix(c,metal(gem3*1.15,n,.15),bord(length(vec2(t*1.8,g-1.1)),.16));}}
  else if(model<10.5){c=poil(mix(b,gem2,smoothstep(.5,-.5,sin(a*3.+2.))),n,vec2(a*1.8,-g*.7));}
  else if(model<11.5){float k=fract(a*1.27324+.5),t=abs(k-.5)*2.,h=fract(g*.95-.25*t*t);c=vernis(mix(b,gem3,.6*smoothstep(.7,1.,h)),relief(n,smoothstep(1.,.8,h)*(.3+.7*h),.3));c*=mix(1.,.34,bord(min(h,1.-h),.045)+bord(1.-t,.05));c=mix(c,vernis(gem2,n),bord(abs(e-.02),.13));}
  else if(model<12.5){c=toon(b,n,fold,.03);vec2 q=vec2(a*3.2,g*1.2),i=floor(q),o=h2_(i)*.6+.2;c=mix(c,gem3*1.15,bord(length(fract(q)-o),.055+.05*h2_(i+9.).x)*step(.5,h2_(i+3.).x));float d=min(e,(abs(a-.95)-.16)*2.2);c=mix(c,metal(gem2,n,.1),bord(d,.24));c=mix(c,gem3,bord(abs(d-.42),.03));}
  else{c=toon(b,n,fold,.03);float d=e+.12*sin(a*23.+temps*1.5),q=.75+.25*sin(temps*3.+a*6.);c=mix(c,vec3(.10,.06,.07),smoothstep(1.5,.7,d));c=mix(c,gem2*q,smoothstep(.55,.25,d));c=mix(c,vec3(1.,.82,.34),smoothstep(.22,.05,d));vec2 p=vec2(a*4.,g*1.4-temps*.35),i=floor(p);c=mix(c,gem2,bord(length(fract(p)-.5-(h2_(i)-.5)*.6),.06)*step(.72,h2_(i+5.).x)*step(1.2,g));}
  return c;}`;

// ---------- pièces en 3D
const T=THREE,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),CZ=.62;
// repère de la tête : visage vers +z, sommet du crâne à y = 11,9
const cloche=(A,pr,c,m,o={})=>A.tour(pr,c,m,{p:[0,0,CZ],e:[1,1,1.12],n:30,...o});
const secteur=(A,pr,a,b,c,m)=>A.geo(new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),26,a,b-a),c,m,new T.Matrix4().compose(V(0,0,CZ),new T.Quaternion(),V(1,1,1.12)));
const tour_=(r,y,a)=>[Math.sin(a)*r,y,CZ+Math.cos(a)*r*1.12];
const cercle=(r,y,a0,a1,n)=>Array.from({length:n+1},(_,i)=>tour_(r,typeof y==='function'?y(i/n):y,a0+(a1-a0)*i/n));
const CASQ=[[1.50,10.86],[1.48,11.15],[1.38,11.55],[1.10,12.00],[.65,12.32],[.001,12.45]];
const feuille=(A,p,dir,up,l,w,c,m='or',ep=.05)=>{const y=V(...dir).normalize(),z=V(...up).addScaledVector(y,-V(...up).dot(y)).normalize(),x=y.clone().cross(z);A.lame([[[-.02,0],[.02,0],ep],[[-w*.8,l*.3],[w*.8,l*.3],ep],[[-w,l*.55],[w,l*.55],ep],[[-.01,l],[.01,l],0]],c,{mat:m,b:.46,lisse:3,M:new T.Matrix4().makeBasis(x,y,z).setPosition(...p)})};
// touffes de poils : cônes plats plantés le long d'une direction
const touffe=(A,p,dir,l,r,c)=>{const y=V(...dir).normalize();A.geo(new T.ConeGeometry(r,l,5),c,'poil',new T.Matrix4().compose(V(...p).addScaledVector(y,l*.36),new T.Quaternion().setFromUnitVectors(V(0,1,0),y),V(1,1,1)))};
const corne=(A,pts,r,c,m)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=10;for(let i=0;i<n;i++){const a=cv.getPoint(i/n),b=cv.getPoint((i+1)/n),d=b.clone().sub(a),l=d.length();A.geo(new T.CylinderGeometry(r*(1-(i+1)/n)+.01,r*(1-i/n),l*1.06,9),c,m,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))}};
const al=s=>{let t=s;return()=>{t=t*16807%2147483647;return t/2147483647}};
const TETES={
 bandeau:(A,[c])=>{cloche(A,[[1.13,10.86],[1.19,10.88],[1.20,11.12],[1.14,11.22]],c,'corde',{e:[.98,1,1.20]});A.boule(.20,.1,11.0,-.78,c,'corde',[1.2,1,1]);A.tuyau([[.1,11,-.8],[.35,10.5,-1.25],[.30,9.9,-1.30]],.10,c,'corde',8);A.tuyau([[.1,11,-.8],[-.15,10.4,-1.30],[-.35,9.7,-1.25]],.10,c,'corde',8)},
 marmite:(A,[c])=>{cloche(A,[[1.56,10.72],[1.70,10.72],[1.72,10.92],[1.58,10.98],[1.60,12.1],[1.50,12.55],[1.2,12.72],[.001,12.76]],c,'acier');for(const s of[-1,1])A.tuyau([[s*1.55,11.75,CZ-.35],[s*2.15,11.85,CZ-.25],[s*2.15,11.85,CZ+.25],[s*1.55,11.75,CZ+.35]],.12,'#4c5760','acier',12);A.tour([[1.61,11.4],[1.66,11.42],[1.66,11.52],[1.61,11.54]],'#4c5760','acier',{p:[0,0,CZ],e:[1,1,1.12],n:30});
  // une carotte et une feuille dépassent
  A.cone(.17,.9,[.95,12.95,CZ+.2],[.5,.8,.1],'#e07a24','mat',9);feuille(A,[1.15,13.25,CZ+.25],[.4,1,.1],[0,0,1],.7,.16,'#5f8f3a','mat');feuille(A,[1.12,13.25,CZ+.2],[.9,.7,0],[0,0,1],.6,.14,'#5f8f3a','mat')},
 poisson:(A,[c,o,g])=>{cloche(A,CASQ,c,'chitine');const a0=PI*.24;secteur(A,[[1.36,9.0],[1.42,9.7],[1.46,10.3],[1.50,10.9]],a0,2*PI-a0,c,'chitine');A.tuyau(cercle(1.44,9.05,a0,2*PI-a0,18),.08,g,'or',40);A.anneau(1.52,.10,[0,10.9,CZ],PI/2,0,g,'or',{n:34,e:[1,1.12,1]});
  // nageoire du dessus et nageoires des tempes
  const cr=(h,n)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n,a=-.32*PI+t*.95*PI,R=1.42,H=h*(.35+Math.sin(PI*Math.min(1,t*1.05)))*(i%2?.78:1);p.push([[-CZ+Math.sin(a)*R*1.05,10.95+Math.cos(a)*R],[-CZ+Math.sin(a)*(R+H)*1.05,10.95+Math.cos(a)*(R+H)],.08])}return p};A.lame(cr(1.05,12),o,{mat:'mat',lisse:2,b:.1,M:new T.Matrix4().makeRotationY(PI/2)});
  for(const s of[-1,1])for(let i=0;i<4;i++)feuille(A,[s*1.42,10.35-i*.2,CZ-.05-i*.12],[s*.8,.75-i*.42,-.75],[0,.3,1],1.25-i*.14,.22,o,'mat',.07);for(const s of[-1,1]){A.boule(.30,s*1.02,11.35,CZ+1.12,'#f6efe0','mat');A.boule(.15,s*1.10,11.36,CZ+1.36,'#1c1416','mat')}},
 legion:(A,[b,r,g])=>{cloche(A,CASQ,b,'or');const a0=PI*.25,pr=[[1.42,9.25],[1.42,9.7],[1.45,10.3],[1.50,10.9]];secteur(A,pr,a0+.95,2*PI-a0-.95,b,'or');A.tuyau(cercle(1.48,9.2,a0+.95,2*PI-a0-.95,14).map((p,i,l)=>[p[0]*1.08,p[1]-.02,p[2]-.12*Math.sin(PI*i/14)]),.10,g,'or',30);
  // visière, joues, plumet en travers
  A.tour([[1.50,10.80],[2.0,10.66],[2.02,10.74],[1.52,10.96]],b,'or',{p:[0,0,CZ],e:[.86,1,1.12],n:30});for(const s of[-1,1]){A.lame([[[-.42,0],[.42,0],.07],[[-.40,-.7],[.44,-.7],.07],[[-.18,-1.4],[.46,-1.4],.06],[[.12,-1.75],[.34,-1.75],.02]],b,{mat:'or',b:.12,M:new T.Matrix4().makeRotationY(s*PI/2-s*.18).setPosition(s*1.33,10.75,CZ+.45)});A.boule(.13,s*1.52,10.72,CZ+.45,g,'or')}A.anneau(1.53,.09,[0,10.9,CZ],PI/2,0,g,'or',{n:34,e:[1,1.12,1]});
  const p=[];for(let i=0;i<=16;i++){const a=-.56*PI+i/16*1.12*PI,R=1.52,H=1.15;p.push([[Math.sin(a)*R,10.95+Math.cos(a)*R],[Math.sin(a)*(R+H),10.95+Math.cos(a)*(R+H)],.26])}A.lame(p,r,{mat:'poil',lisse:2,b:.2,M:new T.Matrix4().makeTranslation(0,0,CZ-.05)});A.tuyau(p.map(q=>[q[0][0],q[0][1],CZ-.05]),.13,g,'or',30)},
 loup:(A,[c,d,e])=>{cloche(A,[[1.36,10.55],[1.50,10.9],[1.50,11.35],[1.36,11.85],[1.0,12.25],[.5,12.45],[.001,12.5]],c,'poil');secteur(A,[[1.75,8.3],[1.62,9.0],[1.50,9.9],[1.50,10.9]],PI*.42,PI*1.58,c,'poil');
  // museau, au-dessus du front
  A.boule(1,0,11.75,CZ+1.35,c,'poil',[.92,.62,1.05]);A.boule(1,0,11.62,CZ+2.15,e,'poil',[.56,.42,.85]);A.boule(.24,0,11.85,CZ+2.92,'#231a1c','mat',[1.2,.8,.8]);for(const s of[-1,1]){A.cone(.52,1.35,[s*.82,12.85,CZ+.2],[s*.32,1,-.1],c,'poil',7);A.cone(.30,1.0,[s*.84,12.80,CZ+.36],[s*.32,1,-.05],'#c79a86','mat',6);A.boule(.19,s*.52,12.12,CZ+1.95,'#e9b338','mat');A.boule(.09,s*.55,12.15,CZ+2.12,'#1c1416','mat');A.lame([[[-.32,0],[.32,.08],.09],[[-.2,.18],[.25,.2],.04]],d,{mat:'poil',M:new T.Matrix4().makeRotationZ(-s*.35).setPosition(s*.50,12.26,CZ+2.02)});for(let i=0;i<4;i++)A.cone(.09,i?.28:.46,[s*(.42-i*.02)+s*(i*.10),11.24-(i?0:.06),CZ+2.55-i*.42],[0,-1,.05],'#f7f0df','mat',6)}
  const r=al(9);for(let i=0;i<46;i++){const a=PI*.42+r()*PI*1.16,y=8.3+r()*3.2,R=1.55+(y<9.2?.12:0);touffe(A,tour_(R,y,a),[Math.sin(a)*.7,-1,Math.cos(a)*.7],.8+r()*.4,.20,r()<.35?d:c)}},
 scorpion:(A,[c,d,g])=>{for(let i=0;i<4;i++)cloche(A,[[1.52-i*.02-(i>1?(i-1)*.18:0),10.7+i*.42],[1.58-(i>1?(i-1)*.22:0),10.78+i*.42],[1.42-(i>0?i*.20:0),11.28+i*.42],[.001,11.3+i*.42]],i%2?d:c,'chitine');const a0=PI*.22;secteur(A,[[1.30,9.0],[1.42,9.6],[1.46,10.3],[1.52,10.8]],a0,2*PI-a0,c,'chitine');A.tuyau(cercle(1.38,9.0,a0,2*PI-a0,18),.09,d,'chitine',40);
  for(const s of[-1,1]){corne(A,[[s*1.28,9.75,CZ+.75],[s*1.42,9.25,CZ+1.55],[s*.95,8.95,CZ+2.1],[s*.28,9.05,CZ+2.15]],.30,d,'chitine');corne(A,[[s*.75,11.6,CZ+1.2],[s*1.2,12.3,CZ+1.5],[s*1.5,13.2,CZ+1.1],[s*1.35,13.9,CZ+.5]],.22,d,'chitine');for(let i=0;i<3;i++)A.boule(.13,s*(.28+i*.34),11.22+.03*i,CZ+1.58-i*.17,g,'lueur')}},
 lune:(A,[c,b,w])=>{const y=t=>10.98+.22*Math.sin(PI*t)*0;cloche(A,[[1.14,10.88],[1.20,10.90],[1.20,11.05],[1.14,11.08]],c,'acier',{e:[.98,1,1.20]});A.boule(.42,0,11.32,CZ+1.40,w,'lueur',[1,1,.4]);A.anneau(.47,.07,[0,11.32,CZ+1.40],0,0,c,'acier');for(const s of[-1,1])for(let i=0;i<3;i++){const a=s*(.42+i*.30);feuille(A,tour_(1.18,11.05,a),[Math.sin(a)*.25,1,.05],[Math.sin(a),0,Math.cos(a)],.85-i*.2,.14,c,'acier');A.boule(.08,...tour_(1.24,10.98,a+s*.15),b,'lueur')}
  // disque derrière la tête
  A.anneau(2.25,.09,[0,11.0,CZ-1.35],0,0,c,'acier',{n:48});A.anneau(1.95,.045,[0,11.0,CZ-1.35],0,0,b,'lueur',{n:48});for(let i=0;i<16;i++){const a=i/16*PI*2;A.boule(i%4?.09:.17,Math.sin(a)*2.25,11+Math.cos(a)*2.25,CZ-1.35,i%4?c:w,i%4?'acier':'lueur')}},
 volcan:(A,[c,l,d])=>{cloche(A,[[1.46,9.9],[1.52,10.86],[1.52,11.15],[1.42,11.6],[1.12,12.05],[.72,12.35],[.66,12.2],[.001,12.1]],c,'lave',{n:14,facettes:1});const a0=PI*.17;secteur(A,[[1.32,8.95],[1.44,9.6],[1.48,10.2],[1.52,10.9]],a0,2*PI-a0,c,'lave');for(const s of[-1,1]){corne(A,[[s*1.2,11.4,CZ+.35],[s*2.1,11.75,CZ+.5],[s*2.55,12.7,CZ+.35],[s*2.25,13.8,CZ+.05]],.42,d,'chitine');A.boule(.16,s*2.25,13.72,CZ+.07,l,'lueur',[.7,1.4,.7]);A.lame([[[-.62,0],[.62,-.26],.16],[[-.55,.30],[.62,.16],.05]],d,{mat:'chitine',M:new T.Matrix4().makeRotationY(s*.36).setPosition(s*.56,10.92,CZ+1.52)})}A.boule(.62,0,12.28,CZ,l,'lueur',[1,.42,1.1]);for(let i=0;i<5;i++)A.cone(.17,.75-.08*i,[0,12.35-i*.36,CZ-.25-i*.33],[0,1,-.35-i*.3],d,'chitine',5)},
 laurier:(A,[c,d])=>{for(const s of[-1,1]){A.tuyau(cercle(1.17,t=>10.95+.12*t,s*2.9,s*.22,14).map(p=>[p[0]*.98,p[1],p[2]+(p[2]-CZ)*.06]),.055,d,'or',24);for(let i=0;i<9;i++){const a=s*(2.8-i*.30),t=i/9,q=tour_(1.2,10.95+.12*t,a),tg=[-s*Math.cos(a),0,s*Math.sin(a)*1.1];for(const k of[-1,1])feuille(A,[q[0]*.98,q[1]+k*.05,q[2]+(q[2]-CZ)*.06],[tg[0]+Math.sin(a)*.5,k*.62,tg[2]+Math.cos(a)*.5],[Math.sin(a),0,Math.cos(a)],.66,.17,(i+k)%2?c:d)}}A.boule(.17,0,11.06,CZ+1.42,'#b3202c','chitine')},
 fleurs:(A,[v])=>{cloche(A,[[1.14,10.92],[1.20,10.95],[1.20,11.06],[1.14,11.1]],v,'corde',{e:[.98,1,1.20]});const C=['#e8607a','#f6efe0','#f3b43c','#a06bd0','#f6efe0'];for(let i=0;i<13;i++){const a=i/13*PI*2,q=tour_(1.2,11.02+.05*Math.sin(i*2.3),a),p=[q[0],q[1],q[2]+(q[2]-CZ)*.07],n=V(Math.sin(a),.35,Math.cos(a)).normalize(),u=V(0,1,0).cross(n).normalize(),w=n.clone().cross(u),R=i%2?.17:.23,c=C[i%5];for(let k=0;k<5;k++){const b=k/5*PI*2,o=u.clone().multiplyScalar(Math.cos(b)*R).addScaledVector(w,Math.sin(b)*R).addScaledVector(n,.10);A.boule(R*.62,p[0]+o.x,p[1]+o.y,p[2]+o.z,c,'mat',[1,1,1])}A.boule(R*.5,p[0]+n.x*.22,p[1]+n.y*.22,p[2]+n.z*.22,c==='#f3b43c'?'#8a4a24':'#f3b43c','mat');feuille(A,p,[Math.cos(a),-.5,-Math.sin(a)],[Math.sin(a),0,Math.cos(a)],.5,.14,v,'mat')}},
 comedie:(A,[c,r,g])=>{const n=36,m=46,pos=[],id=[],col=[],F=(u,v)=>{const a=u*1.12,y=10.35+v*1.62,k=Math.sqrt(Math.max(0,1-v*v*.80)),R=1.30*(.62+.38*k);let z=CZ+.10+Math.cos(a)*R*1.12;const x=Math.sin(a)*R*(v<0?1-.32*v*v:1);z+=.42*Math.exp(-(x*x/.03+(y-10.2)**2/.10));z+=.10*Math.exp(-((Math.abs(x)-.62)**2/.05+(y-10.02)**2/.05));return[x,y,z+.16]};
  // les trous des yeux et le grand sourire
  const trou=(x,y)=>{const e=((Math.abs(x)-.42)/.29)**2+((y-10.58-.10*(1-((Math.abs(x)-.42)/.29)**2))/.13)**2<1,b=(y-(9.42+.55*x*x))/.20,s=Math.abs(x)<.66&&b*b<1-(x/.68)**2;return e||s};for(let j=0;j<=m*2;j++)for(let i=0;i<=n*2;i++)pos.push(F(i/n-1,j/m-1));const w=n*2+1,tr=[[],[]];for(let j=0;j<m*2;j++)for(let i=0;i<n*2;i++){const q=[j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i],cx=q.reduce((s,k)=>s+pos[k][0],0)/4,cy=q.reduce((s,k)=>s+pos[k][1],0)/4;tr[trou(cx,cy)?1:0].push(q[0],q[1],q[2],q[0],q[2],q[3])}
  tr.forEach((l,k)=>{const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3));g0.setIndex(l);g0.computeVertexNormals();A.geo(g0,k?'#2a1a1c':c,'mat')});
  for(const s of[-1,1]){A.boule(.20,...F(s*.62,-.30).map((v,i)=>i===2?v-.10:v),r,'mat',[1,1,.4]);A.tuyau([F(s*.10,.34),F(s*.32,.52),F(s*.62,.40)].map(p=>[p[0],p[1],p[2]+.03]),.075,r,'mat',12);A.tuyau([F(s*.98,.2),[s*1.32,10.8,CZ-.1],[s*.5,11.0,CZ-1.30]],.05,r,'corde',14)}A.tuyau(Array.from({length:25},(_,i)=>{const t=i/24*2-1,q=F(t*.96,.97-.25*t*t);return[q[0],q[1],q[2]+.02]}),.09,g,'or',40)},
 aureole:(A,[c,w])=>{A.anneau(1.5,.11,[0,13.35,CZ],PI/2-.16,0,c,'lueur',{n:44});A.anneau(1.5,.05,[0,13.46,CZ],PI/2-.16,0,w,'lueur',{n:44});for(let i=0;i<8;i++){const a=i/8*PI*2;A.boule(.12,Math.sin(a)*1.9,13.35+Math.cos(a)*.30,CZ+Math.cos(a)*1.9,w,'lueur')}}};
// repère de l'épaule : x descend le long du bras, y sort de l'épaule, z vers l'avant
const coque=(A,x,r,h,l,c,m,o={})=>A.tour([[r*1.0,-.18],[r*1.05,-.08],[r*1.02,.12],[r*.86,h*.55],[r*.5,h*.88],[.001,h]],c,m,{p:[x,-.1,0],e:[l,1,1],n:26,r:[0,0,o.r||0]});
const EPAULES={
 cuir:(A,[c,d,g])=>{coque(A,.55,1.18,1.15,.95,d,'cuir',{r:-.35});coque(A,.0,1.30,1.32,1.08,c,'cuir');A.anneau(1.34,.09,[0,-.12,0],PI/2,0,d,'cuir',{n:30,e:[1.08,1,1]});for(let i=0;i<6;i++){const a=i/6*PI*2;A.boule(.12,Math.cos(a)*.95,.92,Math.sin(a)*.90,g,'or')}},
 coquille:(A,[c,d,w],s)=>{const g=s<0;if(!g){coque(A,.1,1.2,1.12,1,d,'terre');return}
  // grande coquille du côté gauche, dressée vers la tête
  for(let i=-4;i<=4;i++){const a=i*.27,l=2.5-.10*i*i*.35;feuille(A,[.9*Math.cos(a)-.35,.55,1.35*Math.sin(a)],[-1*Math.cos(a),.75,1.15*Math.sin(a)],[.7,1,0],l,.40,i%2?c:w,'terre',.16)}coque(A,.25,1.38,1.30,1.12,c,'terre');for(const r of[.55,.95])A.anneau(r,.06,[.25,r<.7?1.06:.72,0],PI/2,0,d,'terre',{n:26,e:[1.12,1,1]});A.boule(.3,.25,1.2,0,'#f5efe4','chitine')},
 lames:(A,[c,d,g])=>{for(let i=3;i>=0;i--)coque(A,-.45+i*.62,1.30-i*.05,1.34-i*.13,.62,i%2?d:c,'acier',{r:-.14*i});for(const z of[-.72,.72])for(let i=0;i<4;i++)A.boule(.11,-.45+i*.60,1.02-i*.16,z,g,'or')},
 fourrure:(A,[c,d,e])=>{const r=al(5);coque(A,.1,1.18,1.05,1.05,d,'poil');for(let i=0;i<78;i++){const a=r()*PI*2,h=Math.pow(r(),.6),R=1.12*Math.sqrt(1-h*h*.9),n=[Math.cos(a)*R,h*1.0,Math.sin(a)*R];touffe(A,[n[0]*1.0+.1,n[1],n[2]*1.0],[n[0]*.8+.85,n[1]*.5-.05,n[2]*.8],.85+r()*.45,.24,r()<.22?e:r()<.5?d:c)}},
 pinces:(A,[c,d,g])=>{coque(A,.55,1.16,1.12,.9,d,'chitine',{r:-.3});coque(A,-.05,1.28,1.32,1.05,c,'chitine');for(const z of[-1,1])corne(A,[[-.3,.95,z*.45],[-.2,1.9,z*1.05],[-.25,2.8,z*.85],[-.3,3.3,z*.18]],.36,z>0?c:d,'chitine');for(let i=0;i<3;i++)A.boule(.13,-.55+i*.55,1.18-.12*i,0,g,'lueur')},
 ailes:(A,[c,d,b],s)=>{coque(A,.1,1.18,1.14,1,c,'acier');for(let k=0;k<2;k++)for(let i=0;i<5;i++)feuille(A,[-.2+i*.16+k*.15,.85-k*.12,-.35-k*.1],[-.42+i*.34,1.15-i*.10,-.95],[.3,.2,1],2.35-i*.28-k*.75,.27,k?d:c,'acier',.06);A.anneau(.42,.08,[.25,1.0,.35],PI/2-.5,0,c,'acier');A.boule(.30,.25,1.02,.38,b,'lueur',[1,.6,1])},
 roches:(A,[c,l,d])=>{const r=al(11);A.geo(new T.IcosahedronGeometry(1.32,1),c,'lave',new T.Matrix4().compose(V(.05,-.02,0),new T.Quaternion(),V(1.05,1.0,1.05)));for(let i=0;i<7;i++){const a=i/7*PI*2+.3,q=.62+.25*r();A.geo(new T.ConeGeometry(.36+.12*r(),1.0+.75*r(),5),i%2?c:d,i%2?'lave':'chitine',new T.Matrix4().compose(V(Math.cos(a)*q-.12,1.05,Math.sin(a)*q),new T.Quaternion().setFromUnitVectors(V(0,1,0),V(Math.cos(a)*.55-.1,1,Math.sin(a)*.55).normalize()),V(1,1,1)))}A.boule(.42,-.1,1.12,0,l,'lueur',[1,.6,1])},
 lions:(A,[c,d,w])=>{coque(A,.65,1.18,1.05,.85,d,'or',{r:-.35});coque(A,.0,1.28,1.25,1.05,c,'or');const r=al(3);
  // tête de lion : crinière, museau, oreilles
  for(let i=0;i<16;i++){const a=i/16*PI*2;feuille(A,[Math.cos(a)*.55-.05,1.12,Math.sin(a)*.55],[Math.cos(a),.28,Math.sin(a)],[0,1,0],.78+.14*(i%2),.22,i%2?d:c,'or',.10)}A.boule(.66,-.05,1.28,0,c,'or',[1,.62,1]);A.boule(.34,.28,1.60,0,w,'or',[1.1,.7,.95]);A.boule(.13,.42,1.80,0,'#5a3410','or',[.8,.7,1.2]);for(const z of[-1,1]){A.boule(.10,-.10,1.66,z*.27,'#3a1d10','mat');A.boule(.18,-.52,1.45,z*.42,d,'or',[1,.7,1])}A.anneau(.36,.07,[.72,1.28,0],0,PI/2,w,'or')}};
// repère du dos : x à droite du dos, y vers le haut, z sort du dos ; origine entre les omoplates
const DOS={
 queue:(A,[c,d,g])=>{const cv=new T.CatmullRomCurve3([V(0,-3.1,.1),V(0,-3.2,1.6),V(0,-1.7,3.3),V(0,1.2,4.2),V(0,4.2,3.7),V(0,6.0,2.0),V(0,6.35,.5)]),n=17;for(let i=0;i<n;i++){const t=i/(n-1),p=cv.getPoint(t),q=cv.getTangent(t),r=.98-.44*t;A.geo(new T.SphereGeometry(1,16,12),i%2?d:c,'chitine',new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(V(0,1,0),q),V(r,r*.86,r)));if(i<n-1)A.boule(.13,p.x,p.y-q.z*r*.93,p.z+q.y*r*.93,g,'lueur')}const p=cv.getPoint(1);A.boule(.62,p.x,p.y-.1,p.z-.35,d,'chitine',[1,.9,1.15]);corne(A,[[0,p.y,p.z-.7],[0,p.y-.2,p.z-1.5],[0,p.y-.95,p.z-1.9]],.34,g,'lueur')},
 tortue:(A,[c,d,w])=>{A.tour([[2.35,-.05],[2.45,.10],[2.30,.35],[1.9,.95],[1.2,1.45],[.5,1.66],[.001,1.70]],d,'chitine',{r:[PI/2,0,0],p:[0,-1.7,-.15],e:[1.0,1,1.32],n:30});A.anneau(2.36,.20,[0,-1.7,0],0,0,w,'cuir',{n:40,e:[1.0,1.32,1]});const el=(x,y)=>[x,y-1.7,-.15+1.70*Math.sqrt(Math.max(.05,1-(x/2.3)**2-(y/3.1)**2))];for(const[x,y,r]of[[0,0,.72],[0,1.45,.60],[0,-1.45,.60],[1.12,.72,.55],[-1.12,.72,.55],[1.12,-.72,.55],[-1.12,-.72,.55]]){const p=el(x,y),n=V(x*.55,y*.35,1.4).normalize();A.geo(new T.CylinderGeometry(r*.72,r,.26,6),c,'chitine',new T.Matrix4().compose(V(...p),new T.Quaternion().setFromUnitVectors(V(0,1,0),n),V(1,1,1)))}}};
// chaussures : repère du pied, semelle à y = -8,2, pointe vers +z
const SOULIERS={2:(A,[c,d])=>{A.lame([[[-.62,-.62],[.62,-.62],.30],[[-.66,.2],[.66,.2],.30],[[-.80,1.6],[.80,1.6],.28],[[-.62,2.9],[.62,2.9],.24],[[-.06,3.55],[.06,3.55],.16]],d,{mat:'bois',b:.16,M:new T.Matrix4().makeRotationX(PI/2).setPosition(2.3,-8.02,0)});A.boule(1,2.3,-7.75,1.75,c,'bois',[.80,.62,1.62]);corne(A,[[2.3,-7.75,2.9],[2.3,-7.5,3.6],[2.3,-7.0,3.75]],.34,c,'bois')},
 5:(A,[c,d,e])=>{A.boule(1,2.25,-7.66,1.35,c,'cuir',[.80,.72,1.85]);A.lame([[[-.58,-.72],[.58,-.72],.13],[[-.66,.2],[.66,.2],.13],[[-.82,1.7],[.82,1.7],.13],[[-.5,3.1],[.5,3.1],.13]],e,{mat:'cuir',b:.12,M:new T.Matrix4().makeRotationX(PI/2).setPosition(2.27,-8.14,0)});const r=al(4);for(let i=0;i<18;i++){const a=i/18*PI*2;touffe(A,[2.2+Math.sin(a)*.62,-7.0,.12+Math.cos(a)*.72],[Math.sin(a),-1.1,Math.cos(a)],.65,.2,d)}},
 8:(A,[c,l])=>{A.geo(new T.IcosahedronGeometry(1,2),c,'lave',new T.Matrix4().compose(V(2.25,-7.62,1.35),new T.Quaternion(),V(.88,.76,1.95)));A.lame([[[-.64,-.78],[.64,-.78],.15],[[-.72,.2],[.72,.2],.15],[[-.88,1.7],[.88,1.7],.15],[[-.4,3.35],[.4,3.35],.15]],'#241d20',{mat:'chitine',b:.12,M:new T.Matrix4().makeRotationX(PI/2).setPosition(2.27,-8.12,0)});for(let i=0;i<3;i++)A.cone(.17,.6,[2.25+(i-1)*.42,-7.5,3.05],[(i-1)*.3,.5,1],l,'lueur',5)}};
const cache={};const piece=(g,k,c,s=1)=>{const id=g+k+c.join()+s;return cache[id]||(()=>{const A=new ARMES3D.Atelier();({tete:TETES,epaules:EPAULES,dos:DOS,soulier:SOULIERS})[g][k](A,c,s);return cache[id]=A.fini()})()};

// ---------- capes : un drap de points reliés, accroché aux épaules
const NX=11,NY=14,CAPES={1:[12.6,7.6],2:[11.2,6.8],3:[12.2,8.0],4:[13.4,8.2],5:[12.4,7.8],6:[13.4,8.4],7:[9.6,7.2],8:[8.8,7.2]};
const capeM=()=>{const m=new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},uniforms:{...LUMIERE.U,temps:TEMPS,m:{value:1},c1:{value:new T.Color},c2:{value:new T.Color},c3:{value:new T.Color}},vertexShader:`attribute vec2 q;varying vec2 u;varying vec3 vN,vP;void main(){u=q;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:LUMIERE.LUM+`uniform sampler2D tLin,tCuir;varying vec2 u;uniform vec3 c1,c2,c3;uniform float m,temps;
 vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}float h1(float x){return fract(sin(x*127.1)*43758.5);}
 float bd(float d,float w){float a=fwidth(d)*.8;return smoothstep(w+a,w-a,d);}
 void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec2 p=vec2((u.x-.5)*7.,u.y*13.);float e=min(min(u.x,1.-u.x)*7.,(1.-u.y)*13.);vec3 b=c1,c;
  if(m>4.5&&m<5.5||m>2.5&&m<3.5){float a=u.x*(m<4.?31.:23.);e-=(m<4.?.55:1.1)*abs(fract(a*.31)-.5)*2.+.35*abs(fract(a)-.5)*2.*step(.5,u.y)+(m<4.?0.:.8*pow(abs(fract(u.x*3.3+.2)-.5)*2.,4.));if(e<0.)discard;}
  float pl=sin(u.x*21.+sin(u.y*4.)*.8)*.6+sin(u.x*47.+u.y*3.)*.4,pli=.16*pl;pret(n);vec3 tx=(m>2.5&&m<3.5?texture2D(tCuir,p*.30):texture2D(tLin,p*.42)).rgb;n=normalize(cot(n,p)*vec3((tx.rg-.5)*1.25,1.));n=relief(n,pl*.10*smoothstep(0.,.25,u.y),1.);
  if(m<1.5){c=toon(b,n,pli,.03);c=mix(c,toon(c2,n,pli,.03),bd(abs(e-.55),.13));}
  else if(m<2.5){vec2 q=vec2(p.x+p.y,p.x-p.y)*1.15;vec2 g=abs(fract(q)-.5);float d=.5-max(g.x,g.y);if(d>.13&&e>.20&&length(g-.5)>.24)discard;b=length(g-.5)<.24?c2:c1;if(e<.2)b=c2;c=toon(b,n,0.,.03);vec2 i=floor(q);if(h2(i).x>.9&&length(g-.5)<.24)c=metal(c3,n,.1);}
  else if(m<3.5){float k=u.x*92.+sin(u.y*9.)*1.6,i=floor(k),f=fract(k),l=fract(u.y*10.+h1(i)*3.),w=smoothstep(0.,.5,f)*smoothstep(1.,.5,f);b=mix(b,c2,.55*smoothstep(.6,.0,min(u.x,1.-u.x)*3.));b*=.60+.62*l*w+.1*h1(i+3.);c=toon(gl_FrontFacing?b:c3*.8,relief(n,w*l,.20),(l-.6)*.5,.05);}
  else if(m<4.5){b=mix(c1,c1*1.5+vec3(.03,.03,.10),u.y);c=toon(b,n,pli,.03);vec2 q=p*1.05,i=floor(q),o=h2(i)*.6+.2,d=fract(q)-o;float r=length(d),s=min(abs(d.x),abs(d.y)),t=.5+.5*sin(temps*2.+h2(i).y*30.);c=mix(c,mix(c3,vec3(1.),.4)*(.75+.35*t),max(bd(r,.05+.04*h2(i+2.).x),bd(s,.018)*bd(r,.22)*step(.7,h2(i+7.).x))*step(.35,h2(i+5.).x));vec2 z=vec2(p.x,p.y-6.);float R=length(z);c=mix(c,metal(mix(c2,c3,.25),n,0.),bd(R,1.15));c=mix(c,c*.72,bd(length(z-vec2(-.35,.3)),.25)+bd(length(z-vec2(.4,-.35)),.17)+bd(length(z-vec2(.15,.55)),.12));c=mix(c,metal(c2,n,0.),bd(abs(R-1.45),.05));c=mix(c,toon(c2,n,0.,.03),bd(e,.28));}
  else if(m<5.5){c=toon(b,n,pli,.03);float q=.75+.25*sin(temps*3.+u.x*30.);c=mix(c,vec3(.10,.06,.07),smoothstep(2.6,1.1,e));c=mix(c,c2*q,smoothstep(.75,.35,e));c=mix(c,c3,smoothstep(.30,.06,e));vec2 g=vec2(p.x*1.3,p.y*.8+temps*-.0),i=floor(g+vec2(0.,temps*.6)),o=(h2(i)-.5)*.6,d=fract(g+vec2(0.,temps*.6))-.5-o;c=mix(c,mix(c2,c3,h2(i+1.).x),bd(length(d),.07*u.y+.015)*step(.6,h2(i+5.).x)*step(.25,u.y));}
  else if(m<6.5){c=toon(b,n,pli,.03);float k=e;float t=(1.-u.y)*13.<min(u.x,1.-u.x)*7.?p.x:p.y;vec2 g=vec2(fract(t*1.1),(k-.35)/.9);float gr=0.;if(g.y>0.&&g.y<1.){vec2 a=abs(g-.5);gr=max(step(.40,a.y),max(step(abs(g.x-.12),.08),step(abs(g.y-.5),.09)*step(.12,g.x)*step(g.x,.72))+step(abs(g.x-.68),.08)*step(.30,g.y)*step(g.y,.72));}vec3 or_=metal(c2,n,.05);c=mix(c,or_,min(gr,1.));c=mix(c,or_,bd(k,.13));}
  else if(m<7.5){float k=step(.5,fract(p.x*.72)),l=step(.5,fract(p.y*.72));b=mix(b,c2,.5*(k+l));c=toon(b,n,pli,.03);c=mix(c,toon(c1,n,pli,.03),bd(e,.22));}
  else{float k=fract(p.x*.36+.5);b=k<.5?c1:c2;c=toon(b,n,pli,.03);vec2 z=vec2(p.x,p.y-4.2);float R=length(z),a=atan(z.x,-z.y);float s=.72+.42*cos(a*5.);c=mix(c,toon(c3,n,.1,.03),bd(R-s*1.15,0.));c*=mix(1.,.5,bd(abs(R-s*1.15),.05));}
  if(!gl_FrontFacing&&!(m>1.5&&m<3.5))c*=.62;c*=mix(1.,.55,bd(e,.05));gl_FragColor=vec4(c,1.);}`});return m};
const TEMPS={value:0};
// a : 11 points d'accroche (monde), tr : repère du torse (monde → ellipse), jb : jambes [[a, b, rayon], …]
class Cape{constructor(monde,amb){const N=NX*NY;this.p=new Float32Array(N*3);this.q=new Float32Array(N*3);this.m=capeM();const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3));const u=new Float32Array(N*2),ix=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){u[(j*NX+i)*2]=i/(NX-1);u[(j*NX+i)*2+1]=j/(NY-1);if(i<NX-1&&j<NY-1){const a=j*NX+i;ix.push(a,a+NX,a+1,a+1,a+NX,a+NX+1)}}g.setAttribute('q',new T.BufferAttribute(u,2));g.setIndex(ix);this.o=new T.Mesh(g,this.m);this.o.userData.omb=LUMIERE.ombM;this.o.frustumCulled=false;monde.add(this.o);this.neuf=true}
 regle(m,c){this.m.uniforms.m.value=m;['c1','c2','c3'].forEach((k,i)=>this.m.uniforms[k].value.set(c[i]));this.d=CAPES[m];this.neuf=true}
 pas(dt,a,E,jb,dos,k){const p=this.p,q=this.q,[L,W]=this.d,l=L*k/(NY-1);const P=(i,j)=>(j*NX+i)*3;
  if(this.neuf||Math.hypot(p[0]-a[0][0],p[2]-a[0][2])>14){this.neuf=false;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=P(i,j),t=j/(NY-1);p[o]=a[i][0]+dos[0]*(.3+t*1.6);p[o+1]=a[i][1]-j*l*.98;p[o+2]=a[i][2]+dos[2]*(.3+t*1.6)}q.set(p);this.a=null;for(let n=0;n<26;n++)this.sous(1/60,a,a,1,E,jb,k,l,W,.86);q.set(p);this.fin();if(!dt){this.a=a;return}}
  if(!dt)return;const n=Math.max(1,Math.min(4,Math.ceil(dt/.0125))),b=this.a||a;for(let s=1;s<=n;s++)this.sous(dt/n,b,a,s/n,E,jb,k,l,W,Math.exp(-dt/n*3.2));this.a=a;this.fin()}
 sous(h,b,a,f,E,jb,k,l,W,fr){const p=this.p,q=this.q,g=h*h*125,vm=62*h;for(let o=NX*3;o<p.length;o+=3){const x=p[o],y=p[o+1],z=p[o+2];let vx=(x-q[o])*fr,vy=(y-q[o+1])*fr,vz=(z-q[o+2])*fr;const vl=Math.hypot(vx,vy,vz);if(vl>vm){vx*=vm/vl;vy*=vm/vl;vz*=vm/vl}p[o]+=vx;p[o+1]+=vy-g;p[o+2]+=vz;q[o]=x;q[o+1]=y;q[o+2]=z}
  for(let i=0;i<NX;i++)for(let c=0;c<3;c++)p[i*3+c]=q[i*3+c]=b[i][c]+(a[i][c]-b[i][c])*f;
  const lie=(A,B,r,wa,wb)=>{const x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.hypot(x,y,z)||1e-4,e=(d-r)/d/(wa+wb);p[A]+=x*e*wa;p[A+1]+=y*e*wa;p[A+2]+=z*e*wa;p[B]-=x*e*wb;p[B+1]-=y*e*wb;p[B+2]-=z*e*wb};
  for(let it=0;it<5;it++){for(let j=1;j<NY;j++){const w=W*k*(.70+.30*Math.min(1,j/(NY-1)*1.4))/(NX-1);for(let i=0;i<NX;i++){const o=(j*NX+i)*3;lie(o-NX*3,o,l,j>1?1:0,1);if(i<NX-1)lie(o,o+3,w,1,1);if(j>1&&it===0){lie(o-NX*6,o,l*1.98,j>2?.4:0,.4)}}}
   // le corps repousse le drap, puis le sol
   for(let o=NX*3;o<p.length;o+=3){const x=p[o]-E.c[0],y=p[o+1]-E.c[1],z=p[o+2]-E.c[2];const v=x*E.y[0]+y*E.y[1]+z*E.y[2];if(Math.abs(v)<E.h){const X=x*E.x[0]+y*E.x[1]+z*E.x[2],Z=x*E.z[0]+y*E.z[1]+z*E.z[2],r=Math.hypot(X/E.a,Z/E.b);if(r<1){const zz=Z<-.1*E.b?-Z*.0:Z,u=Math.max(.05,r),nX=X/u,nZ=Math.max(Z/u,E.b*Math.sqrt(Math.max(0,1-Math.min(1,(X/E.a)**2)))),dx=(X/E.a)*(X/E.a)<.9?0:nX-X,dz=nZ-Z;for(let c=0;c<3;c++){const m=E.x[c]*dx+E.z[c]*dz;p[o+c]+=m;q[o+c]+=m*.92}}}
    for(const[A,B,R]of jb){const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],wx=p[o]-A[0],wy=p[o+1]-A[1],wz=p[o+2]-A[2],t=Math.max(0,Math.min(1,(wx*dx+wy*dy+wz*dz)/(dx*dx+dy*dy+dz*dz))),ex=wx-dx*t,ey=wy-dy*t,ez=wz-dz*t,d=Math.hypot(ex,ey,ez);if(d<R){const m=(R-d)/(d||1);p[o]+=ex*m;p[o+1]+=ey*m;p[o+2]+=ez*m;q[o]+=ex*m*.92;q[o+1]+=ey*m*.92;q[o+2]+=ez*m*.92}}
    if(p[o+1]<.15){p[o+1]=.15;q[o]+=(p[o]-q[o])*.4;q[o+2]+=(p[o+2]-q[o+2])*.4}}}}
 fin(){this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}
 ote(){this.o.parent?.remove(this.o);this.g.dispose();this.m.dispose()}}
return{SLOTS,SETS,items,PRIX,deSet,propre,glsl:{FORME,PEINT,OURLET,JUPE},piece,Cape,TEMPS,NX,capes:CAPES}})();
