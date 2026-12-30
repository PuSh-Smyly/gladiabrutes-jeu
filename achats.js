/* Le comptoir de « Gladiabrutes » : des sesterces, des crédits ou des potions contre de l'argent (aucun dessin).
   Fermé tant qu'aucun guichet n'est branché : c'est l'application qui le branchera, avec le paiement d'Apple ou de Google.
     ACHATS.brancher({vendeur:{nom, adresse, contact, mediateur, conditions}, prix(id) → prix d'une unité en euros,
       achete(id, q) → Promise<{t: numéro de transaction}> ou null si le joueur renonce, rembourse(t, q) → Promise<true ou false>})
   Sans l'identité complète du vendeur, le comptoir refuse d'ouvrir.
   Règles suivies (principes du réseau européen CPC sur les monnaies virtuelles, 21 mars 2025, et code de la consommation) :
   - le prix en euros est écrit à côté de tout ce que les deux monnaies achètent ; il est calculé sur le prix à l'unité, sans compter la remise d'un lot ;
   - tout se vend aussi à l'unité, et une unité vaut le prix d'un objet : pas de reliquat forcé ni de lot obligatoire ; jamais de compte à rebours ni de fausse promotion ; les chances d'un coffre sont affichées avant l'achat ;
   - aucun objet tiré au hasard contre de l'argent : les sesterces achetés (S.payes) ne paient pas les coffres ;
   Un écart choisi par l’auteur (28 décembre 2026) : deux monnaies. À revoir avant d'ouvrir les paiements (documents du projet, boutique-achats.md) ;
   - achats bloqués au départ : un adulte les débloque avec un code, demandé à chaque achat, et fixe un plafond par mois ;
   - accord pour profiter tout de suite de l'achat donné par une case, à part du bouton de paiement ;
   - ce qui n'est ni dépensé ni bu se rend pendant 14 jours ; rien ne se vend qui ne se gagne aussi en jouant.
   Dans la partie : S.achats [{t, id, q quantité, r quantité rendue, e prix payé à l'unité, d date, k date de l'accord}], S.pay {c code brouillé, m plafond par mois en euros, e erreurs de suite, a attente jusqu'à}. */
