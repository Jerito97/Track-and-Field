// HUD: header bar, cue buttons, popups, meters
import {secs} from '../utils.js';
import {ctx,LW,PORTRAIT} from '../canvas.js';
import {INK} from '../config.js';
import {OVER,PAST,PERFECT,pedalP} from '../game/cycle.js';
import {CUEPOS,NUMPOS} from '../game/core.js';
import {ME,S} from '../state.js';
import {insetOpen} from './field.js';
import {txt} from './text.js';

export function drawHud(V){
  const ev=V.ev;
  ctx.fillStyle='#14284f'; ctx.fillRect(0,0,LW,20);
  ctx.fillStyle='#e8262d'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(108,0); ctx.lineTo(100,20); ctx.lineTo(0,20); ctx.closePath(); ctx.fill();
  txt((ME().name||'Jugador').toUpperCase(),8,11,'#fff',14,{align:'left',stroke:null});
  if(ev.type==='sprint'){ const t=S.finished?S.final:S.t+(S.pen||0); ctx.fillStyle='#e8262d'; ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.rect(LW-62,2,58,16); ctx.fill(); ctx.stroke(); txt(secs(t||0),LW-33,10.5,'#fff',14,{stroke:null}); }
  else txt(`RONDA ${S.round}/3`,LW-8,11,'#fff',14,{align:'right',stroke:null});
  if(S.ev.cycle) drawPedalLast();
  if(!V.replay&&S.cue) drawCue(S.cue);
  if(S.demo&&!V.replay) drawDemo(V);
  if(S.phase==='ready'&&!V.replay){ if(!PORTRAIT) cueCircle(LW/2,150,'#ff4d2e',''); txt('TOCÁ PARA EMPEZAR',LW/2,PORTRAIT?150:196,'#fff',PORTRAIT?20:16); }
  // a tap's ring and a wrong tap's cross where the button is (phone upright: on the big buttons, render/frame.js)
  if(!PORTRAIT) S.fx.forEach(f=>{ if(f.k==='ring'){ const k=f.t/.45; ctx.strokeStyle=`rgba(255,255,255,${1-k})`; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(f.x,f.y,28+k*16,0,Math.PI*2); ctx.stroke(); }
    else if(f.k==='x'){ const k=f.t/.45; ctx.save(); ctx.globalAlpha=1-k; ctx.translate(f.x,f.y); ctx.strokeStyle=INK; ctx.lineWidth=9; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-14,-14); ctx.lineTo(14,14); ctx.moveTo(14,-14); ctx.lineTo(-14,14); ctx.stroke(); ctx.strokeStyle='#e8262d'; ctx.lineWidth=5.5; ctx.stroke(); ctx.restore(); } });
  S.pops.forEach(p=>{ const k=Math.min(1,p.t/.15), sc=(.6+.4*k)*p.big, a=p.hold?1:Math.min(1,(p.dur-p.t)/.3);
    ctx.save(); ctx.globalAlpha=Math.max(0,a); ctx.translate(LW/2,p.small&&!(S.demo&&ev.hurdles&&!PORTRAIT)?(S.demo?(PORTRAIT?98:88):52):(ev.hurdles&&S.phase!=='wait'?205:PORTRAIT&&ev.type==='field'?112:94)); /* hurdles: big popups below the raised number buttons */ ctx.rotate(-.05); ctx.scale(sc,sc);
    txt(p.text,0,0,p.col,40,{lw:6}); if(p.sub) txt(p.sub,0,32,'#ffd23a',20,{lw:4}); ctx.restore(); });
  if(V.replay){ txt('REPETICIÓN',LW/2,36,'#fff',20); ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(LW-22,282,13,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(LW-29,276); ctx.lineTo(LW-22,282); ctx.lineTo(LW-29,288); ctx.closePath(); ctx.moveTo(LW-22,276); ctx.lineTo(LW-15,282); ctx.lineTo(LW-22,288); ctx.closePath(); ctx.fill(); }
}
// where the star has to get to: a small ring with a dot in the middle (aim for the dot)
export function target(x,y){ ctx.lineWidth=3; ctx.strokeStyle='rgba(14,26,52,.7)'; ctx.beginPath(); ctx.arc(x,y,7,0,Math.PI*2); ctx.stroke();
  ctx.lineWidth=1.6; ctx.strokeStyle='#fff'; ctx.stroke(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x,y,1.6,0,Math.PI*2); ctx.fill(); }
