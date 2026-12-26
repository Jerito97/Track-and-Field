// A phone that can't keep up draws less: when the frames of an event take too long to draw, or come too slowly, for a
// good while, the extras (textures, the crowd jumping, flags, dust, streaks) are left out until the game is opened
// again. (30 frames a second is what an iPhone saving battery gives: that isn't being slow)
const COST=11, GAP=40, MANY=150;  // ms drawing a frame, ms from one to the next, frames counted
export const Q={lite:false};
let cost=0, gap=0, n=0, last=0;
export function measure(ms){ if(Q.lite) return; const now=performance.now(), g=now-last; last=now;
  if(g>400){ n=0; cost=gap=0; return; }  // (the game was stopped: start counting again)
  cost+=(ms-cost)*.03; gap+=(g-gap)*.03; if(++n>MANY&&(cost>COST||gap>GAP)) Q.lite=true; }
