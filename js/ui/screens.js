// HTML overlay screens (menus and tables)
import {secs} from '../utils.js';
import {ANIMS,RIGS,SPR} from '../assets.js';
import {soundOn,toggleSound,unlockAudio} from '../audio.js';
import {$,OV} from '../canvas.js';
import {BETA,CHARS,CLASSIC,evAt,EVENTS,INK} from '../config.js';
import {drawHead} from '../draw/character.js';
import {newEvent,startPlay} from '../game/core.js';
import {hamPause} from '../game/hammer.js';
import {shotPause} from '../game/shot.js';
import {discusPause} from '../game/discus.js';
import {endDemo,startDemo} from '../game/demo.js';
import {startLap} from '../game/lap.js';
import {startPodium} from '../game/podium.js';
import {bestOf,fmt,pts,sortRows} from '../game/scoring.js';
import {cachedTop,loadTop,onBoardCat,showBoard,syncMarks} from './board.js';
import {checkAdmin,isAdmin,onAdmin,showAdmin,showAdminUser} from './admin.js';
import {friendsStrip,onAcceptFriend,onAddFriend,onRejectFriend,refreshFriendsStrip,showFriends} from './friends.js';
import {personAccept,personAdd,personDel,personReject,showPeople,showPerson} from './people.js';
import {checkNotifs,showNotifs,unread} from './notifs.js';
import {afterDaily,dailyBar,finishDaily,leaveDaily,playDaily,refreshDailyBar,showDaily} from './daily.js';
import {refreshWeekBar,showWeek,weekBar} from './weekly.js';
import {decaAfterEvent,decaNext,decaQuit,leaveDeca,playDeca,resumeDecathlon,showDecathlon,startDecathlon} from './decathlon.js';
import {playSurv,resumeSurvival,showSurvival,showSurvModes,startSurvival,survAfterEvent,survNext,survQuit} from './survival.js';
import {onColor,onLocal,onLogin,onNext,onRegister,onSkip,showAccount,skipProtect} from './account.js';
import {getProfile,updateRemote} from '../online.js';
import {finishOnline,leaveOnline,onClose,onCreate,onDays,onInvite,onJoin,onRepeat,onShare,playOnline,showHistory,showInvite,shownCode,showOnline,showRepeat,showTournament,toggleCat} from './online.js';
import {POSE,runPose} from '../poses.js';
import {animReady,drawAthlete,rigReady} from '../rig.js';
import {ATH,buildAthletes,G,ME,S,setS,setScreen} from '../state.js';
import {COLORS,lastPeriods,playedCount,player,players,rec,recordEvent,recordTour,store,STYLE,switchPlayer,updatePlayer,worldRec} from '../storage.js';

export function hideOv(){ OV.hidden=true; OV.innerHTML=''; }
export function showOv(html,clear){ setScreen('menu'); OV.className=clear===true?'clear':(clear||''); OV.innerHTML=html; OV.hidden=false; OV.scrollTop=0; paintOv();
  const f=OV.querySelector('[data-focus]'); if(f) try{f.focus({preventScroll:true});}catch(e){} }
// data-face="yo" is you (your colour); data-color paints a stickman head in that colour (player lists, colour preview)
export function paintOv(){ OV.querySelectorAll('canvas[data-face]').forEach(c=>paintFace(c,c.dataset.face==='yo'?ME():CHARS.find(x=>x.id===c.dataset.face))); OV.querySelectorAll('canvas[data-color]').forEach(c=>paintFace(c,{j:c.dataset.color})); OV.querySelectorAll('canvas[data-pict]').forEach(c=>paintPict(c,+c.dataset.pict)); }
export function paintFace(c,C){ const px=c.clientWidth||34, d=2; c.width=px*d; c.height=px*d; const g=c.getContext('2d');
  if(STYLE.stick){ g.fillStyle=C.j; g.beginPath(); g.arc(c.width/2,c.height*.42,c.width*.26,0,Math.PI*2); g.fill(); g.strokeStyle=C.j; g.lineWidth=c.width*.12; g.lineCap='round'; g.beginPath(); g.moveTo(c.width/2,c.height*.6); g.lineTo(c.width/2,c.height); g.stroke(); return; } if(C.sprite&&SPR.face){ const draw=()=>{ g.clearRect(0,0,c.width,c.height); g.drawImage(SPR.face.im,0,0,c.width,c.height); }; if(SPR.face.im.complete) draw(); else SPR.face.im.onload=draw; return; } const head=rigReady(C)&&RIGS[C.id].head;
  if(head){ const sh=head.h*.9, sc=Math.min(c.width/head.w,c.height/sh); g.drawImage(head.im,0,0,head.w,sh,(c.width-head.w*sc)/2,(c.height-sh*sc)/2,head.w*sc,sh*sc); return; }
  g.scale(d,d); drawHead(g,px*1.25,px*.5,px*.56,C,false,Math.max(1,px*.04)); }