// the star: small and steady (a slow turn, a soft glow), yellow, brighter right at the end (p .9-1.05); spark: a faint
// halo while it runs
export function drawStar(x,y,r,p,spark){
  const good=p>=.9&&p<=1.05; r*=.62;
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle=good?'rgba(255,240,120,.6)':spark?'rgba(255,255,255,.35)':'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(0,0,r*1.45,0,Math.PI*2); ctx.fill();
  ctx.rotate(S.clock*1.5); ctx.beginPath();
  for(let i=0;i<10;i++){ const rr=i%2?r*.45:r, a=-Math.PI/2+i*Math.PI/5; ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); }
  ctx.closePath(); ctx.fillStyle=good?'#fff36b':'#ffd23a'; ctx.strokeStyle=INK; ctx.lineWidth=1.2; ctx.fill(); ctx.stroke(); ctx.restore();
}
export const CUECOL={'#2fd166':'#139a44','#ff4d2e':'#b8200f','#2f7fd6':'#1b4f9c','#ff8a1e':'#c4520a'};
export function cueCircle(x,y,col,label){
  const K=1.45;
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(x+2,y+3.5,20*K,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(x,y,20*K,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x,y,18*K,0,Math.PI*2); ctx.fill();
  const g=ctx.createRadialGradient(x-7,y-9,2,x,y,16*K); g.addColorStop(0,'#fff'); g.addColorStop(.25,col); g.addColorStop(1,CUECOL[col]);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,15.5*K,0,Math.PI*2); ctx.fill();
  if(label) txt(label,x,y+1,'#fff',28,{lw:3});
}
// track cycling: a pedal's ring at x,y filled to p (0 to OVER): its track with the green zone across 12 o'clock (let go
// in it: a full stroke), the fill red, yellow, then green close to full (past the zone, red), the mark at 12
function pedalRing(x,y,p,a){
  const R=37, a0=-Math.PI/2, ang=f=>a0+Math.PI*2*f;
  ctx.save(); ctx.globalAlpha=a; ctx.lineCap='butt';
  ctx.lineWidth=9; ctx.strokeStyle='rgba(14,26,52,.75)'; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.stroke();
  ctx.lineWidth=9; ctx.strokeStyle='rgba(47,209,102,.45)'; ctx.beginPath(); ctx.arc(x,y,R,ang(PERFECT),ang(PAST)); ctx.stroke();
  if(p>0){ ctx.strokeStyle=p>PAST?'#ff3b30':p>=PERFECT?'#2fd166':p>=.86?'#9be22e':p>=.65?'#ffd23a':'#ff8a1e'; ctx.lineWidth=7;
    ctx.beginPath(); ctx.arc(x,y,R,a0,ang(Math.min(p,OVER))); ctx.stroke(); }
  ctx.fillStyle='#fff'; ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x-6,y-R-10); ctx.lineTo(x+6,y-R-10); ctx.lineTo(x,y-R+1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// the ring of the last stroke, left as it was let go for a moment on its side, with how much it was worth
export function drawPedalLast(){
  const l=S.pedLast; if(!l||l.t>1||S.replay) return;
  const [x,y]=CUEPOS[l.side](), a=Math.min(1,(1-l.t)/.3);
  pedalRing(x,y,l.p,a);
  ctx.save(); ctx.globalAlpha=a; txt(l.over?'¡PASADO!':l.q>=1?'100%':Math.round(l.q*100)+'%',x,y+1,l.over?'#ff5a3c':l.q>=1?'#2fd166':'#fff',l.q>=1||l.over?16:18,{lw:4}); ctx.restore();
}
export function drawCue(cue){
  const pulse=1+.06*Math.sin(S.clock*14);
  // phone upright: the buttons are the big ones below the game (render/frame.js drawPads), none drawn in it
  const at=(p,col,label)=>{ if(PORTRAIT) return; const [x,y]=CUEPOS[p](); ctx.save(); ctx.translate(x,y); ctx.scale(pulse,pulse); cueCircle(0,0,col,label); ctx.restore(); };
  if(cue.type==='side') at(cue.side,'#2fd166','');
  else if(cue.type==='foot') at(cue.side,'#ff8a1e','');
  else if(cue.type==='rush'){ ['L','R'].forEach(p=>at(p,'#ff4d2e','')); const k=1+.12*Math.abs(Math.sin(S.clock*18)); ctx.save(); ctx.translate(LW/2,104); ctx.scale(k,k); txt('¡TOCÁ RÁPIDO!',0,0,'#ffd23a',24,{lw:5}); ctx.restore(); }
  else if(cue.type==='hamhold'){ ['L','R'].forEach(p=>at(p,'#ff8a1e','')); if(!S.held2) txt(cue.label||'MANTENÉ LOS DOS',LW/2,104,'#fff',18,{lw:4}); }
  else if(cue.type==='both'&&cue.hold){ ['L','R'].forEach(p=>at(p,'#ff8a1e','')); txt(cue.release?'SOLTÁ EN LA PUNTA':'APRETÁ Y MANTENÉ EN LA PUNTA',LW/2,150,'#fff',18,{lw:4}); }
  else if(cue.type==='both') ['L','R'].forEach(p=>{ if(!(S.pend&&S.pend.side===p)) at(p,'#ff4d2e',''); });
  else if(cue.type==='pedal'){ const [x,y]=CUEPOS[cue.side](), p=pedalP();
    // the button (orange: hold it), and round it the ring filling from 12 o'clock
    // (phone upright: the ring alone, how far the stroke is; the button is below)
    if(!PORTRAIT){ ctx.save(); ctx.translate(x,y); if(!p) ctx.scale(pulse,pulse); cueCircle(0,0,p>PAST?'#ff4d2e':'#ff8a1e',''); ctx.restore(); }
    pedalRing(x,y,p,1);
    if(!p&&!PORTRAIT) txt('MANTENÉ',x,y+37+14,'#fff',12,{lw:3}); }
  else if(cue.type==='hold'){ ['L','R'].forEach(p=>at(p,'#ff4d2e','')); txt('MANTENÉ LOS DOS',LW/2,150,'#fff',18,{lw:4}); }
  else if(cue.type==='num'&&!PORTRAIT){ // the three columns, faintly
    ctx.save(); ctx.setLineDash([7,6]); ctx.lineCap='round';
    [LW/3,LW*2/3].forEach(x=>{ ctx.beginPath(); ctx.moveTo(x,58); ctx.lineTo(x,160); ctx.strokeStyle='rgba(14,26,52,.7)'; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.stroke(); }); ctx.restore();
    cue.order.forEach((p,i)=>{ if(i>=cue.next){ const [x,y]=NUMPOS[p](); cueCircle(x,y,'#2f7fd6',String(i+1)); } }); }
}
// a fingertip (the tutorial's taps), its top left at x,y
export const finger=(x,y,k)=>{ ctx.save(); ctx.globalAlpha=k; ctx.fillStyle='rgba(255,255,255,.85)'; ctx.strokeStyle=INK; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(x+10,y+12,13,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x+4,y+14,13,34,6); ctx.fill(); ctx.stroke(); ctx.restore(); };
// the tutorial: a finger on each tap (and on both buttons while holding), how to leave, and what to do now under it, over
// the stands: the athlete, at the bottom, stays in sight
function drawDemo(V){
  // (phone upright: on the big buttons below instead, render/frame.js)
  if(!PORTRAIT){ S.fingers.forEach(f=>finger(f.x,f.y,1-f.t/.35));
    if(S.held2) [CUEPOS.L(),CUEPOS.R()].forEach(([x,y])=>finger(x,y,1)); }
  txt('CÓMO SE JUEGA · TOCÁ LA PANTALLA PARA SALIR',LW/2,32,'#ffd23a',12,{lw:3});
  const t=S.demoCaption; if(!t) return;
  // as big as fits in the width; too long for that (a narrow screen), in two lines
  // (with the small camera window open, up on the right, in what's left beside it; phone upright, under it)
  const inset=insetOpen(V), wide=!PORTRAIT, W=inset&&wide?LW-182:LW, cx=W/2;
  const fit=(l,min)=>{ let size=18; ctx.font=`${size}px Bangers, Impact, sans-serif`; while(size>min&&l.some(x=>ctx.measureText(x).width>W-44)){ size--; ctx.font=`${size}px Bangers, Impact, sans-serif`; } return size; };
  let lines=[t], size=fit(lines,12);
  if(lines.some(x=>ctx.measureText(x).width>W-44)){ const w=t.split(' '), cut=w.reduce((b,_,i)=>Math.abs(w.slice(0,i).join(' ').length-t.length/2)<Math.abs(w.slice(0,b).join(' ').length-t.length/2)?i:b,1);
    lines=[w.slice(0,cut).join(' '),w.slice(cut).join(' ')]; size=fit(lines,10); }
  const w=Math.min(W-12,Math.max(...lines.map(x=>ctx.measureText(x).width))+30), hh=16+lines.length*size*.62, y=(inset&&!wide?90:42)+hh/2;
  ctx.fillStyle='rgba(14,26,52,.88)'; ctx.beginPath(); ctx.roundRect(cx-w/2,y-hh/2,w,hh,10); ctx.fill();
  ctx.strokeStyle='#ffd23a'; ctx.lineWidth=2; ctx.stroke();
  lines.forEach((x,i)=>txt(x,cx,y+(i-(lines.length-1)/2)*size*1.05,'#fff',size,{lw:3}));
}
