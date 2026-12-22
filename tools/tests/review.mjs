import {BASE} from './lib.mjs';
// Things that went wrong at the edges: the connection coming back with a tournament's event paused (or between
// rounds), leaving the tutorial with another mode still open, the decathlon closed at its last event, two copies of a
// player merged, notices for what was already so, and the menu's song asked for in pieces (iPhone)
import {chromium} from './pw.mjs';
const API=BASE+'/api/t';
const post=async b=>{ const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}); const j=await r.json(); if(!r.ok) throw new Error(j.error); return j; };
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const reg=n=>post({action:'register',name:n,pin:'1234',color:'#2f6fd6'});
const A=await reg('Ana'), B=await reg('Beto'), C=await reg('Caro');
const {code}=await post({action:'create',token:A.token,name:'T',events:['100','lj'],days:1});
const b=await chromium.launch(); const errs=[];
const open=async sw=>{ const p=await (await b.newContext({viewport:{width:844,height:390},serviceWorkers:sw?'allow':'block'})).newPage(); p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(([a])=>{ if(sessionStorage.getItem('i')) return; sessionStorage.setItem('i','1'); localStorage.setItem('odb-players',JSON.stringify({list:[{id:a.player.id,name:a.player.name,color:a.player.color,token:a.token,created:0,rec:{},best:{},history:[],tours:[]}],cur:a.player.id})); },[A]);
  await p.goto(BASE+'/'); await p.waitForSelector('.m-modes'); return p; };
