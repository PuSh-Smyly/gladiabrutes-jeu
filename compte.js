/* Le compte du joueur dans « Gladiabrutes » (aucun dessin : l'écran « Mon compte » est dans index.html).
   Dans la page Claude, le compte est celui de Claude : window.claude donne la base et l'identifiant, rien à créer.
   Dans l'application, un service de comptes remplace la page. Le poser AVANT de charger ce fichier : window.COMPTE_SERVICE = {
     db                      la base, de même forme que celle de la page (doc, collection, get, set, update, delete, onSnapshot, acquire)
     peut                    {mail, apple} : ce que ce service sait faire sur cet appareil
     invite()                → Promise<{uid}> : une session sans compte, attachée à l'appareil (la partie est en ligne sans rien demander) ; null si hors connexion
     session()               → {uid, par:'mail' ou 'apple', mail} ou null si aucun compte n'est ouvert
     apple()                 → Promise<session> ; null si le joueur renonce (feuille « Se connecter avec Apple »)
     mail(adresse)           → Promise<{ok:1}> : envoie un code à 6 chiffres ; {non:'adresse' ou 'trop'} sinon
     code(adresse, code)     → Promise<session>, crée le compte s'il n'existe pas ; {non:'code', 'perime' ou 'trop'} sinon
     deconnecte()            → Promise
     supprime()              → Promise<true> : efface le compte et tout ce que le serveur garde, et révoque l'accès donné par Apple }
   Pas de mot de passe : un code reçu par mail suffit, donc rien à voler ni à oublier.
   On joue sans compte ; la partie est alors sur l'appareil, et elle suit le joueur quand il en crée un.
   CONTACT : adresse à montrer aux joueurs (obligatoire dans les magasins d'applications dès qu'il y a un forum). Vide : rien ne s'affiche. */
window.COMPTE=(()=>{
const CONTACT='',AGE=15,ATTENTE=30e3; // en France, un compte avant 15 ans demande l'accord d'un parent ; un nouveau code toutes les 30 secondes au plus
const CLES=['sableEtGnons','sableEtGnonsClans','sableEtGnonsTournois','sableEtGnonsSons','sableEtGnonsImage'];
const M={v:window.COMPTE_SERVICE||null,user:null,envoi:0};
const actif=()=>!!M.v,session=()=>M.v?.session?.()||null;
// d'où viennent la base et l'identifiant ; null : partie gardée sur l'appareil seulement
const source=async()=>{if(M.v){const s=session()||await M.v.invite?.();return s?.uid?{db:M.v.db,uid:s.uid}:null}const c=window.claude;if(!c?.use)return null;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return null;M.user=user;const uid=await user.id();return uid?{db,uid}:null};
const proprio=async()=>{try{return!!await(M.v||M.user)?.isOwner?.()}catch{return false}};
const bonneAdresse=a=>/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(a)&&a.length<=254,bonCode=c=>/^\d{6}$/.test(c);
const essaie=async f=>{try{return await f()||null}catch(e){console.warn('compte',e);return{non:'reseau'}}};
const NON={adresse:'Cette adresse n’existe pas. Vérifie-la.',trop:'Trop d’essais. Attends quelques minutes.',code:'Ce n’est pas le bon code. Regarde le dernier mail reçu.',perime:'Ce code n’est plus valable. Demande-en un autre.',reseau:'Pas de connexion. Réessaie dans un instant.',age:'Il faut avoir '+AGE+' ans, ou l’accord d’un parent.',attends:'Un code vient de partir. Attends quelques secondes avant d’en demander un autre.'};
const mail=async(a,accord,t=Date.now())=>{a=String(a).trim().toLowerCase();if(!bonneAdresse(a))return{non:'adresse'};if(!accord)return{non:'age'};if(t-M.envoi<ATTENTE)return{non:'attends'};const r=await essaie(()=>M.v.mail(a));if(r?.ok){M.envoi=t;return{ok:1,a}}return{non:r?.non||'reseau'}};
const code=async(a,c)=>{c=String(c).replace(/\s/g,'');if(!bonCode(c))return{non:'code'};const r=await essaie(()=>M.v.code(a,c));return r?.uid?{s:r}:{non:r?.non||'code'}};
const apple=async accord=>{if(!accord)return{non:'age'};const r=await essaie(()=>M.v.apple());return r?.uid?{s:r}:r?.non?{non:r.non}:{}};
// oublie tout ce que l'appareil garde. sauf : clés à laisser (les réglages, quand on se déconnecte)
const vide=(sauf=[])=>{for(const k of CLES)if(!sauf.includes(k))try{delete localStorage[k]}catch{}};
// « f•••••@gmail.com » : l'adresse n'est pas montrée en entier à qui regarde l'écran
const cache=a=>String(a||'').replace(/^(.)[^@]*/,'$1•••••');
const peut=k=>!!M.v?.peut?.[k];
return{M,CONTACT:window.APPLI?.contact||CONTACT,AGE,peut,actif,session,source,proprio,mail,code,apple,non:k=>NON[k]||NON.reseau,vide,cache,REGLAGES:['sableEtGnonsSons','sableEtGnonsImage'],
 deconnecte:()=>essaie(async()=>{await M.v.deconnecte();return{ok:1}}),supprime:()=>M.v?M.v.supprime():Promise.resolve(true)}})();
