/* Les sons de « Sable et gnons ».
   Tous les bruitages tiennent dans sons/effets.mp3 ; sons.json dit où commence et finit chacun, avec ses variantes.
   sons/betes.mp3 contient les cris et les coups des animaux (champ f dans sons.json).
   sons/foule.mp3 et sons/combat.mp3 sont deux boucles (rumeur du public, musique de combat).
   SON.joue('poing',{vol,pan,vitesse,retard}) : joue une variante au hasard, jamais deux fois la même de suite.
   SON.elan, SON.choc, SON.pare… : choisissent le bon bruit selon l'arme. Tout le réglage est dans ARMES_SON et NIVEAUX.
   Le son ne démarre qu'après un premier appui : les navigateurs l'exigent. */
window.SON=(()=>{
const NIVEAUX={bruit:.85,magie:.75,voix:.8,menu:.7,foule:.75,musique:.6}; // équilibre général, avant les curseurs du joueur
// matière (parade, sortie, chute), élan, choc de taille. Les coups d'estoc prennent « pique ».
const ARMES_SON={couteau:['fer','elan_vif','entaille_vive'],dague:['fer','elan_vif','entaille_vive'],glaive:['fer','elan_lame','entaille'],faucille:['fer','elan_vif','entaille_vive'],sica:['fer','elan_lame','entaille_vive'],
 epee:['fer','elan_lame','entaille'],cimeterre:['fer','elan_lame','entaille'],hache:['fer','elan_long','entaille_lourde'],hache2:['fer','elan_lourd','entaille_lourde'],espadon:['fer','elan_lourd','entaille_lourde'],
 gourdin:['bois','elan_long','bois'],massue:['bois','elan_lourd','bois_lourd'],masse:['fer','elan_long','masse'],marteau:['lourd','elan_lourd','marteau'],fleau:['chaine','elan_chaine','masse'],enclume:['lourd','elan_lourd','enclume'],
 lance:['bois','elan_long','entaille'],trident:['fer','elan_long','entaille'],hallebarde:['fer','elan_lourd','entaille_lourde'],faux:['fer','elan_lourd','entaille'],baton:['bois','elan_long','bois'],rame:['bois','elan_lourd','bois_lourd'],
 fouet:['cuir','elan_long','fouet'],filet:['cuir','elan_long','filet'],boulet:['chaine','elan_chaine','marteau'],
 shuriken:['fer','elan_vif','entaille_vive'],couteaux:['fer','elan_vif','entaille_vive'],javelots:['bois','elan_long','pique'],hachettes:['fer','elan_long','entaille'],fronde:['cuir','tournoie','pierre'],amphore:['terre','elan_long','amphore']};
const ESTOC=/^(pique|estoc|double|piqueHaut)$/,CRI_BETE={chien:'chien',loup:'loup',hyene:'hyene',ours:'ours',lion:'lion',serpent:'serpent'},COUP_BETE=k=>k==='ours'?'coup_patte':'morsure';
const LEGERS=/^(pas|esquive|saigne|don0|appel|cuirasse)$/; // laissés de côté en vitesse ×4
let R={on:true,bruit:1,foule:1,musique:1};try{Object.assign(R,JSON.parse(localStorage.sableEtGnonsSons||'{}'))}catch{}
let ctx=null,sortie,bus={},carte=null,sprite=null,betes=null,dec=0,pret=null,octets=null,jeu=new Set,boucles={},dern={},der={},muet=false,enCombat=0;
const lu=async(u,j)=>{const r=await fetch(u);if(!r.ok)throw Error(u);return j?r.json():r.arrayBuffer()};
// décodage à 32 kHz : un tiers de mémoire en moins, sans différence audible
const decode=async b=>{for(const f of[32000,44100])try{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;return await new C(1,1,f).decodeAudioData(b.slice(0))}catch{}return ctx?ctx.decodeAudioData(b.slice(0)):null};
const charge=()=>pret||=(async()=>{const[c,b]=await Promise.all([lu('sons.json',1),lu('sons/effets.mp3')]);sprite=await decode(b);betes=await lu('sons/betes.mp3').then(decode).catch(()=>null);
 // certains navigateurs ajoutent un petit silence au début d'un mp3 : on se cale sur le « top » du début
 const x=sprite.getChannelData(0),n=sprite.sampleRate*.3|0;let i=0;while(i<n&&Math.abs(x[i])<.25)i++;dec=i<n?i/sprite.sampleRate-c.repere:0;if(Math.abs(dec)>.12)dec=0;carte=c})().catch(e=>{pret=null;console.warn('Sons indisponibles',e)});
const regle=()=>{if(!ctx)return;const t=ctx.currentTime,g=(n,v)=>n.gain.setTargetAtTime(v,t,.05);g(sortie,R.on&&!muet?.8:0);for(const k in bus)g(bus[k],NIVEAUX[k]*(k==='foule'?R.foule:k==='musique'?R.musique:R.bruit))};
const eveil=()=>{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
  ctx=new C;const c=ctx.createDynamicsCompressor();c.threshold.value=-11;c.knee.value=8;c.ratio.value=7;c.attack.value=.002;c.release.value=.14;sortie=ctx.createGain();sortie.gain.value=0;sortie.connect(c);c.connect(ctx.destination);for(const k in NIVEAUX){bus[k]=ctx.createGain();bus[k].gain.value=0;bus[k].connect(sortie)}regle();charge()}
 if(ctx.state!=='running'&&!document.hidden)ctx.resume?.().catch(()=>{})};
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,eveil,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend?.().catch(()=>{});else ctx.resume?.().catch(()=>{})});
const al=(a,b)=>a+Math.random()*(b-a),borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const choisit=n=>{const q=carte?.sons[n];if(!q)return null;let i=Math.random()*q.l.length|0;if(q.l.length>1&&i===dern[n])i=(i+1)%q.l.length;return i};
const joue=(n,o={})=>{S.journal?.(n,o);if(!ctx||!carte||ctx.state!=='running'||!R.on||muet)return 0;const q=carte.sons[n];if(!q||q.f&&!betes)return 0;const v=window.A3D?.speed||1,now=ctx.currentTime;
 if(v>=4&&LEGERS.test(n)||now-(der[n]||-9)<(n==='appel'?.25:n==='pas'?.08:.045))return 0;if(jeu.size>26&&!/^(foule|musique)$/.test(q.c))return 0;der[n]=now;
 const i=o.i??choisit(n);dern[n]=i;const[a,d]=q.l[i],s=ctx.createBufferSource(),g=ctx.createGain(),t=now+(o.retard||0),r=(o.vitesse||1)*(/^(musique|magie)$/.test(q.c)?1:al(.95,1.06));s.buffer=q.f?betes:sprite;s.playbackRate.value=r;g.gain.value=(o.vol??1)*(q.c==='musique'?1:al(.88,1.04))*(v>=4?.75:1);
 s.connect(g);let f=g;if(o.pan&&ctx.createStereoPanner){f=ctx.createStereoPanner();f.pan.value=borne(o.pan,-.75,.75);g.connect(f)}f.connect(bus[q.c]);s.start(t,Math.max(0,a+dec),d);
 const x={s,g,n,c:q.c};jeu.add(x);s.onended=()=>{jeu.delete(x);f.disconnect()};return d/r};
