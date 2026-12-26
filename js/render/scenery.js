// Stadium scenery and props
import {ctx,LH,LW} from '../canvas.js';
import {BOARDS,CLASSIC,FAN_SHIRTS,HAIRS,INK,SKINS} from '../config.js';
import {JAV_ART,SCENE} from '../assets.js';
import {mood} from '../crowd.js';
import {G,ME} from '../state.js';
import {hash} from '../utils.js';
import {Q} from './quality.js';
import {txt} from './text.js';

// colours of the track and grass, as in the event illustrations; survival has its own darker stadium and swimming its
// indoor pool (setTheme). Outdoors there's a time of day too: by the clock, or along a tournament (dayTime)
export let TARTAN, TARTAN_D, GRASS, GRASS_L, LINE;
// mute: how the crowd's picture is toned down, so the athletes and the buttons stand out (saturation taken away, haze
// over it); tint: the light on it (multiplied)
const DAY={track:['#d9563f','#c94a35'],grass:['#7cc24a','#8ccf55'],line:'#fff',stands:'stands',sky:'sky',top:'#0671db',mute:[.38,'rgba(206,222,242,.42)']};
const INDOOR={track:DAY.track,grass:DAY.grass,line:'#fff'};
const THEMES={
  day:DAY,
  sunset:{...DAY,track:['#d2573a','#bd482f'],grass:['#85ad45','#94ba50'],top:'#3d3f86',mute:[.38,'rgba(255,196,150,.26)'],tint:'#dba08c'},
  night:{...DAY,track:['#bd4b3e','#a84136'],grass:['#47954f','#53a35a'],top:'#070d26',mute:[.4,'rgba(60,80,140,.3)'],tint:'#6474b4',night:true},
  surv:{track:['#5b2a26','#4b221f'],grass:['#38423a','#404b41'],line:'#b9a8a4',stands:'standsSurv',sky:'skySurv',top:'#111519',dead:true},
  // the indoor pool (swimming): its own stands and ceiling; no track or grass
  swim:{...INDOOR,stands:'standsSwim',sky:'skySwim',top:'#cfc6b0',mute:[.38,'rgba(214,226,240,.42)']},
  // the velodrome (track cycling): its own stands and roof
  cycle:{...INDOOR,stands:'standsCycle',sky:'skyCycle',top:'#3f484c',mute:[.38,'rgba(226,218,204,.42)']}};
