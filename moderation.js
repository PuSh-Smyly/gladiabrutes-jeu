/* Modération de « Gladiabrutes » (aucun dessin) : ce que les joueurs écrivent et que d'autres lisent, noms, devises et forum.
   MODERE.nom(texte)  : vide si le nom est acceptable, sinon la raison du refus, à montrer.
   MODERE.net(texte)  : le même texte, gros mots et coordonnées remplacés par des étoiles. À passer sur tout texte venu d'un autre joueur, à l'affichage :
                        un jeu modifié pourrait envoyer n'importe quoi.
   MODERE.clair(nom)  : le nom s'il est acceptable, sinon un nom neutre (gladiateurs des autres joueurs).
   Signalements : signalements/<joueur> {l:[{t date, r raison, k type (message, sujet, joueur, clan), c clan, s sujet, u auteur, i message ou gladiateur, n nom, x texte}]}
     (la file que lit le propriétaire du jeu) et clans/<clan>/signalements/<joueur> {l:{clé : raison}} (ce que voit le chef). Chacun n'écrit que les siens.
   bannis/<joueur> {t} : interdit de forum par le propriétaire du jeu. S.bloq {joueur : nom} : joueurs que j'ai bloqués, connus de moi seul.
   SEUIL : nombre de joueurs qui doivent signaler un message pour qu'il soit masqué à tous, en attendant le chef. */
window.MODERE=(()=>{
const SEUIL=3,GARDE=40,RAISONS=[['insulte','Insultes ou haine'],['choque','Contenu choquant ou sexuel'],['harcele','Harcèlement ou menaces'],['perso','Informations personnelles'],['pub','Publicité ou arnaque'],['autre','Autre raison']];
// mots entiers, sans accents ; les pluriels et les féminins courants sont reconnus. ENTIER : reconnus même au milieu d'un nom
const MOTS=new Set('connard conard connasse conasse salope salop salopard pute putain ptain encule enculer enculeur enculade fdp ntm niquer nique niker batard bougnoule bougnoul bicot youpin youtre negre negresse bamboula chinetoque pede pd pedale tapette tarlouze tantouze gouine lopette couille couillon bite teub teube chatte branleur branleuse branler branlette baiser baise sodomie suceuse pouffiasse poufiasse grognasse petasse trainee pedophile pedo violeur nazi hitler triso mongolien fuck fucker fucking motherfucker shit bitch cunt nigger nigga faggot fag slut whore asshole porn porno wank pussy puta puto maricon pendejo cabron kys'.split(' '));
const ENTIER=['connard','connass','salope','encul','bougnoul','youpin','tarlouz','hitler','nigger','nigga','faggot','pedophil','putain','fuck','bitch'];
const PHRASES=[/\b(?:suicide[ -]?toi|tue[ -]?toi|va (?:te pendre|crever|mourir)|kill yourself)\b/g,/\b(?:nik|nique) (?:ta|tes?|vos|sa) (?:mere|race|morts?|mamans?)\b/g];
const LEET={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a','$':'s','!':'i','€':'e'};
const plat=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');
// « C0NNNARD » → « conard » : lettres répétées réduites à une seule, dans le texte comme dans la liste
const serre=s=>s.replace(/(.)\1+/g,'$1'),leet=s=>s.replace(/[013457@$!€]/g,c=>LEET[c]);
const SERRES=new Set([...MOTS].map(serre)),ENTS=ENTIER.map(serre);
// « baise la main », « une bite d'amarrage » : tant pis. Mais « bite » serré donne « bite », pas « bitte » : on garde les mots courants du français
const SAUFS=new Set('bitte bittes baiser baisers batarde batardes chattes conte comte puits trainees'.split(' '));
const gros=m=>{const p=plat(m).replace(/^[!]+|[!]+$/g,'');if(!/[a-z]/.test(p)||SAUFS.has(p))return false;const f=serre(leet(p));for(const x of[f,f.replace(/s$/,''),f.replace(/es?$/,''),f.replace(/es?$/,'e')])if(SERRES.has(x))return true;return false};
const COORD=[/\b[\w.+-]+\s?(?:@|\(at\)|\[at\])\s?[\w-]+(?:\s?\.\s?[a-z]{2,})+/gi,/(?:https?:\/\/|www\.)\S+/gi,/\b[\w-]+\.(?:com|fr|net|org|gg|io|me|tv|ru|xyz|be|ch|eu|app|link|ly)\b(?:\/\S*)?/gi,/(?:\+\s?\d{2}|\b00\s?\d{2}|\b0)[\s.\-/]?[1-9](?:[\s.\-/]?\d{2}){4}\b/g];
const etoiles=s=>s.replace(/\S/g,'*');
const net=t=>{if(t===null||t===undefined)return'';let s=String(t);for(const r of COORD)s=s.replace(r,etoiles);s=s.replace(/[\p{L}\p{M}\p{N}@$!€]+/gu,m=>gros(m)?etoiles(m):m);
 // lettres écartées : « c o n n a r d »
 s=s.replace(/(?<![\p{L}\p{N}])(?:[\p{L}\p{N}@$][ ._\-*]){3,}[\p{L}\p{N}@$](?![\p{L}\p{N}])/gu,m=>gros(m.replace(/[ ._\-*]/g,''))?etoiles(m):m);
 // phrases : cherchées dans le texte sans accents, quand il garde la même longueur
 const p=plat(s);if(p.length===s.length)for(const r of PHRASES)for(const m of p.matchAll(r))s=s.slice(0,m.index)+etoiles(m[0])+s.slice(m.index+m[0].length);return s};
const nom=t=>{const s=String(t||'').trim();if(!s)return'';if(net(s)!==s)return COORD.some(r=>new RegExp(r.source,r.flags.replace('g','')).test(s))?'Pas d’adresse ni de numéro dans un nom.':'Ce nom n’est pas accepté ici. Choisis-en un autre.';const f=serre(leet(plat(s))).replace(/[^a-z]/g,'');return ENTS.some(x=>f.includes(x))||SERRES.has(f)?'Ce nom n’est pas accepté ici. Choisis-en un autre.':''};
const vus=new Map,clair=(n,sinon='Gladiateur')=>{if(!vus.has(n)){if(vus.size>3000)vus.clear();vus.set(n,nom(n)?sinon:n)}return vus.get(n)};
// deux noms sont les mêmes sans tenir compte des accents, des majuscules ni des espaces
const cle=s=>plat(s).replace(/[^a-z0-9]/g,'');
return{SEUIL,GARDE,RAISONS,raison:k=>RAISONS.find(r=>r[0]===k)?.[1]||'Autre raison',net,nom,clair,cle}})();
