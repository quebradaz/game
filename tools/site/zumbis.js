// Tira do jogo a tira de 10 quadros de cada infectado andando (3 px por ponto), para o bestiário da página.
// Uso: node tools/site/zumbis.js <pasta de saída> [variante...]   depois: python3 tools/site/arte.py <pasta de saída> ...
const H=require('./jogo.js'),fs=require('fs');
(async()=>{const {b,p}=await H.abre({w:1280,h:720});
await p.evaluate(()=>{window.__des=MOTOR.desenha;MOTOR.desenha=()=>{}});
await p.evaluate(async()=>{TT.per='noite';await TT.ini(0);S.wait=99;S.inter=0;for(let i=0;i<12&&CINE.on;i++){CINE.pula();await TT.esp(200)}});
console.log(await p.evaluate(()=>Object.keys(PONTE.G.B.E).join(' ')+' | '+Object.keys(ZV).join(' ')+' esc3 '+PONTE.G.B.esc3));
await p.evaluate(()=>{__prende();S.buyPhase.active=true;S.buyPhase.t=999});
const SAIDA=process.argv[2],V=process.argv.slice(3);fs.mkdirSync(SAIDA,{recursive:true});const L=V.length?V:await p.evaluate(()=>Object.keys(ZV).filter(k=>!/cap|observador/.test(k)));
for(const v of L){const r=await p.evaluate(async(v)=>{
 S.zs.length=0;S.mode='play';const P=S.player;P.hp=P.maxHp=1e9;const R=M().rooms[0];P.x=R.x0+60;P.y=P.gy=322;
 const z=spawnZombie({x:R.x0+520,y:322},'in',v);z.x=R.x1-60;z.y=z.gy=322;z.saiu=null;z.emerge=0;z.state='in';z.run=0;z.elite=0;z.hp=z.maxHp=1e9;z.screamed=1;z.ab=null;z.cast=0;
 const Q=[];let lb=-1,ult=null,n0=0;
 for(let i=0;i<900&&Q.length<200;i++){S.buyPhase.t=999;S.zs=S.zs.filter(q=>q===z);if(z.x<P.x+140){z.x=R.x1-60}__passa(1000/60);if(i%20==0)await __real.esp(0);const b=z._nr;if(!b)continue;if(i>60)Q.push({f:b.fase,A:Array.from(b.A),P:b.P.map(q=>[q[0],q[1]]),a:b.a,x:b.x})}
 const b=z._nr;if(!b||!Q.length)return{v,erro:'sem corpo '+z.state};
 const e=b.e3,B=PONTE.G.B,atl=B.ctx.canvas;const lo=Q[0].f;
 const N=10,bins=[];for(let k=0;k<N;k++){let m=null,d=9;for(const q of Q){let u=Math.abs(((q.f%1+1)%1)-k/N);u=Math.min(u,1-u);if(u<d){d=u;m=q}}bins.push([m,d])}
 const W=700,Hh=700,out=[];let bb=[1e9,1e9,-1,-1];const S_=3;
 const cs=bins.map(([q])=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  e.os.forEach((o,i)=>{if(b.falta.has(i))return;const pt=q.P[i],a=q.A[i]-o.a0,[sx,sy,sw,sh]=o.c;const t=document.createElement('canvas');t.width=sw;t.height=sh;const h=t.getContext('2d');h.drawImage(atl,sx,sy,sw,sh,0,0,sw,sh);const l=o.lado==='L'?.62:1,cor=b.cor||[1,1,1];
   h.globalCompositeOperation='source-atop';if(l<1){h.fillStyle='rgba(6,6,16,'+(1-l)+')';h.fillRect(0,0,sw,sh)}
   g.save();g.translate(350+pt[0]*S_,520-pt[1]*S_);g.rotate(-a);const k=S_*B.esc3;g.scale(k,k);g.drawImage(t,-o.o[0],-o.o[1]);g.restore()});
  const d=g.getImageData(0,0,W,Hh).data;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){bb[0]=Math.min(bb[0],x);bb[1]=Math.min(bb[1],y);bb[2]=Math.max(bb[2],x);bb[3]=Math.max(bb[3],y)}return c});
 const w=bb[2]-bb[0]+1,h=bb[3]-bb[1]+1,F=document.createElement('canvas');F.width=w*N;F.height=h;const g=F.getContext('2d');cs.forEach((c,i)=>g.drawImage(c,-bb[0]+i*w,-bb[1],W,Hh));
 return {v,esp:b.esp,w,h,d:bins.map(q=>+q[1].toFixed(3)),ant:e.id.peP!=null,o:350-bb[0],hp:ZT[ZV[v].base].hpM*(ZV[v].hpM||1),u:F.toDataURL()}},v);
 if(r.u){fs.writeFileSync(SAIDA+'/'+v+'.png',Buffer.from(r.u.split(',')[1],'base64'));delete r.u}
 console.log(JSON.stringify(r));}
await b.close()})().catch(e=>{console.log('FALHA',e.stack);process.exit(1)});
