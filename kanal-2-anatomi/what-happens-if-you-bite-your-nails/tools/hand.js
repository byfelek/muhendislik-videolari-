"use strict";
/* STANDARD HAND (S.1.1 rule 2), approved by the user on 2026-12-31. Load after common.js and character.js.
   Never draw a hand from scratch: reuse these forms. Head units, same transform as the character's head.
   Approved pose handShape(): left hand with its BACK to the viewer, index finger up to the mouth,
   middle/ring/little curled, thumb at the side, wrist entering a sleeve.
     handShape({sleeve:[4 stops of the shirt], hurt:0..1})   hurt = red, torn nail fold on the index finger
     mouthBite(alpha)                                       upper teeth + lip closing over the fingertip
     HAND_TIP = index fingertip (scale / move the hand around it)
   Other poses: compose fingerF(base, control, tip, baseWidth, tipWidth, nail) - one call per finger,
   never a mitten, a tube stroke, or a thumb that reads as coming straight out of the arm. */
/* Each finger: tapered filled form with knuckle swellings, joint creases, dark edge, cast shadow. */
const SKING=(x0,y0,x1,y1)=>lg(x0,y0,x1,y1,['#ffd2b2','#f3b491','#db8f70','#ae654f']);
function handShadow(d,g,a=.45){ctx.save();ctx.shadowColor=`rgba(50,10,12,${a})`;ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(g);ctx.restore()}
const qp=(a,c,b,u)=>[0,1].map(i=>(1-u)*(1-u)*a[i]+2*u*(1-u)*c[i]+u*u*b[i]);
function fingerGeo(a,c,b,w0,w1,u){const p=qp(a,c,b,u),q=qp(a,c,b,Math.min(1,u+.02)),r=qp(a,c,b,Math.max(0,u-.02)),dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1;
  return{p,t:[dx/l,dy/l],n:[-dy/l,dx/l],w:lerp(w0,w1,u)*(1+.1*gauss((u-.42)/.09)+.06*gauss((u-.72)/.07))/2}}