// the time of day outdoors: a tournament against the machines or a hexadecathlon starts by day and ends at night;
// otherwise the hour it is where you are
export function dayTime(){
  const at=G.mode==='tour'?G.evIdx/(CLASSIC.length-1):G.mode==='deca'&&G.deca?G.deca.k/15:null;
  if(at!=null) return at>=.8?'night':at>=.45?'sunset':'day';
  const h=new Date().getHours(); return h>=20||h<6?'night':h>=18||h<7?'sunset':'day';
}
let T=THEMES.day;
export function setTheme(surv,swim,cycle,time){ T=cycle?THEMES.cycle:swim?THEMES.swim:surv?THEMES.surv:THEMES[time||dayTime()]; [TARTAN,TARTAN_D]=T.track; [GRASS,GRASS_L]=T.grass; LINE=T.line; }
setTheme(false,false,false,'day');
const canvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
// where the boards at the foot of the stands begin (share of the picture's height)
const BOARDS_AT=.93;
// the pictures as this theme shows them (made once): the crowd a little out of focus, with less colour and a haze, the
// light of the hour over everything; the boards stay sharp
const ART=new Map();
function art(k,crowd){
  const im=SCENE[T[k]]; if(!im.naturalWidth) return null;
  if(!crowd&&!T.tint||crowd&&!T.mute&&!T.tint) return im;
  const key=T[k]+(T.tint||''); if(ART.has(key)) return ART.get(key);
  const W=im.naturalWidth, H=im.naturalHeight, [c,g]=canvas(W,H); g.drawImage(im,0,0);
  if(crowd&&T.mute){ const h=Math.round(H*BOARDS_AT), [t,tg]=canvas(Math.round(W*.6),Math.round(h*.6)); tg.drawImage(im,0,0,W,h,0,0,t.width,t.height);
    g.globalAlpha=.75; g.drawImage(t,0,0,W,h); g.globalAlpha=1;
    g.globalCompositeOperation='saturation'; g.fillStyle=`rgba(128,128,128,${T.mute[0]})`; g.fillRect(0,0,W,h);
    g.globalCompositeOperation='source-over'; g.fillStyle=T.mute[1]; g.fillRect(0,0,W,h); }
  if(T.tint){ g.globalCompositeOperation='multiply'; g.fillStyle=crowd?T.tint:'#8a86c8'; g.fillRect(0,0,W,H);
    // the sky: the sunset's glow, or a dark one with its stars
    if(!crowd){ g.globalCompositeOperation='source-over'; const s=g.createLinearGradient(0,0,0,H);
      if(T.night){ s.addColorStop(0,'rgba(7,13,38,.97)'); s.addColorStop(1,'rgba(30,48,104,.9)'); }
      else { s.addColorStop(0,'rgba(61,63,134,.95)'); s.addColorStop(.45,'rgba(214,104,110,.66)'); s.addColorStop(1,'rgba(255,190,96,.82)'); }
      g.fillStyle=s; g.fillRect(0,0,W,H);
      if(T.night) for(let i=0;i<90;i++){ g.fillStyle=`rgba(255,255,255,${(.25+.6*hash(i*3)).toFixed(2)})`; const r=.6+hash(i*7); g.fillRect(hash(i)*W,hash(i+200)*H*.85,r,r); } } }
  // (what was see-through stays see-through)
  g.globalCompositeOperation='destination-in'; g.drawImage(im,0,0); g.globalCompositeOperation='source-over';
  ART.set(key,c); return c;
}
const sizeOf=im=>[im.naturalWidth||im.width,im.naturalHeight||im.height];
// a picture repeated sideways (made to tile), scrolled off logical px; false when it isn't loaded
function strip(im,off,top,h){
  if(!im) return false;
  const [W,H]=sizeOf(im), w=h*W/H;
  for(let n=Math.floor(off/w);n*w-off<LW;n++) ctx.drawImage(im,n*w-off-.5,top,w+1,h);
  return true;
}
// the rows of people in each picture (top and bottom, share of its height), from the furthest
const ROWS={stands:[[.136,.224],[.224,.311],[.314,.4],[.397,.456],[.538,.645],[.638,.733],[.726,.823],[.806,.927]],
  standsSwim:[[.135,.224],[.228,.318],[.318,.402],[.398,.525],[.54,.646],[.64,.74],[.726,.815],[.806,.924]],
  standsCycle:[[.141,.224],[.224,.318],[.318,.404],[.398,.49],[.535,.644],[.64,.74],[.726,.815],[.806,.924]]};
