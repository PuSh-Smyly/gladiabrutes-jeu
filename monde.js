/* Classements mondiaux de « Sable et gnons » (aucun dessin). Un document par joueur, « brutes/<joueur> » : ses gladiateurs, tels qu'ils sont aujourd'hui.
   La Fosse sans fin : étage franchi aujourd'hui (fr) et depuis toujours (fm) ; à étage égal, la brute de plus petit niveau passe devant.
   Puissance : niveau, armes et capacités (CLANS.puissance). Rang : les brutes d'un même rang, par niveau.
   Sans connexion, seuls les gladiateurs de l'appareil sont classés. Les données des autres joueurs passent toujours par propre(). */
window.MONDE=(()=>{
const M={db:null,uid:'moi',ok:false,l:[],lu:0,err:false,ex:[]};let t,dernier='',cx;
const num=(x,m=1e6)=>Math.max(0,Math.min(m,Math.round(+x)||0));
const fiche=g=>({...cx.slim(g),id:g.id,rg:num(g.rg,11),vr:g.vr?1:0,tr:num(g.tro),ins:num(g.ins),...(g.ph?.g?{ph:{j:num(g.ph.j),g:cx.slim(g.ph.g)}}:{}),cr:num(g.cr,1e14),fj:num(g.fo?.j),fr:num(g.fo?.r,300),fm:num(g.fo?.max,300),po:cx.ouvert()?1:0,w:num(g.w),d:num(g.l),c:cx.clan()||''});
// range une liste de gladiateurs. force : toutes les brutes, par puissance. rang : celles du rang rg, par niveau ; à niveau égal, celle qui a déjà gagné le tournoi, puis la puissance.
const lph=x=>{try{return x?.g?{j:num(x.j),g:cx.propre(x.g)}:undefined}catch{}};
const lit=(u,l,m=0)=>(Array.isArray(l)?l:[]).slice(0,12).map(x=>{let g;try{g=cx.propre(x)}catch{return null}return{g,u,id:u+'|'+String(x.id).slice(0,40),p:CLANS.puissance(g),rg:num(x.rg,11),vr:x.vr?1:0,tr:num(x.tr),ins:num(x.ins),ph:lph(x.ph),cr:num(x.cr,1e14),fr:num(x.fj)===TOURNOIS.jour()?num(x.fr,300):0,fm:num(x.fm,300),po:x.po?1:0,m,w:num(x.w),d:num(x.d),c:MODERE.clair(String(x.c||'').slice(0,24),'')}}).filter(Boolean);
const tous=()=>[...lit(M.uid,cx.gs().map(fiche)),...M.l.filter(x=>x.u!==M.uid),...M.ex];
const rang=(k,rg)=>tous().filter(x=>k==='fosse'?x.fr>0:k!=='rang'||x.rg===rg).sort((a,b)=>(k==='fosse'?b.fr-a.fr||a.g.lvl-b.g.lvl:k==='rang'?b.g.lvl-a.g.lvl||b.vr-a.vr||b.p-a.p:b.p-a.p||b.g.lvl-a.g.lvl)||b.w-a.w||(a.id<b.id?-1:1)).map((x,i)=>({...x,n:i+1,moi:x.u===M.uid}));
const envoie=async()=>{if(!M.db||!cx.gs().length)return;const l=JSON.parse(JSON.stringify(cx.gs().map(fiche))),j=JSON.stringify(l);if(j===dernier)return;try{await M.db.doc('brutes/'+M.uid).set({m:Date.now(),l});dernier=j}catch(e){console.warn('classement',e)}};
const sync=()=>{if(!M.db)return;clearTimeout(t);t=setTimeout(envoie,4000)};
// relit au plus une fois par minute
const charge=async()=>{if(!M.db||Date.now()-M.lu<6e4)return;M.lu=Date.now();try{const s=await M.db.collection('brutes').limit(1000).get();M.l=s.docs.flatMap(d=>lit(d.id,d.data()?.l,num(d.data()?.m,1e14)));M.ok=true;M.err=false}catch(e){console.warn('classement',e);M.err=true;M.lu=0}cx.maj()};
// lecture fraîche de toutes les brutes, pour tirer un tournoi (tournois.js)
const lis=async()=>{const s=await M.db.collection('brutes').limit(1000).get();return s.docs.flatMap(d=>lit(d.id,d.data()?.l,num(d.data()?.m,1e14)))};
// partie recommencée : ses anciens gladiateurs quittent les classements
// sur : prévient si l'effacement n'a pas pu se faire (compte supprimé)
const vide=async sur=>{clearTimeout(t);dernier='';M.l=M.l.filter(x=>x.u!==M.uid);if(M.db)try{await M.db.doc('brutes/'+M.uid).delete()}catch(e){if(sur)throw e;console.warn('classement',e)}};
// un seul gladiateur d'un joueur, tel qu'il est aujourd'hui (liens de défi) ; null s'il n'existe plus
const brute=async(u,id)=>{const s=await M.db.doc('brutes/'+u).get();return s.exists?lit(u,s.data()?.l,num(s.data()?.m,1e14)).find(x=>x.id===u+'|'+id)||null:null};
return{M,vide,lis,envoie,brute,tous:()=>tous().map(x=>({...x,moi:x.u===M.uid})),init:c=>cx=c,brancher(db,uid){M.db=db;if(db){M.uid=uid;sync();charge()}cx.maj()},sync,charge,rang}})();