window.ACHATS=(()=>{
// à l'unité, puis deux lots. b : le produit à l'unité, k : combien il en vaut. Les id sont ceux des magasins d'Apple et de Google : ne plus les changer une fois les ventes ouvertes
const PRODUITS=[{id:'sesterces',n:'Sesterces',s:150,e:.29,im:'pile-s-1'},{id:'credits',n:'Crédits',v:100,e:.99,im:'pile-v-1'},{id:'potion',n:'Grande potion',p:6,np:1,e:.79,im:'potion-6'},
 {id:'sesterces_900',b:'sesterces',k:6,s:900,e:1.49,im:'pile-s-2'},{id:'credits_400',b:'credits',k:4,v:400,e:3.49,im:'pile-v-2'},{id:'potions_5',b:'potion',k:5,p:6,np:5,e:3.49,im:'potions-5'},
 {id:'sesterces_3000',b:'sesterces',k:20,s:3000,e:4.49,im:'pile-s-4'},{id:'credits_1000',b:'credits',k:10,v:1000,e:7.99,im:'pile-v-4'},{id:'potions_12',b:'potion',k:12,p:6,np:12,e:7.49,im:'potions-12'}];
const QMAX=10,PLAFONDS=[5,10,20],JOURS=14,ESSAIS=5,PAUSE=36e5;
const M={g:null},trouve=id=>PRODUITS.find(x=>x.id===id),qmax=id=>trouve(id)?.b?3:QMAX,actif=()=>!!M.g;
const brancher=g=>{const v=g?.vendeur;M.g=g&&v&&v.nom&&v.adresse&&v.contact&&v.mediateur?g:null;return actif()};
const euros=x=>x.toFixed(2).replace('.',',')+'\u00a0€',unite=id=>+M.g?.prix?.(id)||trouve(id).e,total=(id,q)=>Math.round(unite(id)*100)*q/100,prix=(id,q=1)=>euros(total(id,q));
// ce que coûte une unité dans un lot, pour comparer : « 0,62 € »
const dansLot=id=>{const x=trouve(id);return x?.b?euros(Math.round(unite(id)/x.k*100)/100):''};
// ce que valent n sesterces ou n crédits (m : 'credits'), en euros, à côté de chaque prix du jeu quand le comptoir est ouvert
const vaut=(n,m='sesterces')=>{const x=trouve(m);return actif()?euros(Math.max(.01,n*unite(m)/(x.s||x.v))):''};
// ---------- protection : code à 4 chiffres et plafond du mois
const brouille=(c,s)=>{let h=2166136261;for(let k=0;k<4000;k++)for(const x of s+c)h=Math.imul(h^x.charCodeAt(0),16777619);return s+'.'+(h>>>0).toString(36)};
const bonCode=c=>/^\d{4}$/.test(c),ouvert=S=>!!S.pay,attend=(S,t=Date.now())=>Math.max(0,(S.pay?.a||0)-t);
const code=(S,c,t=Date.now())=>{const p=S.pay;if(!p||attend(S,t))return false;if(brouille(String(c),p.c.split('.')[0])===p.c){p.e=0;return true}if(++p.e>=ESSAIS){p.e=0;p.a=t+PAUSE}return false};
const debloque=(S,c,m)=>{if(S.pay||!bonCode(c)||!PLAFONDS.includes(m))return false;S.pay={c:brouille(c,Math.random().toString(36).slice(2,8)),m,e:0,a:0};return true};
const plafond=(S,c,m)=>PLAFONDS.includes(m)&&code(S,c)&&(S.pay.m=m,true),bloque=(S,c)=>code(S,c)&&(delete S.pay,true);
const mois=t=>{const d=new Date(t);return d.getFullYear()*12+d.getMonth()},depense=(S,t=Date.now())=>Math.round((S.achats||[]).filter(a=>mois(a.d)===mois(t)).reduce((s,a)=>s+(a.q-(a.r||0))*a.e*100,0))/100;
// le nombre d'unités que le plafond permet encore ce mois-ci
const reste=(S,id)=>!S.pay?0:Math.max(0,Math.min(qmax(id),Math.floor((S.pay.m-depense(S))*100/Math.round(unite(id)*100)+1e-6)));
// ---------- achat, livraison (une seule fois par transaction), remboursement
const verse=(S,x,n)=>{if(x.s){S.bourse=Math.max(0,(S.bourse||0)+n*x.s);S.payes=Math.min(S.bourse,Math.max(0,(S.payes||0)+n*x.s))}if(x.v)S.credits=Math.max(0,(S.credits||0)+n*x.v);if(x.p)S.potions[x.p]=Math.max(0,(S.potions[x.p]||0)+n*x.np)};
const livre=(S,id,q,t,k=Date.now())=>{const x=trouve(id);if(!x||!t||!(q>0)||(S.achats||=[]).some(a=>a.t===String(t)))return null;S.achats.push({t:String(t),id,q,r:0,e:unite(id),d:Date.now(),k});verse(S,x,q);return x};
// o : {code, accord}. Rend {x} si c'est livré, sinon {non: raison}
const achete=async(S,id,q,o)=>{if(!actif()||!trouve(id))return{non:'ferme'};if(!ouvert(S))return{non:'bloque'};if(!Number.isInteger(q)||q<1||q>qmax(id))return{non:'quantite'};if(q>reste(S,id))return{non:'plafond'};if(!o?.accord)return{non:'accord'};if(attend(S))return{non:'attente'};if(!code(S,o.code))return{non:attend(S)?'attente':'code'};const k=Date.now(),r=await M.g.achete(id,q);const x=r?.t?livre(S,id,q,r.t,k):null;return x?{x}:{non:'renonce'}};
// ce qui peut encore être rendu d'un achat : pas plus que ce qui reste dans la réserve
const rendable=(S,a,t=Date.now())=>{const x=trouve(a.id);if(!x||t-a.d>JOURS*864e5)return 0;return Math.max(0,Math.min(a.q-(a.r||0),Math.floor(x.s?(S.payes||0)/x.s:x.v?S.credits/x.v:(S.potions[x.p]||0)/x.np)))};
const rembourse=async(S,t)=>{const a=(S.achats||[]).find(a=>a.t===String(t)),n=a?rendable(S,a):0;if(!actif()||!n||!await M.g.rembourse?.(a.t,n))return 0;a.r=(a.r||0)+n;verse(S,trouve(a.id),-n);return n};
// remboursement décidé par le magasin : reprend ce qui avait été livré, sans descendre sous zéro
const repris=(S,t)=>{const a=(S.achats||[]).find(a=>a.t===String(t)),n=a?a.q-(a.r||0):0;if(!n)return false;a.r=a.q;verse(S,trouve(a.id),-n);return true};
return{PRODUITS,QMAX,qmax,dansLot,PLAFONDS,JOURS,trouve,actif,brancher,vendeur:()=>M.g?.vendeur,euros,unite,total,prix,vaut,bonCode,ouvert,attend,code,debloque,plafond,bloque,depense,reste,livre,achete,rendable,rembourse,repris}})();
