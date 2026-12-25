// Abre o jogo num Chromium com o relógio na mão, para fotografar quadro a quadro. Usado por zumbis.js.
// abre o jogo com relógio controlado. Exporta abre(), quadro()
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT=path.resolve(__dirname,'../..');
const T = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2','.ttf':'font/ttf' };
exports.abre = async (o={})=>{
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
  const ctx = await b.newContext({ viewport:{width:o.w||1920,height:o.h||1080} });
  await ctx.addInitScript(()=>{
    try{ localStorage.setItem('qz_save', JSON.stringify({created:1,matches:5,level:10,tut:1,tutDone:1,best:{}})); navigator.serviceWorker.register=()=>Promise.reject(); }catch(e){}
    // relógio: real até __preso=1, depois só anda com __passa(ms)
    const pn=performance.now.bind(performance), dn=Date.now.bind(Date), rAF=window.requestAnimationFrame.bind(window), si=window.setInterval.bind(window), st=window.setTimeout.bind(window);
    let off=0, preso=0, tv=0; const D0=dn()-pn(); const now=()=>preso?tv:pn()+off;
    performance.now=now; Date.now=()=>D0+now();
    let id=1; const RQ=new Map(), TQ=new Map();
    window.requestAnimationFrame=(f)=>{RQ.set(++id,f);return id}; window.cancelAnimationFrame=(i)=>RQ.delete(i);
    window.setTimeout=(f,ms=0,...a)=>{TQ.set(++id,{f,a,t:now()+(+ms||0)});return id}; window.setInterval=(f,ms=0,...a)=>{TQ.set(++id,{f,a,t:now()+(+ms||0),p:Math.max(4,+ms||4)});return id};
    window.clearTimeout=window.clearInterval=(i)=>TQ.delete(i);
    const tempos=()=>{const n=now(); for(const [k,q] of [...TQ].sort((a,b)=>a[1].t-b[1].t)){ if(!TQ.has(k)||q.t>n)continue; if(q.p)q.t=n+q.p; else TQ.delete(k); try{typeof q.f==='function'?q.f(...q.a):0}catch(e){console.error('tempo',e.stack)} }};
    const quadros=()=>{const L=[...RQ.values()]; RQ.clear(); const n=now(); for(const f of L) try{f(n)}catch(e){console.error('quadro',e.stack)}};
    si(()=>{ if(!preso) tempos(); },4); const laco=()=>{ if(!preso) quadros(); rAF(laco)}; rAF(laco);
    window.__real={st,pn,esp:(ms)=>new Promise(r=>st(r,ms))};
    window.__prende=()=>{tv=now();preso=1}; window.__solta=()=>{off=tv-pn();preso=0};
    window.__passa=(ms)=>{tv+=ms;tempos();quadros()}; window.__tempo=now;
  });
  await ctx.route('**/*',(r)=>{ const u=new URL(r.request().url()), f=path.join(ROOT,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));
    if(u.hostname!=='localhost'||/\/voz\/.*mp3/.test(u.pathname)||!fs.existsSync(f)||!fs.statSync(f).isFile()) return r.fulfill({status:404,body:''});
    r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream'}); });
  const p = await ctx.newPage(); p.setDefaultTimeout(240000);
  p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>{const t=m.text(); if(m.type()==='error'&&!/404|Failed to load/.test(t))console.log('C',t.slice(0,300))});
  await p.goto('http://localhost/',{waitUntil:'load'});
  await p.waitForFunction(()=>window.PONTE&&(PONTE.pronto||PONTE.erro)&&window.HIST&&window.CINE);
  await p.addScriptTag({path:ROOT+'/noir/testes/teste.js'});
  await p.evaluate(()=>{SAVE.save=SAVE.push=()=>{}; try{acctHome()}catch(e){} try{HIST.escolhe('camp')}catch(e){}});
  return {b,p};
};