// arrête les sons en cours, en douceur
const coupe=(filtre=()=>true,d=.12)=>{if(!ctx)return;const t=ctx.currentTime;for(const x of jeu)if(filtre(x)){x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,d/3);try{x.s.stop(t+d)}catch{}}};
// boucles
const boucle=async(k,vol=1,fondu=1)=>{if(!ctx)return;const b=boucles[k]||={};b.veut=vol;if(b.s){b.g.gain.setTargetAtTime(vol,ctx.currentTime,fondu/3);return}if(!vol)return;
 try{await charge();if(!carte)return;b.buf||=await(b.p||=lu(`sons/${k}.mp3`).then(decode));if(!b.buf||!b.veut||b.s)return;const q=carte.boucles[k],s=b.s=ctx.createBufferSource(),g=b.g=ctx.createGain();s.buffer=b.buf;s.loop=true;s.loopStart=q.m;s.loopEnd=q.m+q.d;g.gain.value=0;g.gain.setTargetAtTime(b.veut,ctx.currentTime,fondu/3);s.connect(g);g.connect(bus[k==='foule'?'foule':'musique']);s.start(0,q.m+(k==='foule'?Math.random()*q.d:0))}catch(e){b.p=null;console.warn(e)}};
const cesse=(k,d=.6)=>{const b=boucles[k];if(!b)return;b.veut=0;if(!b.s)return;const{s,g}=b;b.s=b.g=null;g.gain.setTargetAtTime(0,ctx.currentTime,d/3);try{s.stop(ctx.currentTime+d*1.6)}catch{}};
const chance=p=>Math.random()<p,sexe=f=>f?.st?.sex?'f':'h',ecart={};
// une voix par gladiateur à la fois, jamais trop souvent
const voix=(f,k,p=1,o={})=>{const t=performance.now(),c=f.sonId||=Math.random();if(!chance(p)||t-(ecart[c]||-1e4)<(o.force?0:650))return;ecart[c]=t;const j=f.st?.corps??3;joue(k+'_'+sexe(f),{...o,vitesse:([1.08,1.05,1,.97,.92,.92,.86][j]||1)*(o.vitesse||1)})};
const mat=k=>k?(ARMES_SON[k]||['fer'])[0]:'';
const S={reglages:R,joue,coupe,boucle,cesse,ARMES_SON,
 get pret(){return!!carte},get marche(){return ctx?.state==='running'},get carte(){return carte},charge,eveil,
 regler(k,v){R[k]=v;try{localStorage.sableEtGnonsSons=JSON.stringify(R)}catch{}eveil();regle()},
 // avance à prendre pour que le sommet du souffle tombe sur le choc
 avance(n){return(carte?.sons[n]?.l[0][2]||.12)},
 nomElan:(arme,geste)=>arme?ARMES_SON[arme]?.[1]||'elan_long':/^pied|^saute/.test(geste)?'elan_long':'elan_poing',
 elan(f,geste,pan){const k=f.arme,W=window.ARMES?.[k];joue(S.nomElan(k,geste),{pan,vol:k?1:.9});voix(f,'effort',!k?.22:W?.s>=1.5?.6:.28,{pan,vol:.8,retard:.05})},
 nomChoc(arme,geste){if(!arme)return/^pied|^saute/.test(geste)?'pied':'poing';if(ESTOC.test(geste)&&mat(arme)!=='cuir')return arme==='baton'?'bois':'pique';if(geste==='talon')return'bois';return ARMES_SON[arme]?.[2]||'entaille'},
 choc({a,d,arme,geste,crit,ko,jette,pan}){const n=S.nomChoc(arme,geste),q={pan};joue(n,{...q,vitesse:ko?.88:1});if(jette)joue('poing',{...q,vol:.5});if(crit||ko)joue('critique',{...q,vol:ko?1:.8});
  if(d&&!d.k){if(d.U?.arm?.value||d.casque&&chance(.5))joue('cuirasse',{...q,vol:d.U?.arm?.value?1:.7});if(ko)voix(d,'ko',1,{...q,force:1,retard:.06});else voix(d,'aie',crit?1:.42,{...q,force:crit,retard:.05})}
  if(crit||ko)joue(ko?'ouais':'oh',{retard:ko?.25:.12,vol:ko?1:.85})},
 bete({k,rate,bloc,crit,ko,d,pan}){if(!rate){joue(COUP_BETE(k),{pan});if(crit||ko)joue('critique',{pan,vol:ko?1:.8});if(d&&!d.k)voix(d,ko?'ko':'aie',ko||crit?1:.5,{pan,force:ko,retard:.05});if(ko)joue('ouais',{retard:.25})}else if(bloc)joue('ecu',{pan,vol:.7})},
 criBete(k,o){joue(CRI_BETE[k]||'chien',o)},
 pare({a,d,bloc,pan,gros}){const x=mat(a),y=mat(d),q={pan,vol:gros?1:.85};if(bloc)return joue('ecu',{...q,vitesse:gros?.88:1});if(!x||!y||x==='cuir'||x==='terre')return joue('bras',q);const f=m=>m!=='bois'&&m!=='cuir';joue(f(x)&&f(y)?'fer_fer':f(x)||f(y)?'fer_bois':'bois_bois',{...q,vitesse:gros?.86:1})},
 sort(k,pan){const m=mat(k);joue({fer:'sort_fer',bois:'sort_bois',lourd:'sort_fer',chaine:'sort_chaine',cuir:'sort_cuir',terre:'sort_bois'}[m]||'sort_fer',{pan,vitesse:m==='lourd'?.78:window.ARMES?.[k]?.s>=1.5?.88:1})},
 tombe(k,pan){const m=k==='bouclier'?'lourd':mat(k);if(k==='pierre'||k==='eclat')return;joue({fer:'tombe_fer',bois:'tombe_bois',lourd:'tombe_lourd',chaine:'tombe_chaine',cuir:'tombe_chaine',terre:'tombe_bois'}[m]||'tombe_fer',{pan,vol:.85})},
 // ambiance d'un combat : la rumeur, la sonnerie, puis la musique
 debut(){coupe(x=>x.c==='musique'||x.c==='foule');clearTimeout(enCombat);boucle('foule',1,1.2);const v=window.A3D?.speed||1;joue('entree',{vol:.95});enCombat=setTimeout(()=>boucle('combat',1,.5),v>=4?600:3300)},
 fin(gagne,sacre){clearTimeout(enCombat);cesse('combat',.5);joue(gagne?sacre?'sacre':'victoire':'defaite',{retard:.25});joue(gagne?'triomphe':'depit',{vol:gagne?1:.9});boucle('foule',.55,3)},
 arret(){clearTimeout(enCombat);cesse('combat',.4);cesse('foule',.7);coupe(x=>x.c!=='menu',.4)}};
// les octets sont lus d'avance, sans gêner l'arrivée des gladiateurs
setTimeout(()=>charge(),2500);
return S})();