const results=async()=>(await (await fetch(API+'?code='+code)).json()).results;
const p=await open();
// a tournament's event paused (the phone locked), the connection comes back: it's still being played
const play=ev=>p.evaluate(async([c,e])=>(await import('/js/ui/online.js')).playOnline(c,e),[code,ev]);
await play('100'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForSelector('[data-act="resume"]');
await p.evaluate(()=>dispatchEvent(new Event('online'))); await p.waitForTimeout(600);
ok((await results()).length===0,'torneo: vuelve la conexión con la prueba en pausa: no se manda como nulo');
await p.click('[data-act="resume"]'); await p.evaluate(async()=>{ const s=await import('/js/ui/screens.js'); s.endEvent([12.34]); }); await p.waitForTimeout(800);
ok((await results()).some(r=>r.ev==='100'&&r.mark===12.34),'torneo: y al terminar cuenta la marca');
await play('lj'); await p.waitForTimeout(200);
await p.evaluate(async()=>{ const {S}=await import('/js/state.js'); S.marks[0].push(6.5); (await import('/js/ui/screens.js')).showRoundStandings(); dispatchEvent(new Event('online')); }); await p.waitForTimeout(600);
ok(!(await results()).some(r=>r.ev==='lj'),'torneo: lo mismo en la tabla entre ronda y ronda');
// closed halfway: still a foul
await p.reload(); await p.waitForSelector('.m-modes'); await p.waitForTimeout(600);
ok((await results()).some(r=>r.ev==='lj'&&r.mark==null),'torneo: cerrar el juego en el medio sigue siendo nulo');
// the decathlon left for later, then the tutorial paused and left: the run doesn't change
const deca=()=>p.evaluate(id=>JSON.parse(localStorage.getItem('odb-deca-'+id)),A.player.id);
await p.click('[data-act="surv"]'); await p.click('[data-act="sdeca"]'); await p.click('[data-act="board"]'); await p.waitForSelector('.b-back'); await p.click('.b-back'); await p.waitForTimeout(200);
ok(!!await p.$('[data-act="dstart"]'),'hexadecatlón: Récords › Volver vuelve al hexadecatlón'); if(!await p.$('[data-act="dstart"]')){ await p.reload(); await p.waitForSelector('.m-modes'); await p.click('[data-act="surv"]'); await p.click('[data-act="sdeca"]'); }
await p.click('[data-act="dstart"]'); await p.waitForSelector('[data-act="dplayev"]'); await p.click('[data-act="menu"]'); await p.waitForSelector('.m-modes');
await p.click('[data-act="events"]'); await p.click('[data-act="demo"]'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForSelector('[data-act="quit"]');
ok(!/cuenta como/.test(await p.textContent('#ov')),'tutorial en pausa: no dice que cuenta como nulo');
await p.click('[data-act="quit"]'); await p.waitForTimeout(300); const d1=await deca(); ok(d1.k===0&&!d1.log.length,`hexadecatlón guardado: salir del tutorial no lo toca (${d1.k}/16)`);
// the decathlon's last event closed halfway
await p.evaluate(id=>{ localStorage.setItem('odb-deca-'+id,JSON.stringify({k:15,pts:900,log:Array.from({length:15},()=>({ev:'100',mark:null,pts:0})),started:true})); },A.player.id);
await p.evaluate(async()=>(await import('/js/ui/decathlon.js')).showDecathlon()); const rs=await p.textContent('.s-resume'); ok(!/Te toca\s*(Seguir|$)/.test(rs),`hexadecatlón cerrado en la última: «${rs.replace(/\s+/g,' ').trim()}»`);
await p.click('[data-act="dresume"]'); await p.waitForSelector('.s-final'); ok(/900/.test(await p.textContent('.s-final')),'y al seguir muestra el total');
// survival: a classic run left for later doesn't ask before starting a modern one
await p.evaluate(async()=>{ const s=await import('/js/ui/survival.js'); s.showSurvival('classic'); }); await p.click('[data-act="sstart"]'); await p.waitForSelector('[data-act="splay"]'); await p.click('[data-act="menu"]');
await p.evaluate(async()=>(await import('/js/ui/survival.js')).showSurvival('modern')); await p.click('[data-act="sstart"]'); await p.waitForTimeout(100); ok(!!await p.$('[data-act="splay"]'),'supervivencia: con la clásica guardada, la moderna arranca sin preguntar');
// the same account twice on the phone, merged: the best time stays
const m=await p.evaluate(async()=>{ const s=await import('/js/storage.js'); const a=s.createPlayer('X','#e8262d',{id:'zz',token:'t'}); a.rec.crawl=18; a.best.crawl=[{v:18,date:5}]; a.rec.surv=900; a.survBest={pts:900,rounds:2,date:1};
  const l=s.createPlayer('Y','#e8262d'); l.rec.crawl=22; l.best.crawl=[{v:22,date:1}]; s.linkPlayer({id:'zz',name:'X',color:'#e8262d',token:'t'}); const q=s.player(); return {r:q.rec.crawl,b:q.best.crawl[0].v,s:q.survBest?.pts}; });
ok(m.r===18&&m.b===18&&m.s===900,'dos copias del mismo jugador: queda el mejor tiempo '+JSON.stringify(m));
await p.context().close();
// notices: a new friend already ahead, or an event you play for the first time, isn't «te superó»
const now=Date.now(); await post({action:'marks',token:B.token,list:[{ev:'jav',mark:75,date:now},{ev:'sp',mark:12,date:now},{ev:'ham',mark:60,date:now}]}); await post({action:'marks',token:C.token,list:[{ev:'jav',mark:90,date:now},{ev:'sp',mark:20,date:now},{ev:'ham',mark:90,date:now}]}); await post({action:'marks',token:A.token,list:[{ev:'jav',mark:70,date:now}]});
const q=await open(); await q.waitForTimeout(600);
const check=()=>q.evaluate(async id=>{ const k='odb-notifs-'+id, d=JSON.parse(localStorage.getItem(k)||'{}'); d.at=0; localStorage.setItem(k,JSON.stringify(d)); await (await import('/js/ui/notifs.js')).checkNotifs(); return JSON.parse(localStorage.getItem(k)).list.filter(x=>x.k==='fp').map(x=>x.who+':'+x.ev); },A.player.id);
await check(); await post({action:'fadd',player:B.player.id,token:A.token}); await post({action:'faccept',player:A.player.id,token:B.token});
let l=await check(); ok(!l.length,'avisos: un amigo nuevo que ya estaba adelante no «te superó» '+JSON.stringify(l));
await post({action:'marks',token:A.token,list:[{ev:'sp',mark:9,date:now}]}); l=await check(); ok(!l.some(x=>x==='Beto:sp'),'avisos: tu primera marca en una prueba tampoco '+JSON.stringify(l));
await post({action:'marks',token:A.token,list:[{ev:'ham',mark:65,date:now}]}); await check(); await post({action:'marks',token:B.token,list:[{ev:'ham',mark:70,date:now+1}]}); l=await check(); ok(l.includes('Beto:ham'),'avisos: cuando te pasa de verdad, sí '+JSON.stringify(l));
// the kept copy of the song, asked for in pieces: a piece comes back
const w=await open(true); await w.evaluate(()=>navigator.serviceWorker.ready); await w.reload(); await w.waitForSelector('.m-modes');
const g=await w.evaluate(async()=>{ const u='assets/audio/menu.mp3'; await (await fetch(u)).arrayBuffer(); await new Promise(r=>setTimeout(r,300)); const r=await fetch(u,{headers:{Range:'bytes=10-19'}}); return [r.status,(await r.arrayBuffer()).byteLength,r.headers.get('content-range')]; });
ok(g[0]===206&&g[1]===10&&/^bytes 10-19\//.test(g[2]||''),'música guardada, pedida de a pedazos (como el iPhone): '+JSON.stringify(g));
ok(!errs.length,'sin errores'+(errs.length?': '+errs.join(' | '):'')); await b.close();