export function paintPict(c,i){ const px=c.clientWidth||64, d=2; c.width=c.height=px*d; const g=c.getContext('2d'); g.scale(d,d);
  const C=ME(), s=px*.36, ox=px*.46, oy=px*.86, k=i<EVENTS.length+BETA.length?evAt(i).id:'tour';
  if(k==='tour'){ g.fillStyle='#ffd23a'; g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(px*.3,px*.2); g.lineTo(px*.7,px*.2); g.quadraticCurveTo(px*.7,px*.6,px*.5,px*.62); g.quadraticCurveTo(px*.3,px*.6,px*.3,px*.2); g.fill(); g.stroke(); g.fillRect(px*.44,px*.62,px*.12,px*.14); g.strokeRect(px*.44,px*.62,px*.12,px*.14); g.fillRect(px*.32,px*.76,px*.36,px*.08); g.strokeRect(px*.32,px*.76,px*.36,px*.08); return; }
  if(k==='pv'&&!STYLE.stick){ g.strokeStyle=INK; g.lineWidth=3; g.beginPath(); g.moveTo(px*.15,px*.95); g.lineTo(px*.55,px*.12); g.stroke(); g.strokeStyle='#7ccf3a'; g.lineWidth=1.6; g.stroke(); }
  if(C.sprite&&(k==='100'||k==='110h')){ const sp=SPR[k==='100'?'run1':'hurdle']; const draw=()=>{ const sc=Math.min(px*.9/sp.w,px*.9/sp.h); g.drawImage(sp.im,(px-sp.w*sc)/2,(px-sp.h*sc)/2,sp.w*sc,sp.h*sc); }; if(sp.im.complete) draw(); else sp.im.addEventListener('load',draw); return; }
  // a drawn frame (run cycle knee up, hurdle clearance, long jump flight, javelin drawn back), fitted to the canvas
  const PICT={'100':['run',3],'110h':['hurdle',1],'lj':['ljflight',1],'tj':['ljtakeoff',2],'jav':['javpull',1]}[k];
  if(PICT&&animReady(C,PICT[0])){ const A=ANIMS[C.id][PICT[0]], sc=Math.min(px*.92/A.w,px*.92/A.h); g.drawImage(A.im,PICT[1]*A.w,0,A.w,A.h,(px-A.w*sc)/2,(px-A.h*sc)/2,A.w*sc,A.h*sc); return; }
  // pole vault (stickman): planting the pole, arms up, pole down to the box
  if(k==='pv'&&STYLE.stick){ const h=drawAthlete(g,s*.82,px*.4,oy,0,POSE.pvPlant,C,true).hand; g.save(); g.lineCap='round'; g.strokeStyle=INK; g.lineWidth=3.4; g.beginPath(); g.moveTo(h[0],h[1]); g.lineTo(px*.95,oy); g.stroke(); g.strokeStyle='#ffd23a'; g.lineWidth=1.8; g.stroke(); g.restore(); return; }
  const J=k==='100'?runPose(.8,1):k==='lj'?POSE.ljAir:k==='110h'||k==='tj'?POSE.hurdle:k==='pv'?POSE.pvSwing:POSE.javBack;
  drawAthlete(g,s,ox,oy-(k==='lj'?s*.35:0)-(k==='pv'?s*.9:0),0,J,C,true,k==='pv'?-2.4:0);
  if(k==='jav'){ g.save(); g.lineCap='round'; g.strokeStyle=INK; g.lineWidth=4; g.beginPath(); g.moveTo(px*.04,px*.36); g.lineTo(px*.92,px*.1); g.stroke(); g.strokeStyle='#fff'; g.lineWidth=2; g.stroke(); g.restore(); }
}
// illustrated thumbnails (assets/thumbs/<id>.webp, small <id>-sm.webp for the cards; the .jpg are the originals), with where the athlete is so a crop
// keeps them in view; an event without one (a new invented event) gets the stickman drawn in code
export const THUMBS={'100':'50% 20%','lj':'56% 15%','tj':'45% 20%','110h':'50% 25%','pv':'45% 8%','jav':'48% 25%','ham':'45% 35%','sp':'48% 25%','dis':'50% 30%','hj':'50% 30%','crawl':'58% 58%','4x100':'50% 30%','laser':'30% 25%','cycle':'50% 45%','breast':'60% 58%','fly':'57% 58%','tour':'50% 5%','surv':'50% 35%'};
const thumbKey=i=>i>=0&&i<EVENTS.length+BETA.length?evAt(i).id:'tour';
// the events on the events screen: the published ones, and for the admin also the ones in testing
const shownEvents=()=>isAdmin()?EVENTS.concat(BETA):EVENTS;
export const art=(i,sm)=>{ const k=thumbKey(i), pos=THUMBS[k]; return pos?`<img class="m-th" src="assets/thumbs/${k}${sm?'-sm':''}.webp" alt="" style="object-position:${pos}">`:`<canvas data-pict="${i}"></canvas>`; };
// events screen: the chosen event, remembered between visits (the tournament has its own screen now)
const TOUR=-1;
let menuSel=(()=>{ const v=store.get('odb-menusel',0); return v>=0&&v<EVENTS.length+BETA.length?v:0; })();
// tabs over the carousel: all the events, or one kind (remembered between visits)
export const CATS=[['all','Todas'],['run','Carreras'],['jump','Saltos'],['throw','Lanzamientos'],['swim','Natación']];
// records on the profiles: the same kinds as tabs (remembered while the app is open); each record carries data-pc
let profCat='all';
export const recTabs=()=>`<div class="p-cats" role="group" aria-label="Tipo de prueba">${CATS.map(([c,n])=>`<button class="p-cat${c===profCat?' on':''}" data-act="pcat" data-c="${c}" aria-pressed="${c===profCat}">${n}</button>`).join('')}</div>`;
export const recHidden=c=>profCat!=='all'&&c!==profCat?' hidden':'';
function pickProfCat(c){ profCat=c;
  OV.querySelectorAll('.p-cat').forEach(b=>{ const on=b.dataset.c===c; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  OV.querySelectorAll('[data-pc]').forEach(el=>{ el.hidden=c!=='all'&&el.dataset.pc!==c; }); }
export const catOf=ev=>ev.swim?'swim':ev.type==='sprint'?'run':['lj','tj','hj','pv'].includes(ev.kind)?'jump':'throw';
let menuCat=(()=>{ const v=store.get('odb-menucat','all'); return CATS.some(c=>c[0]===v)?v:'all'; })();
const inCat=ev=>menuCat==='all'||catOf(ev)===menuCat;
const ICON={
  medal:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h4l1 5-3 2zM17 2h-4l-1 5 3 2z" fill="#e8262d"/><circle cx="12" cy="15" r="6.5" fill="#ffd23a" stroke="#a8740c" stroke-width="1.5"/><path d="M12 11.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#a8740c"/></svg>',
  cup:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v4a5 5 0 0 1-10 0zM5 4h2v3a2 2 0 0 1-2-2zM19 4h-2v3a2 2 0 0 0 2-2zM11 12h2v4h-2zM8 17h8v3H8z" fill="currentColor"/></svg>',
  bell:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 18a2 2 0 0 0 4 0z" fill="currentColor"/></svg>',
  globe:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  snd:on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`
};
// world record: first of the world top 10 (server); until it's loaded, or without connection, the best on this device
const wrText=ev=>{ const t=cachedTop(ev.id), w=t?(t[0]&&{v:t[0].mark,name:t[0].name}):worldRec(ev); return w?`${fmt(ev,w.v)} <small>${esc(w.name)}</small>`:'—'; };
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// hero (the chosen event): every illustration is in place from the start and only the chosen one shows, so changing
// event swaps them instantly (no reloading, no blank frame); an event without one gets the drawn stickman
function heroArt(){ const k=thumbKey(menuSel);
  // (surv is only the position for the survival button's own picture: no file of that name)
  return Object.entries(THUMBS).filter(([id])=>id!=='surv').map(([id,pos])=>`<img class="m-th${id===k?' on':''}" data-k="${id}" src="assets/thumbs/${id}.webp" alt="" style="object-position:${pos}">`).join('')
    +(THUMBS[k]?'':`<canvas data-pict="${menuSel}"></canvas>`); }
// the event's name on one line: smaller when it doesn't fit (a long name pushed the buttons out of the box)
function fitHero(){ const h=OV.querySelector('.mm .m-info h1'); if(!h) return; h.style.fontSize='';
  let f=parseFloat(getComputedStyle(h).fontSize); while(h.scrollWidth>h.clientWidth+1&&f>12){ f-=1; h.style.fontSize=f+'px'; } }
addEventListener('resize',()=>fitHero()); document.fonts?.ready.then(()=>fitHero());
function heroInfo(){ const tour=menuSel===TOUR, ev=evAt(menuSel);
  return `<h1>${tour?'Torneo':ev.name}</h1>
      <div class="m-acts">${tour?'<button class="m-play" data-act="online" data-focus>Con amigos <span aria-hidden="true">›</span></button>':'<button class="m-play" data-act="go" data-focus>Jugar ahora <span aria-hidden="true">›</span></button>'+(ev.beta?'':`<button class="m-rec" data-act="board" data-i="${menuSel}"><span class="m-ic">${ICON.cup}</span>Récords</button>`)+'<button class="m-rec" data-act="demo">Cómo se juega</button>'}</div>`; }
function heroStats(){ const tour=menuSel===TOUR, ev=evAt(menuSel);
  return tour
    ?`<div><span class="m-ic">${ICON.cup}</span><span>Pruebas</span><b>${EVENTS.length}</b></div>`
    :`<div><span class="m-ic">${ICON.medal}</span><span>Récord personal</span><b>${rec[ev.id]==null?'—':fmt(ev,rec[ev.id])}</b></div><div><span class="m-ic">${ICON.globe}</span><span>Récord mundial</span><b id="wr">${wrText(ev)}</b></div>`; }
// world record of the chosen event, once the server answers
function loadWr(){ if(menuSel===TOUR||evAt(menuSel).beta) return; const ev=evAt(menuSel);
  syncMarks().then(()=>loadTop(ev.id)).then(()=>{ const el=$('wr'); if(el&&evAt(menuSel)===ev) el.innerHTML=wrText(ev); },()=>{}); }
// choosing another card: only the hero and the cards' highlight change
function selectEvent(i){
  menuSel=i; store.set('odb-menusel',menuSel);
  const art=OV.querySelector('.mm .m-art'); if(!art){ showEvents(); return; }
  const k=thumbKey(i);
  art.querySelectorAll('canvas').forEach(c=>c.remove());
  if(THUMBS[k]){ art.classList.add('img'); art.querySelectorAll('.m-th').forEach(im=>im.classList.toggle('on',im.dataset.k===k)); }
  else { art.classList.remove('img'); art.querySelectorAll('.m-th').forEach(im=>im.classList.remove('on')); art.insertAdjacentHTML('beforeend',`<canvas data-pict="${i}"></canvas>`); }
  OV.querySelector('.mm .m-info').innerHTML=heroInfo(); OV.querySelector('.mm .m-stats').innerHTML=heroStats();
  OV.querySelectorAll('.m-evs .m-ev').forEach(b=>{ const on=+b.dataset.i===i; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  paintOv(); keepInView(); loadWr(); fitHero();
}
// main menu: three modes (events, tournaments, survival), the player and the players below
const footer=()=>`<footer class="m-bot">
    <div class="m-ath"><span class="m-lbl">Jugador</span><button class="m-me" data-act="profile"><span class="m-av"><canvas data-face="yo"></canvas></span><span class="m-nm"><b>${esc(player().name)}</b><i>Ver perfil ›</i></span></button></div>
    <button class="m-people" data-act="friends"><span class="m-lbl">Amigos</span><span class="u-row">${friendsStrip()}</span></button>
    <button class="m-snd" data-act="sound" aria-label="Sonido ${soundOn?'activado':'apagado'}">${ICON.snd(soundOn)}</button>
  </footer>`;
// the bell's count of notices not seen yet (notifs.js)
function refreshBell(){ const el=OV.querySelector('.m-bell .m-badge'); if(!el) return; const n=unread(); el.hidden=!n; el.textContent=n>9?'9+':String(n);
  OV.querySelector('.m-bell').setAttribute('aria-label',n?`Avisos: ${n} nuevos`:'Avisos'); }
export function showMenu(){
  if(!player()){ showAccount('first'); return; }
  if(!player().token&&!skipProtect){ showAccount('protect'); return; }
  setS(null); setScreen('menu');
  const mode=(act,img,pos,name,cls='')=>`<button class="m-mode${cls}" data-act="${act}"><span class="m-mart">${img?`<img src="assets/thumbs/${img}.webp" alt="" style="object-position:${pos}">`:'<i aria-hidden="true">VS</i>'}</span><b>${name}</b></button>`;
  showOv(`<div class="mm">
  <header class="m-top"><div class="m-logo"><img class="m-app" src="assets/icons/icon-96.png" alt="">TRACK &amp; FIELD</div><div class="m-tr"><button class="m-bell" data-act="notifs" aria-label="Avisos"><span class="m-ic">${ICON.bell}</span><i class="m-badge" hidden></i></button><button class="m-title m-recs" data-act="board" data-i="0" data-back="menu"><span class="m-ic">${ICON.cup}</span>Récords</button></div></header>
  <div class="m-chal"><button class="m-daily" data-act="daily"${dailyBar()?'':' hidden'}>${dailyBar()}</button><button class="m-daily m-week" data-act="week"${weekBar()?'':' hidden'}>${weekBar()}</button></div>
  <section class="m-modes">
    ${mode('events','events','50% 0%','Pruebas')}
    ${mode('tours','tour',THUMBS.tour,'Torneos')}
    ${mode('surv','survmenu',THUMBS.surv,'Supervivencia',' surv')}
  </section>
  ${footer()}</div>`,'menu');
  OV.querySelector('.m-mode')?.setAttribute('data-focus',''); refreshFriendsStrip();
  refreshBell(); checkNotifs().then(n=>{ if(n) refreshBell(); }); refreshDailyBar(); refreshWeekBar();
}
// tournaments: with friends (online) or against the machines (all 5 events in a row)
// events: the chosen event in big, the carousel of events below
export function showEvents(){
  setS(null); setScreen('menu');
  if(menuSel>=shownEvents().length) menuSel=0;
  if(!inCat(evAt(menuSel))) menuCat='all';
  // the admin: events in testing show up once the server confirms (the screen redraws)
  checkAdmin(()=>{ if(BETA.length&&OV.querySelector('.m-evs')) showEvents(); });
  // events marked nueva:true in config.js (invented ones) get a small NUEVA tag; events in testing, EN PRUEBA
  const cards=shownEvents().map((e,i)=>`<button class="m-ev${i===menuSel?' on':''}${e.nueva||e.beta?' new':''}" data-act="sel" data-i="${i}" aria-pressed="${i===menuSel}"${inCat(e)?'':' hidden'}>${art(i,true)}<b>${e.tag}</b>${e.beta?'<i class="beta">En prueba</i>':e.nueva?'<i>Nueva</i>':''}</button>`).join('');
  showOv(`<div class="mm">
  <header class="m-top"><div class="m-logo"><button class="m-back" data-act="menu" aria-label="Volver al menú">‹</button>TRACK &amp; FIELD</div><div class="m-title">Elegí tu prueba <span class="m-ic">${ICON.cup}</span></div></header>
  <section class="m-hero">
    <div class="m-art${THUMBS[thumbKey(menuSel)]?' img':''}">${heroArt()}</div>
    <div class="m-info">${heroInfo()}</div>
    <div class="m-stats">${heroStats()}</div>
  </section>
  <div class="m-cats" role="group" aria-label="Tipo de prueba">${CATS.filter(([c])=>c==='all'||shownEvents().some(e=>catOf(e)===c)).map(([c,n])=>`<button class="m-cat${c===menuCat?' on':''}" data-act="cat" data-c="${c}" aria-pressed="${c===menuCat}">${n}</button>`).join('')}</div>
  <div class="m-evw"><button class="m-arr l" data-act="scroll" data-d="-1" aria-label="Ver pruebas anteriores" hidden>‹</button><nav class="m-evs" aria-label="Pruebas">${cards}</nav><button class="m-arr r" data-act="scroll" data-d="1" aria-label="Ver más pruebas" hidden>›</button></div>
  ${footer()}</div>`,'menu');
  initCarousel(); refreshFriendsStrip(); loadWr(); fitHero();
}
// carousel: keeps its scroll between menu redraws, keeps the chosen card in view, arrows when there's more to see
let evScroll=0;
function initCarousel(){
  const row=OV.querySelector('.m-evs'); if(!row) return;
  const [l,r]=OV.querySelectorAll('.m-arr');
  const arrows=()=>{ evScroll=row.scrollLeft; l.hidden=row.scrollLeft<4; r.hidden=row.scrollLeft+row.clientWidth>=row.scrollWidth-4; };
  row.scrollLeft=evScroll; keepInView();
  row.addEventListener('scroll',arrows,{passive:true}); arrows();
}
// a tab: only that kind of event in the carousel; the chosen event moves to the first of them if it isn't one
function selectCat(c){
  menuCat=c; store.set('odb-menucat',c);
  OV.querySelectorAll('.m-cat').forEach(b=>{ const on=b.dataset.c===c; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  OV.querySelectorAll('.m-evs .m-ev').forEach(b=>{ b.hidden=!inCat(evAt(+b.dataset.i)); });
  const row=OV.querySelector('.m-evs'); row.scrollLeft=0;
  if(!inCat(evAt(menuSel))) selectEvent(shownEvents().findIndex(inCat)); else keepInView();
  row.dispatchEvent(new window.Event('scroll'));  // the arrows, for the new width
}
function keepInView(){ const row=OV.querySelector('.m-evs'), on=row&&row.querySelector('.m-ev.on'); if(!on) return;
  const a=on.offsetLeft-row.offsetLeft, b=a+on.offsetWidth; if(a<row.scrollLeft) row.scrollLeft=a; else if(b>row.scrollLeft+row.clientWidth) row.scrollLeft=b-row.clientWidth; }

// ---- players ----
const swatches=sel=>`<div class="p-colors">${COLORS.map(c=>`<button class="p-sw${c===sel?' on':''}" data-act="color" data-c="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${c===sel}"></button>`).join('')}</div>`;
// picking a colour on the profile changes yours right away (and on the server, for tournaments)
function pickColor(c){ OV.querySelectorAll('.p-sw').forEach(b=>{ b.classList.toggle('on',b.dataset.c===c); b.setAttribute('aria-pressed',b.dataset.c===c); });
  updatePlayer({color:c}); OV.querySelectorAll('canvas[data-face="yo"]').forEach(cv=>paintFace(cv,ME()));
  if(player().token) updateRemote({color:c}).catch(()=>{}); }
// rename: names are unique on the server, so it has to accept it first
async function onRename(){ const name=$('pname').value.replace(/\s+/g,' ').trim().slice(0,14);
  if(name===player().name) return;
  // with the session closed the server can't check the name: enter again first
  if(player().expired&&!player().token){ showProfile('Para cambiar el nombre, primero volvé a entrar con tu código.',false,name); return; }
  if(name.length<2){ showProfile('El nombre tiene que tener al menos 2 letras.',false,name); return; }
  if(player().token){ try{ await updateRemote({name}); }catch(e){ showProfile(e.message,false,name); return; } }
  updatePlayer({name}); showProfile(`Listo: ahora sos «${name}».`,true); }
export function showProfile(msg,ok,draft){
  const p=player(); if(!p){ showAccount('first'); return; } setS(null); setScreen('menu');
  // best mark of each event
  const bests=EVENTS.map(ev=>`<div data-pc="${catOf(ev)}"${recHidden(catOf(ev))}><b>${p.rec[ev.id]==null?'—':fmt(ev,p.rec[ev.id])}</b><span>${ev.name}</span></div>`).join('');
  showOv(`<div class="card p-prof"><div class="head"><div class="logo">PERFIL</div><h2>${esc(p.name)}</h2></div><div class="body">
    ${msg?`<p class="${ok?'o-ok':'o-err'}" role="alert">${esc(msg)}</p>`:''}
    ${p.token?'':p.expired?'<div class="o-code"><p class="small">Se cerró tu sesión: tus récords no se suben al Top 10 hasta que vuelvas a entrar.</p><button class="btn" data-act="protect">Entrar</button></div>':'<div class="o-code"><p class="small">Tu jugador todavía no tiene código: cualquiera podría usar tu nombre.</p><button class="btn" data-act="protect">Poner código</button></div>'}
    <div class="p-row"><span class="p-av"><canvas data-face="yo"></canvas></span>
      <label class="p-name"><span class="lbl">Nombre de usuario</span><span class="p-edit"><input id="pname" maxlength="14" value="${esc(draft??p.name)}" autocomplete="off"><button class="btn alt" data-act="rename"${draft!=null&&draft!==p.name?'':' disabled'}>Cambiar</button></span><span class="small p-hint">${p.token?'Podés cambiarlo cuando quieras; tiene que ser único. Tu código sigue siendo el mismo.':'Podés cambiarlo cuando quieras.'}</span></label></div>
    <span class="lbl">Color del stickman</span>${swatches(p.color)}
    <div class="p-stats p-main"><div><b>${playedCount(p)}</b><span>pruebas jugadas</span></div><div><b id="pdaily">${p.token?'…':'—'}</b><span>desafíos del día ganados</span></div><div><b id="pweek">${p.token?'…':'—'}</b><span>desafíos semanales ganados</span></div><div><b>${p.survBest?p.survBest.pts:'—'}</b><span>mejor supervivencia clásica</span></div><div><b>${p.survmBest?p.survmBest.pts:'—'}</b><span>mejor supervivencia moderna</span></div><div><b>${p.decaBest?p.decaBest.pts:'—'}</b><span>mejor hexadecatlón</span></div></div>
    <span class="lbl">Tus récords</span>${recTabs()}<div class="p-stats p-recs">${bests}</div>
    <div class="btns"><button class="btn" data-act="menu" data-focus>Volver</button><button class="btn alt" data-act="players">Cambiar de jugador</button>${isAdmin()?'<button class="btn alt a-btn" data-act="admin">Administrador</button>':''}</div>
  </div></div>`);
  // the daily and weekly challenges won come from the server
  if(p.token) getProfile(p.id).then(r=>{ if(player()!==p) return; [['pdaily',r.daily_wins],['pweek',r.week_wins]].forEach(([id,v])=>{ const el=$(id); if(el) el.textContent=v??'—'; }); },()=>{ ['pdaily','pweek'].forEach(id=>{ const el=$(id); if(el) el.textContent='—'; }); });
  checkAdmin(()=>{ if(OV.querySelector('.p-prof')&&!OV.querySelector('.a-btn')) OV.querySelector('.p-prof .btns').insertAdjacentHTML('beforeend','<button class="btn alt a-btn" data-act="admin">Administrador</button>'); });
  const pn=$('pname'), rb=OV.querySelector('[data-act="rename"]');
  pn.addEventListener('input',()=>{ rb.disabled=pn.value.replace(/\s+/g,' ').trim()===p.name; });
  pn.addEventListener('keydown',e=>{ if(e.key==='Enter') rb.click(); });
}
export function showPlayers(){
  setS(null); setScreen('menu'); const cur=player();
  showOv(`<div class="card"><div class="head"><div class="logo">JUGADORES</div><h2>¿Quién juega?</h2></div><div class="body">
    <div class="p-list scroll">${players().map(p=>`<button class="p-pl${cur&&p.id===cur.id?' on':''}" data-act="switch" data-id="${p.id}"><span class="p-av sm"><canvas data-color="${p.color}"></canvas></span><b>${esc(p.name)}</b><small>${playedCount(p)} ${playedCount(p)===1?'prueba':'pruebas'}</small></button>`).join('')}</div>
    <div class="btns"><button class="btn" data-act="newplayer">+ Nuevo jugador</button>${cur?'<button class="btn alt" data-act="profile">Volver</button>':''}</div>
  </div></div>`);
}
export function showEventCard(){
  const ev=evAt(G.evIdx); setS(null); setScreen('menu');
  const tour=G.mode==='tour';
  showOv(`<div class="card"><div class="head"><div class="logo">${tour?'TORNEO':ev.tag}</div><h2>${ev.name}${tour?` · ${G.evIdx+1}/${CLASSIC.length}`:''}</h2></div><div class="body">
    <div class="row2"><div class="pict${THUMBS[ev.id]?' img':''}">${art(G.evIdx)}</div>
      <div style="display:flex;flex-direction:column;gap:10px;min-width:0">
        <div class="wr"><span>Récord mundial</span><b id="wr">${wrText(ev)}</b><span>Tu récord: ${rec[ev.id]==null?'—':fmt(ev,rec[ev.id])}</span></div>
        <div class="menu"><button class="mi play" data-act="play" data-focus>Jugar</button><button class="mi" data-act="menu">${tour?'Abandonar torneo':'Menú principal'}</button></div>
      </div></div>
  </div></div>`);
}
// pause (button at the bottom left, or Esc): the game stops behind; resume, or back to the menu
export function showPause(){
  if(!S||!S.ev) return;
  hamPause(); shotPause(); discusPause();
  const online=G.mode==='online', tour=G.mode==='tour';
  showOv(`<div class="card"><div class="head"><div class="logo">PAUSA</div><h2>${S.ev.name}</h2></div><div class="body">
    ${G.mode==='daily'?'<p class="small">Si volvés al menú, el desafío del día cuenta como <b>nulo</b>.</p>':online?'<p class="small">Si volvés al menú, esta prueba cuenta como <b>nulo</b> en el torneo.</p>':tour?'<p class="small">Si volvés al menú, se abandona el torneo.</p>':G.mode==='surv'?'<p class="small">Si volvés al menú, la partida queda guardada y la seguís después desde esta prueba.</p>':G.mode==='deca'?'<p class="small">Si volvés al menú, esta prueba cuenta como <b>nulo</b> en el hexadecatlón.</p>':''}
    <div class="btns"><button class="btn" data-act="resume" data-focus>Reanudar</button><button class="btn alt" data-act="quit">Volver al menú</button></div></div></div>`,'pause');
}
// place shown in a table: equal values share it (1, 2, 2, 4)
// a board's place cell: the number and, in the top three, its medal, each in a column of its own (the numbers line
// up whether there's a medal or not); pl: a place, or '—' (no mark)
export const placeTd=(pl,medal)=>`<td class="pl"><span class="pn">${typeof pl==='number'?pl+'.':pl}</span><i class="md">${medal&&typeof pl==='number'&&pl<=3?['🥇','🥈','🥉'][pl-1]:''}</i></td>`;
export const place=(rows,i,valFmt)=>{ let j=i; while(j>0&&valFmt(rows[j-1])===valFmt(rows[i])) j--; return j+1; };
export function table(tag,title,rows,valFmt,subFmt,btn){
  return `<div class="card"><div class="head"><div class="logo">${tag}</div><h2>${title}</h2></div><div class="body">
    <table><tbody>${rows.map((r,i)=>`<tr class="${r.a.me?'me':''}"><td>${place(rows,i,valFmt)}.</td><td class="nm"><canvas data-face="${r.a.C.id}"></canvas>${esc(r.a.name)}</td>${subFmt?`<td class="sub">${subFmt(r)}</td>`:''}<td>${valFmt(r)}</td></tr>`).join('')}</tbody></table>
    <button class="ok" data-act="${btn}" data-focus>OK</button></div></div>`;
}
export function showRoundStandings(){
  const ev=S.ev, last=S.round>=3;
  showOv(table(ev.tag,`Clasificación · ronda ${S.round}`,sortRows(ev,S.marks.map(bestOf)),r=>fmt(ev,r.v),r=>{ const m=S.marks[r.i][S.round-1]; return m==null?'nulo':ev.type==='sprint'?secs(m):m.toFixed(2); },last?'evdone':'nextround'),true);
}
export function endEvent(vals){
  // once per event (the table's OK can be tapped again while the world board is asked for)
  if(S.ending) return; S.ending=true;
  const ev=S.ev, game=S; G.res[ev.id]=vals;
  const okb=OV.querySelector('[data-act="evdone"]'); if(okb){ okb.disabled=true; okb.textContent='…'; }
  // your result goes to your player's history, top 5 and records
  const mine=vals[0], rows=sortRows(ev,vals), mi=rows.findIndex(r=>r.a.me);
  const sprint=ev.type==='sprint';
  const newRec=recordEvent(ev,mine,mine==null?null:place(rows,mi,r=>fmt(ev,r.v)),ATH.length,G.mode);
  const p=ATH.map((a,i)=>pts(ev,vals[i])); G.pts[ev.id]=p;
  if(G.mode==='tour') ATH.forEach((a,i)=>G.total[i]=(G.total[i]||0)+p[i]);
  if(G.mode==='online') finishOnline(mine);
  if(G.mode==='daily') finishDaily(mine);
  const lp={...lastPeriods};
  const results=kind=>showOv(table(ev.tag,{world:'¡Récord mundial!',year:'¡Récord del año!',month:'¡Récord del mes!'}[kind]||(newRec?'¡Nuevo récord personal!':'Resultados'),sortRows(ev,vals),r=>fmt(ev,r.v),null,'afterres'));
  // records: world (all-time), this year's, this month's. Each only if it improved your own best of that time, and only
  // if it beats everyone else on that board as the server has it right now (asked before sending your mark; a moment at
  // most, else the board loaded when the event started). Without a board (no connection, never seen) it isn't one;
  // events being tried out have no boards
  const spans=[['',newRec],['year',lp.y],['month',lp.m]].filter(x=>x[1]).map(x=>x[0]);
  if(mine==null||ev.beta||!spans.length){ results(); if(newRec) syncMarks(); return; }
  const me=player()?.id, beats=top=>{ if(!top) return false; const o=top.filter(t=>t.player_id!==me).map(t=>t.mark); return !o.length||(sprint?mine<Math.min(...o):mine>Math.max(...o)); };
  const ask=sp=>{ const wait=new Promise(r=>setTimeout(()=>r(cachedTop(ev.id,null,sp)),2500)); return Promise.race([loadTop(ev.id,true,null,sp).catch(()=>cachedTop(ev.id,null,sp)),wait]); };
  Promise.all(spans.map(ask)).then(tops=>{
    const won=spans.filter((sp,k)=>beats(tops[k])), kind=won.includes('')?'world':won.includes('year')?'year':won.includes('month')?'month':null;
    syncMarks();
    if(S!==game) return;  // left the game meanwhile (field events end from the round's table, off the play screen)
    if(kind==='world') startLap(ev,mine,()=>results('world')); else results(kind);
  });
}
export function afterResults(){
  const ev=S.ev;
  if(G.mode==='online'){ showTournament(G.code); return; }
  if(G.mode==='daily'){ afterDaily(); return; }
  if(G.mode==='surv'){ survAfterEvent(); return; }
  if(G.mode==='deca'){ decaAfterEvent(); return; }
  if(G.mode!=='tour'){ showEventCard(); return; }
  const p=G.pts[ev.id];
  showOv(table(ev.tag,'Puntos',ATH.map((a,i)=>({a,i,v:p[i]})).sort((x,y)=>y.v-x.v),r=>String(r.v),null,'standings'));
}
export function showStandings(){
  const last=G.evIdx>=CLASSIC.length-1;
  showOv(table('TORNEO','Clasificación general',ATH.map((a,i)=>({a,i,v:G.total[i]||0})).sort((x,y)=>y.v-x.v),r=>String(r.v),null,last?'podium':'nextevent'));
}
export function showFinalTable(){
  const rows=ATH.map((a,i)=>({a,i,v:G.total[i]||0})).sort((x,y)=>y.v-x.v);
  const mi=rows.findIndex(r=>r.a.me), me=place(rows,mi,q=>String(q.v)), myPts=rows[mi].v;
  recordTour(myPts,me);
  setS(null);
  showOv(`<div class="card"><div class="head"><div class="logo">TORNEO</div><h2>Resultado final</h2></div><div class="body">
    <table><tbody>${rows.map((r,i)=>{ const pl=place(rows,i,q=>String(q.v)); return `<tr class="${r.a.me?'me':''}"><td>${pl}.</td><td class="nm"><canvas data-face="${r.a.C.id}"></canvas>${esc(r.a.name)}${pl<=3?' · '+['oro','plata','bronce'][pl-1]:''}</td><td>${r.v}</td></tr>`; }).join('')}</tbody></table>
    <p class="small" style="text-align:center">${me===1?'¡Ganaste el torneo!':`Terminaste en el puesto ${me}.`} Tu mejor torneo: ${rec.tour||0} puntos.</p>
    <div class="btns"><button class="btn" data-act="tour" data-focus>Jugar otro torneo</button><button class="btn alt" data-act="menu">Menú</button></div></div></div>`);
}
export function initScreens(){
OV.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]'); if(!b) return; unlockAudio(); const a=b.dataset.act;
  if(a==='event'){ G.mode='single'; G.evIdx=+b.dataset.i; buildAthletes(); showEventCard(); }
  else if(a==='tour'){ G.mode='tour'; G.evIdx=0; G.res={}; G.pts={}; G.total={}; buildAthletes(); showEventCard(); }
  else if(a==='online'){ if(player().token) showOnline(); else showAccount('protect'); }
  else if(a==='ocreate') onCreate();
  else if(a==='ocat') toggleCat(b.dataset.c);
  else if(a==='pcat') pickProfCat(b.dataset.c);
  else if(a==='orepeat') showRepeat(b.dataset.code);
  else if(a==='orepeatgo') onRepeat(b.dataset.code);
  else if(a==='odays') onDays(b.dataset.d);
  else if(a==='ohist') showHistory();
  else if(a==='oclose') onClose(b);
  else if(a==='ojoin') onJoin();
  else if(a==='oopen'||a==='orefresh') showTournament(b.dataset.code);
  else if(a==='oshare') onShare(b.dataset.code);
  else if(a==='oinvite') showInvite(b.dataset.code);
  else if(a==='oinv') onInvite(b);
  else if(a==='oplay') playOnline(shownCode(),b.dataset.ev);
  else if(a==='notifs') showNotifs();
  else if(a==='daily') showDaily();
  else if(a==='week') showWeek();
  // a newer version is needed (something the server has that this copy doesn't): the kept copy goes, load it again
  else if(a==='reload'){ (window.caches?caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))):Promise.resolve()).finally(()=>location.reload()); }
  else if(a==='dplay') playDaily();
  else if(a==='bcat') onBoardCat(b.dataset.c);
  else if(a==='board') showBoard(b.dataset.i==null?undefined:+b.dataset.i,b.dataset.back,b.dataset.group,b.dataset.span);
  else if(a==='friends'||a==='groups') showFriends();
  else if(a==='fadd'){ if(b.dataset.from==='person') personAdd(b); else onAddFriend(b); }
  else if(a==='fdel') personDel(b);
  else if(a==='faccept'){ if(b.dataset.from==='person') personAccept(b); else onAcceptFriend(b); }
  else if(a==='freject'){ if(b.dataset.from==='person') personReject(b); else onRejectFriend(b); }
  else if(a==='admin') showAdmin();
  else if(a==='auser') showAdminUser(b.dataset.id);
  else if(a.startsWith('a')&&['asetpin','arename','aunlock','alogout','adelmark','adeluser','awipe'].includes(a)) onAdmin(a,b);
  else if(a==='people') showPeople();
  else if(a==='person') showPerson(b.dataset.id,b.dataset.back);
  else if(a==='profile') showProfile();
  else if(a==='players') showPlayers();
  else if(a==='newplayer') showAccount('add');
  else if(a==='protect') showAccount('protect');
  else if(a==='anext') onNext();
  else if(a==='alogin') onLogin();
  else if(a==='aregister') onRegister();
  else if(a==='acolor') onColor(b.dataset.c);
  else if(a==='alocal') onLocal();
  else if(a==='askip') onSkip();
  else if(a==='aname') showAccount('keep');
  else if(a==='switch'){ switchPlayer(b.dataset.id); showMenu(); }
  else if(a==='color'){ pickColor(b.dataset.c); }
  else if(a==='rename') onRename();
  else if(a==='scroll'){ const row=OV.querySelector('.m-evs'); row.scrollBy({left:+b.dataset.d*row.clientWidth*.8,behavior:'smooth'}); }
  else if(a==='sel') selectEvent(+b.dataset.i);
  else if(a==='cat') selectCat(b.dataset.c);
  else if(a==='demo'){ const i=menuSel; G.mode='single'; buildAthletes(true); newEvent(i); startPlay(); startDemo(()=>showEvents()); }  // the tutorial: it plays itself, then back here
  else if(a==='go'){ G.mode='single'; G.evIdx=menuSel; buildAthletes(); newEvent(G.evIdx); startPlay(); }
  else if(a==='events') showEvents();
  else if(a==='tours'){ if(player().token) showOnline(); else showAccount('protect'); }  // tournaments: only with friends now
  else if(a==='surv') showSurvModes();
  else if(a==='sdeca') showDecathlon();
  else if(a==='dstart') startDecathlon(b);
  else if(a==='dresume') resumeDecathlon();
  else if(a==='dplayev') playDeca();
  else if(a==='dnext') decaNext();
  else if(a==='dquit') decaQuit(b);
  else if(a==='sclassic') showSurvival('classic');
  else if(a==='smodern') showSurvival('modern');
  else if(a==='sstart') startSurvival(b);
  else if(a==='sresume') resumeSurvival();
  else if(a==='splay') playSurv();
  else if(a==='snext') survNext();
  else if(a==='squit') survQuit(b);
  else if(a==='play'){ newEvent(G.evIdx); startPlay(); }
  else if(a==='resume'){ hideOv(); setScreen('play'); }
  else if(a==='quit'){ if(S&&S.demo) endDemo(); else if(G.mode==='online') leaveOnline(); else if(G.mode==='daily') leaveDaily(); else if(G.mode==='deca') leaveDeca(); else showMenu(); }
  else if(a==='menu') showMenu();
  else if(a==='sound'){ const on=toggleSound(); if(b.classList.contains('m-snd')){ b.innerHTML=ICON.snd(on); b.setAttribute('aria-label','Sonido '+(on?'activado':'apagado')); } else b.textContent='Sonido: '+(on?'activado':'apagado'); }
  else if(a==='nextround'){ S.round++; startPlay(); }
  else if(a==='evdone') endEvent(S.marks.map(bestOf));
  else if(a==='afterres') afterResults();
  else if(a==='standings') showStandings();
  else if(a==='nextevent'){ G.evIdx++; showEventCard(); }
  else if(a==='podium') startPodium(ATH.map((a,i)=>({a,v:G.total[i]||0})).sort((x,y)=>y.v-x.v).map(r=>r.a));
});
}
