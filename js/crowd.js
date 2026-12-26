// The crowd's mood, only for the eyes (render/scenery.js draws it; nothing in the game depends on it): excite(k) when
// something good happens (a perfect, the finish, a record), k 0..1; it dies down by itself in a couple of seconds
let peak=0, at=-99;
const now=()=>performance.now()/1000, HOLD=.5, FADE=1.6;
export const mood=()=>peak*Math.max(0,Math.min(1,1-(now()-at-HOLD)/FADE));
export function excite(k=1){ peak=Math.max(mood(),k); at=now(); }
