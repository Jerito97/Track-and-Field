// Speed effects, for the eyes only: dust at each step, streaks going by, a trail behind the runner or the thing thrown.
// All worked out from where the athlete is (nothing kept from frame to frame), so the replays have them too
import {ctx,LW} from '../canvas.js';
import {clamp,hash} from '../utils.js';
import {Q} from './quality.js';

const STEP=Math.PI/2.4;                             // metres between footfalls (the run cycle advances 2.4 rad a metre)
const fast=(v,a,b)=>clamp((v-a)/(b-a),0,1);
// '#rrggbb' with an alpha
export const alpha=(hex,a)=>{ const n=parseInt(hex.slice(1),16); return `rgba(${n>>16},${n>>8&255},${n&255},${a})`; };
// the last footfalls' dust, left where they were: x (m) and stride phase of the runner now, feet on screen, size in px
export function footDust(X,x,phase,v,feet,size,rgb){
  if(Q.lite||v<3.5) return;
  const since=((phase-Math.PI/2)%Math.PI+Math.PI)%Math.PI/2.4, n0=Math.floor((phase-Math.PI/2)/Math.PI), k=fast(v,3.5,9);
  for(let i=0;i<4;i++){ const d=since+i*STEP, age=d/v/.42; if(age>=1||d>x+.5) break;
    const px=X(x-d)-size*.25; if(px<-20||px>LW+20) continue;
    ctx.fillStyle=`rgba(${rgb},${(.55*(1-age)*(.5+.5*k)).toFixed(3)})`; ctx.beginPath();
    for(let j=0;j<3;j++){ const h=hash((n0-i)*5+j), r=size*(.035+.075*age)*(.7+h*.6)*(.6+.4*k), cx=px-size*(j*.09+age*(.1+.22*h)), cy=feet-r*.6-size*age*(.05+.14*hash((n0-i)*7+j)); ctx.moveTo(cx+r,cy); ctx.arc(cx,cy,r,0,Math.PI*2); }
    ctx.fill(); }
}
// thin light streaks rushing by between y0 and y1, the faster the stronger
export function streaks(x,v,s,y0,y1){
  const k=fast(v,6,10.5); if(Q.lite||!k) return;
  const W=LW+160; ctx.fillStyle=`rgba(255,255,255,${(.3*k).toFixed(3)})`; ctx.beginPath();
  for(let i=0;i<9;i++){ const h=hash(i*17+3), len=(28+60*hash(i*5+1))*(.5+.5*k), px=((h*W*3-x*s*(1.35+.5*hash(i*3)))%W+W)%W-120, y=y0+(y1-y0)*hash(i*11+2);
    ctx.moveTo(px,y); ctx.lineTo(px+len,y-.9); ctx.lineTo(px+len,y+.9); ctx.closePath(); }
  ctx.fill();
}
// behind a runner at full speed: three soft tails in the athlete's colour
export function runTrail(px,feet,h,v,col){
  const k=fast(v,6.5,10.5); if(Q.lite||!k) return;
  const L=h*(.5+.75*k);
  [[.8,.11],[.56,.16],[.3,.1]].forEach(([y,w],i)=>{ const x1=px+h*(i===0?.1:i===1?0:-.12), l=L*(i===1?1:.75), g=ctx.createLinearGradient(x1-l,0,x1,0);
    g.addColorStop(0,alpha(col,0)); g.addColorStop(1,alpha(col,(.34*k).toFixed(3)));
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x1-l,feet-h*y); ctx.lineTo(x1,feet-h*(y+w/2)); ctx.lineTo(x1,feet-h*(y-w/2)); ctx.closePath(); ctx.fill(); });
}
// the white wake behind something flying: from x,y back along pts (screen points, the newest first), w px wide
export function wake(pts,w){
  if(pts.length<2) return;
  ctx.lineCap='round'; for(let i=0;i<pts.length-1;i++){ const k=1-i/(pts.length-1);
    ctx.strokeStyle=`rgba(255,255,255,${(.7*k).toFixed(3)})`; ctx.lineWidth=Math.max(.8,w*k); ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[i+1]); ctx.stroke(); }
}
