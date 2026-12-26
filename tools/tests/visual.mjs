// The visual effects (js/render/fx.js, js/crowd.js, the time of day): they never change the game (the same attempt
// ends the same with and without them), every event draws without errors at any hour and either way up, and the
// tutorial's text doesn't cover the athlete
import {chromium} from './pw.mjs'; import {BASE,INIT} from './lib.mjs';
const b=await chromium.launch(); let bad=0; const ok=(c,t)=>{ console.log((c?'PASS ':'FAIL ')+t); if(!c) bad++; };
const errs=[];
const open=async(w,h)=>{ const p=await (await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'})).newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(INIT(11)); await p.goto(BASE); await p.waitForFunction(()=>window.__odb); return p; };
// the tutorial of an event from a fresh page: where the athlete is every so often
const run=async lite=>{ const p=await open(844,390), out=await p.evaluate(async lite=>{ const M=m=>import('/js/'+m+'.js'); const [c,st,d,cf,q]=await Promise.all(['game/core','state','game/demo','config','render/quality'].map(M)); q.Q.lite=lite;
    const r={}; for(const id of ['100','lj','jav','hj','cycle']){ st.buildAthletes(false); c.newEvent(cf.EVENTS.findIndex(e=>e.id===id)); c.startPlay(); d.startDemo(()=>{}); const l=[]; for(let k=0;k<12;k++){ window.__step(50); const S=st.S; l.push(S?[S.x,S.v,S.y,S.cam,S.ppm,S.jv?S.jv.x:0].map(n=>+n.toFixed(6)).join(','):'-'); } r[id]=l.join('|'); }
    return r; },lite); await p.context().close(); return out; };
const [A,B]=await Promise.all([run(false),run(true)]);
for(const id in A) ok(A[id]===B[id],`${id}: el intento es idéntico con y sin efectos`);
await Promise.all([[844,390],[390,780]].map(async([w,h])=>{ const p=await open(w,h);
  const r=await p.evaluate(async()=>{ const M=m=>import('/js/'+m+'.js'); const [c,st,d,cf,cr]=await Promise.all(['game/core','state','game/demo','config','crowd'].map(M)); let hour=14; Date.prototype.getHours=()=>hour; let n=0;
    for(const [i,e] of cf.EVENTS.entries()) for(const [m,hh] of [['single',14],['single',19],['single',23],['surv',14]]){ hour=hh; st.G.mode=m; st.buildAthletes(!!e.relay); c.newEvent(i); c.startPlay(); d.startDemo(()=>{}); window.__step(150); cr.excite(1); window.__step(12); n++; }
    return n; }); ok(r===64,`${w}x${h}: las 16 pruebas de día, atardecer, noche y supervivencia (${r})`); await p.context().close(); }));
ok(!errs.length,'sin errores al dibujar '+[...new Set(errs)].slice(0,3).join(' · '));
{ const p=await open(844,390); const t=await p.evaluate(async()=>{ const M=m=>import('/js/'+m+'.js'); const [sc,st]=await Promise.all([M('render/scenery'),M('state')]); const at=(o)=>{ Object.assign(st.G,o); return sc.dayTime(); };
    return [at({mode:'tour',evIdx:0}),at({mode:'tour',evIdx:2}),at({mode:'tour',evIdx:4}),at({mode:'deca',deca:{k:0}}),at({mode:'deca',deca:{k:15}})].join(' '); });
  ok(t==='day sunset night day night','el torneo y el hexadecatlón van del día a la noche: '+t);
  // the texts of the tutorial are drawn over the stands, above the lanes
  const y=await p.evaluate(async()=>{ const M=m=>import('/js/'+m+'.js'); const [c,st,d,cf]=await Promise.all(['game/core','state','game/demo','config'].map(M)); st.G.mode='single'; st.buildAthletes(false); c.newEvent(0); c.startPlay(); d.startDemo(()=>{}); window.__step(300); const cx=document.getElementById('game').getContext('2d'), o=cx.roundRect; let y=0; cx.roundRect=function(...a){ if(a[2]>100) y=Math.max(y,a[1]+a[3]); return o.apply(this,a); }; window.__step(1); return y; });
  ok(y>40&&y<120,`el texto del tutorial queda arriba del atleta (termina en ${Math.round(y)} de 320)`); }
await b.close(); process.exit(bad?1:0);
