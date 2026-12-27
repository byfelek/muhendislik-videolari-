"use strict";
const W=1080,H=1920,cv=document.getElementById('c');
let ctx=cv.getContext('2d',{alpha:false});
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const win=(t,a,b,f=.35)=>Math.min(seg(t,a,a+f),1-seg(t,b-f,b));
const spring=(s,w=10,z=.7)=>{if(s<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*s)*(Math.cos(wd*s)+z*w/wd*Math.sin(wd*s))};
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=x=>Math.exp(-x*x);
/* piecewise eased keyframes [t,a,b,c...] */
function keys(k,t){let i=0;while(i<k.length-2&&t>=k[i+1][0])i++;const u=ease(seg(t,k[i][0],k[i+1][0]));return k[i].slice(1).map((v,j)=>lerp(v,k[i+1][j+1],u))}

const E=(x,y,rx,ry,a=0)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU)};
const fill=c=>{ctx.fillStyle=c;ctx.fill()};
const stroke=(c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
const blob=(x,y,r,c)=>{E(x,y,r,r);fill(c)};
const lg=(x0,y0,x1,y1,st)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g};
const rad=(x,y,r0,r1,st)=>{const g=ctx.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g};
/* soft elliptical light or shadow patch; col = [r,g,b] */
function soft(x,y,rx,ry,col,a,ang=0){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.55,`rgba(${col},${a*.55})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
function path(d,close=true){ctx.beginPath();d.forEach((c,i)=>{if(c.length===2)ctx[i?'lineTo':'moveTo'](c[0],c[1]);else if(c.length===4)ctx.quadraticCurveTo(...c);else ctx.bezierCurveTo(...c)});if(close)ctx.closePath()}
function blurred(px,fn){ctx.save();ctx.filter=`blur(${px}px)`;fn();ctx.restore()}
/* draw once into an offscreen canvas covering world rect [x0,y0,w,h] at resolution s */
function layer(x0,y0,w,h,s,fn){const c=document.createElement('canvas');c.width=Math.ceil(w*s);c.height=Math.ceil(h*s);const m=ctx;ctx=c.getContext('2d');ctx.setTransform(s,0,0,s,-x0*s,-y0*s);fn();ctx=m;return{c,x0,y0,w,h}}
const put=l=>ctx.drawImage(l.c,l.x0,l.y0,l.w,l.h);

/* ---------- captions ---------- */
let WORDS=[],GROUPS=[],DUR=24.4167;
function setWords(w,dur){WORDS=w;DUR=dur;GROUPS=[];let g=[];
  w.forEach((x,i)=>{g.push(x);const len=g.map(k=>k.text).join(' ').length,n=w[i+1];if(!n||/[.,!?]$/.test(x.text)||g.length>=4||(g.length>=2&&len+n.text.length>20)){GROUPS.push(g);g=[]}});
  GROUPS.forEach((g,i)=>{g.t0=i?g[0].start-.05:0;g.t1=GROUPS[i+1]?GROUPS[i+1][0].start-.05:DUR+1})}
function captions(t){
  const g=GROUPS.find(g=>t>=g.t0&&t<g.t1);if(!g)return;
  ctx.save();ctx.font='900 72px Inter';ctx.textBaseline='middle';ctx.lineJoin='round';
  const sp=ctx.measureText(' ').width+6,lines=[[]];let sum=0;
  for(const w of g){const m=ctx.measureText(w.text).width;if(sum+m>780&&lines.at(-1).length){lines.push([]);sum=0}lines.at(-1).push({w,m});sum+=m+sp}
  const lh=90,cy=1380,pop=.9+.1*(g.t0?spring(t-g.t0,26,.6):1);ctx.translate(540,cy);ctx.scale(pop,pop);
  let act=-1;WORDS.forEach((w,i)=>{if(t>=w.start-.02)act=i});
  lines.forEach((l,i)=>{let x=-(l.reduce((s,k)=>s+k.m,0)+sp*(l.length-1))/2;const y=(i-(lines.length-1)/2)*lh;
    for(const{w,m}of l){ctx.lineWidth=14;ctx.strokeStyle='#000';ctx.strokeText(w.text,x,y);ctx.fillStyle=WORDS[act]===w?'#38BDF8':'#fff';ctx.fillText(w.text,x,y);x+=m+sp}});
  ctx.restore()}
function legal(t){if(t<DUR-1.5)return;ctx.save();ctx.globalAlpha=seg(t,DUR-1.5,DUR-1.3);ctx.font='700 30px Inter';ctx.textAlign='center';ctx.lineJoin='round';
  const s='Educational animation — not medical advice.';ctx.lineWidth=8;ctx.strokeStyle='#000';ctx.strokeText(s,540,1515);ctx.fillStyle='#fff';ctx.fillText(s,540,1515);ctx.restore()}
function grade(){ctx.setTransform(1,0,0,1,0,0);const v=ctx.createRadialGradient(540,800,430,540,900,1300);v.addColorStop(0,'rgba(20,0,0,0)');v.addColorStop(1,'rgba(30,4,8,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