const SEG=46;  // a couple of people (px of the picture) that jump together
// the crowd alive: pieces of each row drawn again a little higher, each with its own beat; calm, only some now and
// then; excited (crowd.js), everybody
function crowdJumps(im,rows,off,top,h){
  const [W,H]=sizeOf(im), k=h/H, w=W*k, E=mood(), t=performance.now()/1000, sw=SEG*k, n=Math.ceil(W/SEG);
  rows.forEach(([a,b],r)=>{ const sy=a*H, sh=(b-a)*H, dy=top+a*h, dh=(b-a)*h; if(dy>LH||dy+dh<0) return;
    for(let c=Math.floor(off/w);c*w-off<LW;c++) for(let i=0;i<n;i++){ const x=c*w+i*sw-off; if(x>LW||x+sw<0) continue;
      const id=c*n+i, p=hash(id*7+r*131), beat=t*(1.1+.5*p)+p*9, some=hash(id*13+r*17+Math.floor(beat)*3)<.05;
      const hop=(E>.03?E*Math.abs(Math.sin(t*(7.5+3*p)+p*7)):some?.55*Math.sin(Math.PI*(beat%1)):0)*dh*.26; if(hop<.35) continue;
      const cw=Math.min(SEG,W-i*SEG); ctx.drawImage(im,i*SEG,sy,cw,sh,x,dy-hop,cw*k,dh); } });
}
// flags among the crowd, some in your colour, waving (higher and faster when it's excited)
const FLAGS=['#e6e9f2','#d7b64a','#5b8fd0','#cf6a5c'];
function crowdFlags(off,top,h){
  const E=mood(), t=performance.now()/1000, D=128, z=h/160;
  for(let i=Math.floor(off/D)-1;i*D-off<LW+30;i++){ const p=hash(i*19+5); if(p<.18) continue;
    const x=i*D+p*70-off, y=top+h*[.3,.45,.66,.8][Math.floor(hash(i*23)*4)]-E*5*Math.abs(Math.sin(t*6+p*9)), sway=Math.sin(t*(2+2.5*E)+p*20)*(.12+.2*E), L=20*z, W=17*z, Hh=10*z;
    ctx.save(); ctx.translate(x,y); ctx.rotate(sway); ctx.strokeStyle='rgba(30,34,48,.7)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,4*z); ctx.lineTo(0,-L); ctx.stroke();
    const wv=u=>Math.sin(t*(6+4*E)+p*9-u*4)*1.7*u*z;
    ctx.beginPath(); ctx.moveTo(0,-L); for(let u=.25;u<=1;u+=.25) ctx.lineTo(W*u,-L+wv(u)); for(let u=1;u>=0;u-=.25) ctx.lineTo(W*u,-L+Hh+wv(u)); ctx.closePath();
    ctx.globalAlpha=.88; ctx.fillStyle=i%3===0?ME().j:FLAGS[((i%4)+4)%4]; ctx.fill(); ctx.stroke(); ctx.restore(); }
}
// cameras flashing in the stands: a few now and then, many when the crowd is excited (at night they show more)
function flashes(off,top,h){
  const E=mood(), t=performance.now()/1000, n=E>.1?12:2, slot=.16;
  for(let i=0;i<n;i++){ const tt=t/slot+i*.37, k=Math.floor(tt), f=tt-k, p=hash(k*31+i*7); if(p>(E>.1?.25+.45*E:.12)) continue;
    const x=hash(k*5+i*11)*LW, y=top+h*(.17+.72*hash(k*3+i*13)), r=(T.night?9:7)*(1-f*.6), a=1-f;
    ctx.fillStyle=`rgba(255,255,255,${(.3*a).toFixed(2)})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,255,255,${a.toFixed(2)})`; ctx.beginPath(); for(let j=0;j<8;j++){ const q=j%2?r*.16:r*.9, g=j*Math.PI/4; ctx.lineTo(x+Math.cos(g)*q,y+Math.sin(g)*q); } ctx.fill(); }
}
// survival's stadium: embers floating up in front of the dead stands
function embers(top,h){
  const t=performance.now()/1000;
  for(let i=0;i<16;i++){ const p=hash(i*9+4), u=(t*(.1+.12*p)+p*7)%1, x=(hash(i*5)*LW*1.2+Math.sin(t+i)*9+t*7)%LW, y=top+h*(1-u*.95), a=Math.sin(Math.PI*u)*(.5+.4*Math.sin(t*9+i*3));
    if(a<=0) continue; ctx.fillStyle=`rgba(255,${110+Math.round(70*p)},50,${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(x,y,1+p,0,Math.PI*2); ctx.fill(); }
}
// night: the floodlights on their towers behind the stands, and their light coming down
let GLOW=null;
function glow(){ if(!GLOW){ const [c,g]=canvas(128,128), r=g.createRadialGradient(64,64,2,64,64,64); r.addColorStop(0,'rgba(255,255,240,.95)'); r.addColorStop(.18,'rgba(235,242,255,.5)'); r.addColorStop(1,'rgba(200,220,255,0)'); g.fillStyle=r; g.fillRect(0,0,128,128); GLOW=c; } return GLOW; }
function towers(off,top){
  const D=330; for(let i=Math.floor(off/D)-1;i*D-off<LW+60;i++){ const x=i*D+120-off, y=top-56;
    ctx.fillStyle='#2a3350'; ctx.fillRect(x-2,y,4,70); ctx.fillStyle='#1b2238'; ctx.fillRect(x-17,y-12,34,20);
    ctx.fillStyle='#fffdf0'; for(let r=0;r<2;r++) for(let c=0;c<4;c++) ctx.fillRect(x-14.5+c*7.7,y-9+r*8,5.6,5.6);
    ctx.drawImage(glow(),x-48,y-50,96,96); }
}
function beams(off,top,bot){
  const D=330, g=ctx.createLinearGradient(0,top,0,LH); g.addColorStop(0,'rgba(225,235,255,.17)'); g.addColorStop(1,'rgba(225,235,255,0)'); ctx.fillStyle=g;
  for(let i=Math.floor(off/D)-1;i*D-off<LW+200;i++){ const x=i*D+120-off; ctx.beginPath(); ctx.moveTo(x-12,top); ctx.lineTo(x+12,top); ctx.lineTo(x+110,bot); ctx.lineTo(x-110,bot); ctx.closePath(); ctx.fill(); }
}
// the stadium behind the field: the sky (further away, moves less; above it, its top colour) and in front the
// grandstands from top to bot (the sky shows above and between the railing). false when the pictures aren't there
// (then the stands are drawn in code)
export function drawBackdrop(off,top,bot){
  const st=art('stands',true); if(!st) return false;
  const h=bot-top, skyH=300, skyBot=top+h*.25;
  ctx.fillStyle=T.top; ctx.fillRect(0,0,LW,Math.max(0,skyBot-skyH)+1);
  strip(art('sky'),off*.35,skyBot-skyH,skyH);
  if(T.night) towers(off,top);
  strip(st,off,top,h);
  if(Q.lite) return true;
  if(T.dead){ embers(top,h); return true; }
  const rows=ROWS[T.stands]; if(rows) crowdJumps(st,rows,off,top,h);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,LW,top+h*BOARDS_AT); ctx.clip(); crowdFlags(off,top,h); flashes(off,top,h); ctx.restore();
  if(T.night) beams(off,top,bot);
  return true;
}
// ---- the ground: blades of grass, the track's grain and wear, tied to the field (they move and zoom with it) ----
const TILE_M=9; let TURF=null, CINDER=null;
function turf(){ if(!TURF){ const [c,g]=canvas(512,256); TURF=c; g.lineCap='round';
    for(let i=0;i<1500;i++){ const x=hash(i)*512, y=hash(i+.5)*256, l=3+hash(i*3)*5, d=hash(i*7); g.strokeStyle=d<.5?`rgba(20,60,10,${(.1+.14*d).toFixed(3)})`:`rgba(240,255,190,${(.1*d).toFixed(3)})`; g.lineWidth=1.3; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(hash(i*11)-.5)*3,y-l); g.stroke(); }
    // (worn, darker patches)
    for(let i=0;i<9;i++){ const x=60+hash(i*31)*392, y=30+hash(i*37)*196; g.fillStyle='rgba(60,70,20,.05)'; for(let j=1;j<4;j++){ g.beginPath(); g.ellipse(x,y,14*j,5*j,0,0,Math.PI*2); g.fill(); } } } return TURF; }
function cinder(){ if(!CINDER){ const [c,g]=canvas(512,256); CINDER=c;
    for(let i=0;i<3600;i++){ const d=hash(i*7); g.fillStyle=d<.6?`rgba(60,10,5,${(.1+.2*d).toFixed(3)})`:`rgba(255,215,195,${(.22*d).toFixed(3)})`; const r=1+hash(i*3)*1.3; g.fillRect(hash(i)*511,hash(i+.5)*255,r,r); }
    // the runners' wear: long pale and dark smears along it
    for(let i=0;i<26;i++){ const x=20+hash(i*41)*300, y=hash(i*43)*252, l=60+hash(i*5)*120; g.fillStyle=i%3?'rgba(255,220,200,.055)':'rgba(50,10,5,.07)'; for(let j=0;j<3;j++) g.fillRect(x+j*8,y+j,l-j*16,4-j); } } return CINDER; }
function texture(im,x0,x1,y,h,cam,s){
  if(Q.lite||x1<=x0||h<=0) return; const w=TILE_M*s, sh=Math.min(256,h*512/w*1.15);
  ctx.save(); ctx.beginPath(); ctx.rect(x0,y,x1-x0,h); ctx.clip();
  for(let k=Math.floor((cam+x0/s)/TILE_M);(k*TILE_M-cam)*s<x1;k++) ctx.drawImage(im,0,0,512,sh,(k*TILE_M-cam)*s,y,w+.5,h);
  ctx.restore();
}
export const turfOn=(x0,x1,y,h,cam,s)=>texture(turf(),x0,x1,y,h,cam,s);
export const cinderOn=(x0,x1,y,h,cam,s)=>texture(cinder(),x0,x1,y,h,cam,s);
// the light on the ground from y to bot: the stands' shadow along its far edge, then brighter toward the front (at
// sunset, warmer; at night, darker away from the lights)
export function groundLight(y,bot){
  let g=ctx.createLinearGradient(0,y,0,y+18); g.addColorStop(0,'rgba(10,20,40,.34)'); g.addColorStop(1,'rgba(10,20,40,0)'); ctx.fillStyle=g; ctx.fillRect(0,y,LW,18);
  g=ctx.createLinearGradient(0,y,0,bot); const [a,b]=T.night?['rgba(190,210,255,.10)','rgba(5,10,40,.12)']:T.tint?['rgba(255,170,80,.05)','rgba(255,150,60,.16)']:T.dead?['rgba(0,0,0,0)','rgba(0,0,0,.2)']:['rgba(255,255,220,.03)','rgba(255,250,200,.13)'];
  g.addColorStop(0,a); g.addColorStop(1,b); ctx.fillStyle=g; ctx.fillRect(0,y,LW,bot-y);
}
export function drawStands(cam,top,bot,excite,clock){
  const rows=5, rowH=(bot-top)/rows, off=cam*.35*24, sp=15;
  ctx.fillStyle='#c4cad6'; ctx.fillRect(0,top,LW,bot-top);
  for(let r=0;r<rows;r++){
    const y=top+r*rowH; ctx.fillStyle=r%2?'#d3d8e2':'#c1c7d3'; ctx.fillRect(0,y+rowH*.64,LW,rowH*.36); ctx.fillStyle='#9097a5'; ctx.fillRect(0,y+rowH*.64,LW,1.5);
    const shift=(r%2)*sp*.5, i0=Math.floor((off-shift)/sp)-1, i1=i0+Math.ceil(LW/sp)+2, hr=Math.min(sp*.34,rowH*.23);
    for(let i=i0;i<=i1;i++){ const h=hash(i*7+r*131); if(h<.07) continue;
      const x=i*sp-off+shift, up=h>.5, b=Math.max(0,Math.sin(clock*10+h*40))*rowH*.12*excite*(up?1:.4), cy=y+rowH*.42-b;
      ctx.lineWidth=1.2; ctx.strokeStyle=INK;
      if(up&&excite>.5){ ctx.beginPath(); ctx.moveTo(x-hr*.8,cy+hr*1.2); ctx.lineTo(x-hr*1.5,cy-hr*1.2); ctx.moveTo(x+hr*.8,cy+hr*1.2); ctx.lineTo(x+hr*1.5,cy-hr*1.2); ctx.stroke(); }
      ctx.fillStyle=FAN_SHIRTS[(h*800|0)%FAN_SHIRTS.length]; ctx.beginPath(); ctx.rect(x-hr*1.15,cy+hr*.9,hr*2.3,rowH*.6); ctx.fill(); ctx.stroke();
      ctx.fillStyle=SKINS[(h*97|0)%SKINS.length]; ctx.beginPath(); ctx.arc(x,cy,hr,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle=HAIRS[(h*331|0)%HAIRS.length]; ctx.beginPath(); ctx.arc(x,cy-hr*.15,hr*1.02,Math.PI*1.05,Math.PI*1.95); ctx.fill();
      ctx.fillStyle=INK; ctx.fillRect(x-hr*.42,cy-hr*.05,hr*.2,hr*.32); ctx.fillRect(x+hr*.22,cy-hr*.05,hr*.2,hr*.32);
    }
  }
  for(let i=Math.floor(off/180)-1;i<Math.floor(off/180)+LW/180+2;i++){ const x=i*180-off+90; ctx.fillStyle='rgba(230,234,242,.92)'; ctx.fillRect(x,top,16,bot-top); ctx.fillStyle='#aab1bf'; for(let y=top+4;y<bot;y+=6) ctx.fillRect(x,y,16,1); }
}
export function drawBoards(cam,y,h,ppm){
  ctx.fillStyle=INK; ctx.fillRect(0,y,LW,h);
  const bw=8;
  for(let i=Math.floor(cam/bw)-1;i<=Math.floor(cam/bw)+Math.ceil(LW/(bw*ppm))+1;i++){
    const [bg,fg,word]=BOARDS[((i%BOARDS.length)+BOARDS.length)%BOARDS.length], x=(i*bw-cam)*ppm+1;
    ctx.fillStyle=bg; ctx.fillRect(x,y+2,bw*ppm-2,h-4);
    ctx.font=`${Math.round(h*.68)}px Bangers, Impact, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=fg; ctx.fillText(word,x+(bw*ppm-2)/2,y+h/2+1,bw*ppm-10);
  }
}
// bottom of the screen: a grass strip, and the pause button at the left
export function drawBottomAds(cam=0,s=29){
  ctx.fillStyle=LINE; ctx.fillRect(0,300,LW,2); ctx.fillStyle=GRASS; ctx.fillRect(0,302,LW,18);
  ctx.fillStyle=GRASS_L; for(let i=Math.floor(cam/3)-1;(i*3-cam)*s<LW;i++) if(i%2===0) ctx.fillRect((i*3-cam)*s,302,3*s,18);
  turfOn(0,LW,302,18,cam,s);
  drawPauseBtn();
}
export function drawPauseBtn(){
  ctx.fillStyle='#e8262d'; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(18,304,13,0,Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.fillRect(12.5,298,4,12); ctx.fillRect(19.5,298,4,12);
}
export function hurdle(px,py,s,down){ ctx.save(); ctx.translate(px,py); if(down) ctx.rotate(1.25);
  ctx.lineCap='round'; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(2.5,s*.07); ctx.beginPath(); ctx.moveTo(-.55*s,0); ctx.lineTo(0,0); ctx.lineTo(0,-.95*s); ctx.stroke();
  ctx.strokeStyle='#f4f4f4'; ctx.lineWidth=Math.max(1.2,s*.04); ctx.stroke();
  const bw=.14*s, bh=.22*s; ctx.fillStyle='#fff'; ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.fillRect(-bw/2,-.95*s-bh,bw,bh); ctx.fillStyle='#e8262d'; ctx.fillRect(-bw/2,-.95*s-bh*.66,bw,bh*.33); ctx.strokeRect(-bw/2,-.95*s-bh,bw,bh);
  ctx.restore(); }
// an athlete's shadow: under it by day, long and to one side at sunset, one to each side under the floodlights
export function shadow(px,py,alt,s){ const w=Math.max(3,(.4-alt*.08)*s), sh=T.night?[[-.38,.9,.15],[.5,.9,.15],[.05,.8,.16]]:T===THEMES.sunset?[[-.85,2.2,.26]]:[[.1,1,.27]];
  sh.forEach(([dx,k,a])=>{ ctx.fillStyle=`rgba(0,0,40,${a})`; ctx.beginPath(); ctx.ellipse(px+dx*s,py+1.5,w*k,.08*s,0,0,Math.PI*2); ctx.fill(); }); }
export function flag(x,y,col,letter){ ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-22); ctx.stroke();
  ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y-22); ctx.lineTo(x+13,y-18); ctx.lineTo(x,y-13); ctx.closePath(); ctx.fill(); ctx.stroke(); if(letter) txt(letter,x+4.5,y-17.5,INK,8,{stroke:null}); }
