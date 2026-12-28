"use strict";
/* Character shots (preset) + dive in / out. */
const ROOM=layer(-400,-600,1900,2800,.6,()=>{
  ctx.fillStyle=lg(-400,-600,1500,2200,['#8fb8b4','#4f7c80','#243c46']);ctx.fillRect(-400,-600,1900,2800);
  blurred(9,()=>{for(let x=-400;x<1500;x+=170){ctx.fillStyle='rgba(10,40,44,.13)';ctx.fillRect(x,-600,70,2800)}
    ctx.fillStyle='#c9a06a';ctx.beginPath();ctx.roundRect(-190,-20,470,900,230);ctx.fill();ctx.fillStyle=lg(-150,0,240,800,['#eef8f8','#9cc4c8','#d8eef0']);ctx.beginPath();ctx.roundRect(-160,10,410,840,200);ctx.fill();
    ctx.fillStyle='#6a4632';ctx.fillRect(820,620,700,44);
    for(const[x,h,c]of[[880,170,'#d96a5a'],[970,230,'#e9b355'],[1060,140,'#7a5aa0'],[1140,200,'#4a9a94']]){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,620-h,64,h,18);ctx.fill();ctx.fillStyle='#3a2a30';ctx.fillRect(x+18,620-h-34,28,36)}});
  const r=rng(14);for(let i=0;i<34;i++)soft(r()*1400-150,r()*1800-200,30+r()*80,30+r()*80,'255,232,200',.22);
});
const person=characterPreset({clothes:['#8c86c8','#5a5298','#3a3270','#211c46'],fold:'rgba(20,14,60,.5)',foldLight:'rgba(225,220,255,.3)',glow:'225,220,255',collar:['#2c2660','#8c86c8']});
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM)}
/* the lock of hair being cut: root on the crown, cut point CUT */
const CUT=[800,122];
const LOCK=[[636,215],[690,90,790,80,850,60]];
const lockPath=(a,b)=>{const p=LOCK;ctx.beginPath();for(let i=0;i<=20;i++){const u=lerp(a,b,i/20),[x,y]=bez([p[0],p[1]],u);ctx[i?'lineTo':'moveTo'](x,y)}};
function lock(t,nerve,zap,cutU,clear){
  ctx.save();ctx.shadowColor='rgba(30,12,6,.5)';ctx.shadowBlur=18;lockPath(0,cutU);stroke('#24120c',92);ctx.restore();
  ctx.save();ctx.globalAlpha=1-clear*.6;lockPath(0,cutU);stroke('#5e301e',76);lockPath(0,cutU);stroke('#8c5434',40);ctx.restore();
  for(const d of[-24,24]){ctx.save();ctx.translate(d*.4,d*.7);lockPath(0,cutU);stroke('rgba(226,156,102,.5)',6);ctx.restore()}
  if(nerve>0){ctx.save();ctx.globalAlpha=nerve;for(const d of[-17,17]){ctx.save();ctx.translate(d*.45,d*.8);lockPath(.05,cutU);stroke('#7a4a06',13);stroke('#ffc930',8);stroke('#fff8c4',2.5);ctx.restore()}
    lockPath(.05,cutU);stroke('#e0485a',9);
    for(let i=0;i<4;i++){const u=cutU*(1-((i/4+t*(.6+zap*1.6))%1)),[x,y]=bez(LOCK,u);soft(x,y,34,34,'255,214,70',.5+.5*zap);blob(x,y,6+zap*5,'#fffbe0')}ctx.restore()}
  const[x,y]=bez(LOCK,cutU);E(x,y,20,44,.55);fill(rad(x-6,y-10,2,44,['#f2c890','#c4885a','#6a3a22']));if(nerve>.5){blob(x-6,y-14,6,'#ffd04a');blob(x+7,y+14,6,'#ffd04a');blob(x,y,6,'#e0485a')}
  return[x,y]}
function zapFx(x,y,a,t){if(a<=0)return;soft(x,y,190,170,'255,230,110',.75*a);const q=rng(Math.floor(t*18));
  for(let i=0;i<11;i++){const an=q()*TAU,d=50+q()*130;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(an)*d*.55+(q()-.5)*46,y+Math.sin(an)*d*.55+(q()-.5)*46);ctx.lineTo(x+Math.cos(an)*d,y+Math.sin(an)*d);stroke(`rgba(255,200,40,${a})`,11);stroke(`rgba(255,255,235,${a})`,4)}}
function offcut(k){if(k<=0||k>=1)return;const[x,y]=bez(LOCK,.86);ctx.save();ctx.translate(x+k*220,y-40+k*k*1100);ctx.rotate(k*3);
  path([[-50,20],[-10,-30,20,-30,55,-20]],false);stroke('#24120c',60);stroke('#8c5434',40);ctx.restore()}
