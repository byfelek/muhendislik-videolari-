"use strict";
/* Hands with clearly separate fingers (S.1.1 rule 2). Head units. Each finger is a tapered filled form
   with knuckle swellings, joint creases, a dark edge and a cast shadow on its neighbour. */
const SKING=(x0,y0,x1,y1)=>lg(x0,y0,x1,y1,['#ffd2b2','#f3b491','#db8f70','#ae654f']);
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
const THUMB=[[214,520],[-8,306],[-24,140]];
/* loose fist: four separate curled fingers, palm, wrist and the thumb reaching up */
function handShape(o){
  const palm=()=>path([[60,208],[110,178,178,196,204,262],[222,310,214,352,232,400],[280,500],[150,556],[128,470,96,420,60,400],[20,380,30,250,60,208]]);
  shadowFill(palm,SKING(50,190,260,480),.4);
  ctx.save();palm();ctx.clip();soft(150,260,70,60,'255,222,200',.75);ctx.restore();
  fingerF([140,392],[60,412],[-6,378],46,32);
  fingerF([158,352],[56,378],[-40,336],52,35);
  fingerF([166,310],[58,330],[-54,292],55,37);
  fingerF([168,264],[60,268],[-42,240],57,38);
  /* back of the hand: smooth, with four soft knuckles over the finger roots */
  const back=()=>path([[128,228],[168,212,204,240,212,290],[224,340,214,362,234,404],[282,500],[150,556],[140,490,130,450,120,420],[112,404,110,390,122,378],[112,362,113,346,126,332],[115,316,116,300,130,286],[118,266,116,244,128,228]]);
  ctx.save();ctx.shadowColor='rgba(70,16,12,.4)';ctx.shadowBlur=14;ctx.shadowOffsetX=-4;back();fill(SKING(70,190,290,480));ctx.restore();
  ctx.save();back();ctx.clip();soft(170,290,60,80,'255,222,200',.75);for(const y of[256,308,354,398])soft(132,y,30,17,'255,222,198',.6);
  for(const y of[284,331,377])soft(140,y,34,7,'140,60,46',.3);ctx.restore();
  fingerF(...THUMB,92,48,{hurt:o.hurt||0});
  const sl=()=>path([[138,500],[292,438],[380,600,440,760,480,1000],[240,1020],[220,760,180,620,138,500]]);
  shadowFill(sl,lg(150,480,380,620,SHIRT));ctx.save();sl();ctx.clip();path([[140,520],[292,458]],false);stroke('rgba(12,50,40,.6)',8);ctx.restore();
}