export function upright(x,y,s){ ctx.fillStyle='#d5dbe4'; ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.rect(x-2.5,y-7.2*s,5,7.2*s); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(x,y,9,3,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
// javelin centred at cx,cy, angle a (up is positive), len logical px long: the drawn javelin, or a vector one until it loads
export function javelin(cx,cy,a,len){
  if(JAV_ART.complete&&JAV_ART.naturalWidth){ const h=len*.034; ctx.save(); ctx.translate(cx,cy); ctx.rotate(-a);
    // a dark edge round a white shaft: it shows against the crowd
    const e=Math.max(2.6,h*.8); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-len*.47,0); ctx.lineTo(len*.47,0); ctx.strokeStyle=INK; ctx.lineWidth=e+2.4; ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=e; ctx.stroke();
    ctx.drawImage(JAV_ART,-len/2,-h/2,len,h); ctx.restore(); return; }
  const dx=Math.cos(a)*len/2, dy=-Math.sin(a)*len/2, w=2.4;
  ctx.lineCap='round'; ctx.strokeStyle=INK; ctx.lineWidth=w+2.5; ctx.beginPath(); ctx.moveTo(cx-dx,cy-dy); ctx.lineTo(cx+dx,cy+dy); ctx.stroke();
  ctx.strokeStyle='#f4f4f4'; ctx.lineWidth=w; ctx.stroke();
  ctx.strokeStyle='#e8262d'; ctx.lineWidth=w+1; ctx.beginPath(); ctx.moveTo(cx-dx*.05,cy-dy*.05); ctx.lineTo(cx+dx*.2,cy+dy*.2); ctx.stroke(); }
