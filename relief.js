/* Blasons de clan en relief : bouclier d'émail cloisonné, bord de bronze clouté, emblème de métal ciselé.
   RELIEF.image(clé, fabrique) rend l'adresse de l'image si elle est prête, sinon '' et la prépare : chaque <svg data-bl="clé"> de la page est alors remplacé.
   fabrique() : {f: contour, m: motif, bord: 1 si le motif est une bordure, A, B, K: couleurs, cy, k: place de l'emblème, poly: [[points, creux]]} (voir clans.js). */
window.RELIEF=(()=>{
const S=2.6,W=Math.round(100*S),H=Math.round(122*S),N=W*H,fait={},file=[];let enCours=false,cv,cx,bruit;
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)),min=Math.min,max=Math.max;
// dessine et relève la transparence
const masque=d=>{cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,W,H);cx.setTransform(S,0,0,S,0,0);cx.fillStyle=cx.strokeStyle='#000';cx.lineJoin='round';d(cx);const a=cx.getImageData(0,0,W,H).data,o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=a[i*4+3]/255;return o};
const flou=(a,r,p=2)=>{let u=a,v=new Float32Array(N);r=max(1,Math.round(r));const q=1/(2*r+1);for(let n=0;n<p;n++){let w=new Float32Array(N);for(let y=0;y<H;y++){let s=0,o=y*W;for(let x=-r;x<=r;x++)s+=u[o+min(W-1,max(0,x))];for(let x=0;x<W;x++){w[o+x]=s*q;s+=u[o+min(W-1,x+r+1)]-u[o+max(0,x-r)]}}v=new Float32Array(N);for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=w[min(H-1,max(0,y))*W+x];for(let y=0;y<H;y++){v[y*W+x]=s*q;s+=w[min(H-1,y+r+1)*W+x]-w[max(0,y-r)*W+x]}}u=v}return u};
const grain=()=>{if(bruit)return bruit;let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=r();const b=flou(a,2),c=flou(a,7);bruit=new Float32Array(N);for(let i=0;i<N;i++)bruit[i]=(b[i]-.5)*3+(c[i]-.5)*7;return bruit};
const fabrique=o=>{if(!cv){cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d',{willReadFrequently:true})}
 const P=new Path2D;P.addPath(new Path2D(o.f),o.rond?new DOMMatrix([.93,0,0,.93,3.5,4.2]):undefined);const M=o.m?new Path2D(o.m):null,ec=masque(c=>c.fill(P)),bord=masque(c=>{c.save();c.clip(P);c.lineWidth=15;c.stroke(P);c.restore()}),fil=masque(c=>{c.save();c.clip(P);c.lineWidth=17.5;c.stroke(P);c.restore()});
 const mo=masque(c=>{if(M)c.fill(M);if(o.bord){c.lineWidth=30;c.stroke(P)}}),cl=masque(c=>{c.lineWidth=2.1;if(M)c.stroke(M);if(o.bord){c.save();c.clip(P);c.lineWidth=32;c.stroke(P);c.globalCompositeOperation='destination-out';c.lineWidth=28.5;c.stroke(P);c.restore();c.globalCompositeOperation='source-over'}});
 const em=masque(c=>{c.translate(50,o.cy);c.scale(o.k,o.k);for(const[p,q]of o.poly){c.globalCompositeOperation=q?'destination-out':'source-over';c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fill()}c.globalCompositeOperation='source-over'});
 // clous du bord
 const clous=[];{let L=[];const s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',o.f);const rd=o.rond?.93:1;const l=s.getTotalLength(),n=Math.max(10,Math.round(l/26));for(let i=0;i<n;i++){const p=s.getPointAtLength(i/n*l),X=rd<1?p.x*rd+3.5:p.x,Y=rd<1?p.y*rd+4.2:p.y,dx=50-X,dy=56-Y,k=3.9/Math.hypot(dx,dy);clous.push([X+dx*k,Y+dy*k])}}
 const ri=masque(c=>{for(const[x,y]of clous){c.beginPath();c.arc(x,y,2.15,0,7);c.fill()}});
 const dome=flou(ec,20,3),b1=flou(bord,2.4*S/2.6),e1=flou(em,1.7),e2=flou(em,5),c1=flou(cl.map((v,i)=>v*(1-em[i])*(1-bord[i])),1,1),r1=flou(ri,1.4),om=flou(em,5),g=grain(),h=new Float32Array(N);
 for(let i=0;i<N;i++)h[i]=dome[i]*26+b1[i]*6.5+r1[i]*4+(e1[i]*3.2+e2[i]*4.2)*(1-b1[i])+c1[i]*1.1+g[i]*(.10+.16*em[i]+.10*bord[i]);
 const A=hex(o.A),B=hex(o.B),K=hex(o.K),lk=.3*K[0]+.6*K[1]+.1*K[2],or=[.62,.34,.10],im=cx.createImageData(W,H),D=im.data;
 const li=[-.46,-.66,.60],hl=(()=>{const v=[li[0],li[1],li[2]+1],l=Math.hypot(...v);return v.map(x=>x/l)})();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=ec[i];if(a<=0)continue;let nx=-(h[i+(x<W-1)]-h[i-(x>0)])*.5,ny=-(h[y<H-1?i+W:i]-h[y>0?i-W:i])*.5,nz=1;const l=1/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;
  const d=max(0,nx*li[0]+ny*li[1]+nz*li[2]),s=max(0,nx*hl[0]+ny*hl[1]+nz*hl[2]),E=em[i]*(1-bord[i]),R=bord[i],C=cl[i]*(1-R)*(1-E),m=mo[i];
  // reflet du ciel : clair en haut, liseré sombre à l'horizon, chaud en bas
  const v=-ny,ciel=.17+(.34+.95*max(0,v))/(1+Math.exp((.03-v)*13))+.28*max(0,-v-.2),us=.80+.22*g[i];
  const j=x-5+(y-7)*W,ob=j>0?om[j]*(1-E):0,cr=min(1,Math.max(0,b1[i]-R)*2.2+Math.max(0,c1[i]-C)*.5);
  for(let q=0;q<3;q++){const e=(A[q]*(1-m)+B[q]*m)*.92;let c=e*(.10+.95*d)*(1-.62*ob)*(1-.55*cr)*(.90+.16*g[i])+(.55*Math.pow(s,60)+.05*Math.pow(s,8)+.045*ciel)*(1-.6*ob);
   const F=or[q]*us,br=F*(ciel*1.05+.55*d+.05)+(.55+.45*F)*Math.pow(s,34)*.7;c+=(br-c)*Math.max(R,C);
   const k=(K[q]*.86+.10*or[q]+.02)*us,me=k*(ciel*(.75+.25*lk)+.72*d+.06)+(.35+.65*k)*Math.pow(s,30)*.8;c+=(me*(1-.5*Math.max(0,e2[i]<.5?.5-e2[i]:0))-c)*E;
   D[i*4+q]=255*Math.pow(min(1,max(0,c/(1+.18*c)*1.12)),1/2.2)}
  D[i*4+3]=255*a}
 cx.putImageData(im,0,0);return cv.toDataURL('image/png')};
const suite=()=>{const t=file.shift();if(!t){enCours=false;return}try{const u=fait[t[0]]=fabrique(t[1]());document.querySelectorAll(`svg[data-bl="${t[0]}"]`).forEach(s=>s.innerHTML=dedans(u))}catch(e){fait[t[0]]=''}setTimeout(suite,4)};
const dedans=u=>`<image href="${u}" width="100" height="122"/>`;
return{dedans,image:(cle,f)=>{if(fait[cle]!==undefined)return fait[cle];fait[cle]='';file.push([cle,f]);if(!enCours){enCours=true;setTimeout(suite,30)}return''}}})();