const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-860);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,210,180,.95)',Math.min(14,r*.08));ctx.restore()}
const SNIPS=[-.03,1.55];
const hurtAt=t=>SNIPS.reduce((s,a)=>Math.max(s,t>=a?Math.exp(-(t-a)*2.2):0),0);
function opening(t){
  const dive=seg(t,2.45,3.3),h=hurtAt(t);
  let z=1.0+.08*ease(seg(t,0,2.4)),x=575,y=lerp(650,620,ease(seg(t,0,2.4)));
  if(dive>0){z=1.08*Math.pow(5.5,ease(dive));const k=ease(seg(t,2.45,3.0));x=lerp(575,CUT[0],k);y=lerp(620,CUT[1],k)}
  const sh=SNIPS.reduce((s,a)=>s+(t>a&&t<a+.3?Math.sin(t*85)*(a+.3-t)*40:0),0);
  const cam={x:x+Math.sin(t*2.1)*4,y:y+sh,z};
  if(dive>0)inside(Math.max(t,2.45));
  room(cam);world(cam);
  person.draw(t,{open:1-.95*clamp(h*1.5),gx:7,gy:-3*(1-h),brow:.35+.65*h,smile:0,o:.3+.6*h},{jolt:h*.5*Math.cos(t*30),tilt:-.04*h});
  const cutU=.8;
  const[cx,cy]=lock(t,1,h,cutU,win(t,.7,2.2,.35));
  offcut(seg(t,0,1.2)+.04);
  /* snip, reopen, snip again */
  const open=t<1.1?.02+.4*ease(seg(t,.3,.7)):t<1.55?lerp(.42,.02,ease(seg(t,1.28,1.55))):.02+.34*ease(seg(t,1.8,2.2));
  const s2=seg(t,1.55,2.5);if(s2>0)offcut(s2);
  zapFx(cx,cy,h,t);
  scissorsAt(cx+34+Math.sin(t*3)*6,cy+6,open,.82,-.1);
  grade();
  if(dive>0){const q=ease(seg(t,2.45,3.2)),sx=(CUT[0]-cam.x)*cam.z+540,sy=(CUT[1]-cam.y)*cam.z+800,r=lerp(30,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,860,q),Math.max(lerp(.25,1,q),Math.min(1,r/500)),seg(t,2.45,2.65));
    const f=ease(seg(t,3.1,3.3));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
const OUT=21.1,ROOTPT=[645,250];
function closing(t){
  const u=ease(seg(t,OUT,21.9));
  if(u<1)inside(Math.min(t,OUT+.3));
  const z=Math.exp(lerp(Math.log(1.8),Math.log(1.0),u))*(1+.05*ease(seg(t,21.9,DUR)));
  const cam={x:lerp(700,575,u)+Math.sin(t*2)*4,y:lerp(350,645,u),z};
  room(cam);world(cam);
  const snip=22.05,again=DUR-.32,w=seg(t,again,DUR);
  person.draw(t,{open:(1-gauss((t-22.55)/.07))*(1-.1*(1-w)),gx:2+5*w,gy:-2*w,brow:.1+.5*w,smile:.85*(1-w),o:.3*w},{tilt:.025*(1-w)});
  const[cx,cy]=lock(t,seg(t,DUR-.5,DUR-.15),0,t<snip?.86:.8,0);
  offcut(seg(t,snip,23.1));
  const open=t<snip?lerp(.4,.02,ease(seg(t,21.75,snip))):t<again-.1?.02+.36*ease(seg(t,22.25,22.6)):.38-.08*w;
  scissorsAt(cx+34,cy+6,open,.82,-.1);
  /* x-ray glow at the root on "its roots can" */
  const g=win(t,TM()[73],DUR+.3,.25)*(1-.4*w);
  if(g>0){const[x,y]=ROOTPT;soft(x,y,120,100,'255,214,70',.9*g);for(const d of[-22,0,22]){path([[x+d,y+40],[x+d*1.2,y+6,x+d*.5,y-20,x+d*.2,y-46]],false);stroke(`rgba(120,72,6,${g})`,11);stroke(`rgba(255,214,80,${g})`,7)}
    for(const k of[0,1]){const q=((t*1.6+k*.5)%1);E(x,y,30+q*80,24+q*64);stroke(`rgba(255,240,180,${g*(1-q)})`,5)}}
  grade();
  if(u<1){const q=ease(seg(t,OUT,21.75)),sx=(ROOTPT[0]-cam.x)*cam.z+540,sy=(ROOTPT[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(860,sy,q),Math.max(.25,Math.min(1,r/500)),1-seg(t,21.6,21.85))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<3.3)opening(t);else if(t<OUT){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
const baseWords=setWords;
window.setWords=(w,d)=>{const T=window.T_=w.map(x=>x.start);baseWords(w,d);
  window.EVENTS=[{t:0,type:'snip',dur:.3,g:-8},{t:1.51,type:'snip',dur:.3,g:-9},{t:2.45,type:'whoosh',dur:.95,g:-9},
   {t:T[12]+.02,type:'snip',dur:.3,g:-8},{t:T[15],type:'whoosh',dur:.9,g:-12},{t:T[19],type:'impact',dur:.45,g:-11},{t:T[21],type:'scrape',dur:1.0,g:-11},{t:T[25],type:'whoosh',dur:1.0,g:-10},
   {t:T[30],type:'whoosh',dur:.6,g:-13},{t:T[37]+.17,type:'snip',dur:.3,g:-10},{t:T[42],type:'whoosh',dur:1.1,g:-11},{t:T[55]+.2,type:'whoosh',dur:1.5,g:-13},
   {t:T[63]-.1,type:'click',dur:.25,g:-11},{t:T[67],type:'impact',dur:.4,g:-10},{t:OUT,type:'whoosh',dur:.8,g:-10},{t:22.01,type:'snip',dur:.3,g:-10},{t:d-.3,type:'snip',dur:.25,g:-13}];};