/* nail: null | {hurt 0..1} */
function fingerF(a,c,b,w0,w1,nail){
  const L=[],R=[];for(let i=0;i<=28;i++){const g=fingerGeo(a,c,b,w0,w1,i/28);L.push([g.p[0]+g.n[0]*g.w,g.p[1]+g.n[1]*g.w]);R.push([g.p[0]-g.n[0]*g.w,g.p[1]-g.n[1]*g.w])}
  const e=fingerGeo(a,c,b,w0,w1,1),shape=()=>{ctx.beginPath();L.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));const an=Math.atan2(e.n[1],e.n[0]);ctx.arc(e.p[0],e.p[1],e.w,an,an-Math.PI,true);R.reverse().forEach(p=>ctx.lineTo(...p));R.reverse();const s0=fingerGeo(a,c,b,w0,w1,0),a0=Math.atan2(s0.n[1],s0.n[0]);ctx.arc(s0.p[0],s0.p[1],s0.w,a0-Math.PI,a0-2*Math.PI,true);ctx.closePath()};
  const m=fingerGeo(a,c,b,w0,w1,.5);
  ctx.save();ctx.shadowColor='rgba(70,16,12,.75)';ctx.shadowBlur=13;ctx.shadowOffsetY=5;shape();fill(SKING(m.p[0]+m.n[0]*m.w,m.p[1]+m.n[1]*m.w,m.p[0]-m.n[0]*m.w,m.p[1]-m.n[1]*m.w));ctx.restore();
  ctx.save();shape();ctx.clip();blurred(3,()=>{ctx.beginPath();for(let i=1;i<=18;i++){const g=fingerGeo(a,c,b,w0,w1,i/19);ctx[i>1?'lineTo':'moveTo'](g.p[0],g.p[1]-g.w*.3)}stroke('rgba(255,226,204,.45)',w1*.3)});ctx.restore();
  path([L[4],...L.slice(5)],false);stroke('rgba(128,52,38,.5)',2);ctx.beginPath();R.slice(4).forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));stroke('rgba(128,52,38,.5)',2);
  {const an=Math.atan2(e.n[1],e.n[0]);ctx.beginPath();ctx.arc(e.p[0],e.p[1],e.w,an,an-Math.PI,true);stroke('rgba(128,52,38,.5)',2)}
  for(const u of[.4,.45,.71]){const g=fingerGeo(a,c,b,w0,w1,u),k=g.w*.7;path([[g.p[0]+g.n[0]*k,g.p[1]+g.n[1]*k],[g.p[0]+g.t[0]*6,g.p[1]+g.t[1]*6,g.p[0]-g.n[0]*k,g.p[1]-g.n[1]*k]],false);stroke('rgba(146,62,46,.55)',1.8)}
  if(nail){const g=fingerGeo(a,c,b,w0,w1,.91),an=Math.atan2(g.t[1],g.t[0]),h=nail.hurt||0;ctx.save();ctx.translate(...g.p);ctx.rotate(an);
    if(h>0){soft(-20,0,g.w*1.6,g.w*1.6,'230,30,30',.75*h)}
    const nl=()=>path([[-g.w*.95,0],[-g.w*.95,-g.w*.62,-g.w*.3,-g.w*.66],[g.w*.8,-g.w*.6],[g.w*.62,-g.w*.22],[g.w*.86,0],[g.w*.6,g.w*.25],[g.w*.78,g.w*.58],[-g.w*.3,g.w*.66],[-g.w*.95,g.w*.62,-g.w*.95,0]]);
    nl();fill(lg(0,-g.w*.6,0,g.w*.6,['#ffe6e2','#eeb0a8','#c9807a']));stroke('rgba(150,66,60,.85)',2.2);E(-g.w*.56,0,g.w*.26,g.w*.42);fill('rgba(255,240,236,.75)');path([[-g.w*.5,-g.w*.3],[g.w*.4,-g.w*.34]],false);stroke('rgba(255,255,255,.85)',3);
    if(h>0){path([[-g.w*1.02,-g.w*.55],[-g.w*1.3,0,-g.w*1.02,g.w*.55]],false);stroke(`rgba(214,30,36,${h})`,5);path([[-g.w*.9,g.w*.6],[-g.w*1.25,g.w*.95],[-g.w*.65,g.w*.75]],false);stroke('#f7c9b0',4)}ctx.restore()}
}
/* left hand, BACK of the hand to the viewer: index finger in the mouth, middle/ring/little curled, thumb at the side */
const HAND_TIP=[-24,140];
const INDEX=[[56,340],[2,238],[-24,140]],IW=[64,44];
function handShape(o){
  /* curled fingers: only the first segment shows, ending in a bent knuckle */
  for(const[a,c,b,w0,w1]of[[[-62,392],[-104,366],[-122,316],42,36],[[-30,374],[-76,336],[-94,276],50,43],[[8,356],[-32,306],[-50,238],56,47]]){
    fingerF(a,c,b,w0,w1,null);const g=fingerGeo(a,c,b,w0,w1,.9);soft(g.p[0],g.p[1],w1*.4,w1*.34,'255,224,204',.8);
    for(const d of[-8,5]){const h=fingerGeo(a,c,b,w0,w1,.78),k=h.w*.55;path([[h.p[0]+h.n[0]*k+h.t[0]*d,h.p[1]+h.n[1]*k+h.t[1]*d],[h.p[0]+h.t[0]*(d+7),h.p[1]+h.t[1]*(d+7),h.p[0]-h.n[0]*k+h.t[0]*d,h.p[1]-h.n[1]*k+h.t[1]*d]],false);stroke('rgba(140,58,44,.55)',2)}}
  fingerF([150,452],[150,348],[92,272],70,42,null);
  {const g=fingerGeo([150,452],[150,348],[92,272],70,42,.9),an=Math.atan2(g.t[1],g.t[0]);ctx.save();ctx.translate(g.p[0]+g.n[0]*5,g.p[1]+g.n[1]*5);ctx.rotate(an);E(0,0,19,11);fill(lg(0,-11,0,11,['#ffe2de','#e4a49c']));stroke('rgba(150,66,60,.8)',2);ctx.restore()}
  fingerF(...INDEX,...IW,{hurt:o.hurt||0});
  /* back of the hand and wrist */
  const back=()=>path([[24,292],[56,270,94,292,104,330],[126,366,142,386,168,402],[206,422,238,446,262,470],[150,560],[92,520,4,480,-48,446],[-84,420,-100,398,-88,380],[-72,362,-52,372,-42,362],[-42,340,-18,340,-6,344],[-4,316,6,300,24,292]]);
  ctx.save();ctx.shadowColor='rgba(70,16,12,.45)';ctx.shadowBlur=14;back();fill(SKING(-20,300,190,520));ctx.restore();
  ctx.save();back();ctx.clip();soft(70,390,100,80,'255,222,200',.7);
  for(const[x,y]of[[50,306],[6,348],[-32,372],[-68,398]]){soft(x,y,27,22,'255,226,208',.5);soft(x+10,y+28,26,13,'150,66,50',.28)}
  blurred(8,()=>{for(const[x,y]of[[50,320],[6,360],[-32,384],[-66,406]]){path([[x+8,y+14],[x+60,y+70,150,500]],false);stroke('rgba(255,228,210,.2)',9);path([[x+18,y+10],[x+74,y+64,168,490]],false);stroke('rgba(150,70,54,.13)',8)}});ctx.restore();
  path([[104,330],[94,292,56,270,24,292]],false);stroke('rgba(128,52,38,.3)',2);
  path([[-48,446],[-84,420,-100,398,-88,380]],false);stroke('rgba(128,52,38,.55)',2);
  const sl=()=>path([[104,540],[272,444],[380,600,450,780,500,1060],[250,1090],[232,830,180,660,104,540]]);
  handShadow(sl,lg(150,480,400,620,o.sleeve));ctx.save();sl();ctx.clip();path([[108,562],[282,462]],false);stroke('rgba(12,50,40,.6)',8);ctx.restore();
}
/* upper teeth and lip closing over the thumb tip */
function mouthBite(a){if(a<=0)return;ctx.save();ctx.globalAlpha=a;const mx=-26,my=134;
  ctx.beginPath();ctx.roundRect(mx-30,my-8,60,13,5);fill(lg(mx,my-8,mx,my+5,['#d8cfc8','#fffaf6','#e6dcd2']));for(const x of[-12,2,16]){path([[mx+x-2,my-6],[mx+x-2,my+4]],false);stroke('rgba(150,120,110,.5)',1)}
  path([[mx-46,my-2],[mx-25,my-16,mx-10,my-20,mx-4,my-14],[mx+1,my-12,mx+3,my-12,mx+8,my-16],[mx+22,my-21,mx+32,my-14,mx+46,my-2],[mx+24,my-5,mx-24,my-5,mx-46,my-2]]);fill(lg(mx,my-20,mx,my-3,['#cf6f74','#a94a52']));ctx.restore()}
