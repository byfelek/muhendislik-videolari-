"use strict";
/* Character shots (preset) + dive in / out. */
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#6a5a78','#4a3450','#241828']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{for(let x=-400;x<1500;x+=190){ctx.fillStyle='rgba(20,10,40,.14)';ctx.fillRect(x,-200,70,2400)}
    ctx.fillStyle='#3a2a3c';ctx.fillRect(-60,120,330,560);
    ctx.fillStyle='#754230';ctx.fillRect(850,520,520,38);ctx.fillStyle='#b9603c';ctx.fillRect(900,420,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(955+Math.cos(a)*85,420+Math.sin(a)*85,76,22,a);fill(i%2?'#4a7a44':'#2c5236')}});
  const r=rng(14);for(let i=0;i<30;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,200,140',.22);
  soft(120,900,500,800,'255,176,96',.35);
});
const person=characterPreset({clothes:['#8fd0c4','#4a9a94','#2c6468','#173c44'],fold:'rgba(10,50,60,.5)',foldLight:'rgba(210,255,240,.3)',glow:'220,255,240',collar:['#1f5258','#5fb0a8']});
const SPOT=[722,772],HS_=.76;
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
/* window: its sky shows the days passing */
function room(cam,days){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM);
  const k=(1-Math.cos(days*TAU))/2;
  blurred(5,()=>{ctx.fillStyle=lg(0,140,0,660,['#241f4a','#c86a5c']);ctx.fillRect(-35,145,280,510);
    if(k>.02){ctx.save();ctx.globalAlpha=k;ctx.fillStyle=lg(0,140,0,660,['#8fd0ee','#ffe6ba']);ctx.fillRect(-35,145,280,510);ctx.restore()}
    blob(40+(days%1)*150,420-k*190,34,k>.4?'#fff2a0':'#f2f0ff');
    for(const[x,y,q]of[[0,660,120],[150,690,140],[260,620,80]])blob(x,y,q,'#2c4a3a');ctx.fillStyle='#d9bfa0';ctx.fillRect(92,145,16,510);ctx.fillRect(-35,390,280,16)});
}
function bump(w,red){if(w<=.01)return;const[x,y]=SPOT;soft(x,y,70*(.5+w*.5),62*(.5+w*.5),'214,40,50',Math.min(.9,red));
  E(x,y,30*w,26*w);fill(rad(x-9*w,y-9*w,1,36*w,['rgba(255,214,196,.95)','rgba(230,110,100,.9)','rgba(190,60,66,.35)']));blob(x,y,4*w,'#7a1020');blob(x-10*w,y-10*w,5*w,'rgba(255,255,255,.7)')}
const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-860);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,210,180,.95)',Math.min(14,r*.08));ctx.restore()}
function onCheek(t,x,y,s,fly){ctx.save();ctx.translate(x,y);ctx.scale(-s,s);mosquito(t,{blood:.12+.25*seg(t,0,2.4),fly,tuck:true});ctx.restore()}
function biting(t,dip){
  const[x,y]=SPOT,hy=y-340*HS_+dip;
  soft(x+120,hy-45,250,170,'255,226,190',.85);ctx.save();ctx.shadowColor='rgba(255,236,205,.95)';ctx.shadowBlur=22;
  onCheek(t,x,hy,HS_,false);ctx.restore();
  path([[x,hy+8],[x-3,y-90,x,y-40,x,y+4]],false);stroke('#140a08',10);stroke('#e8dcc8',3.5);
}
function opening(t){
  const T=window.T_,dive=seg(t,2.45,3.3),hit=spring(t-T[3],22,.55);
  let z=1.02+.07*ease(seg(t,0,2.4)),x=lerp(585,610,ease(seg(t,0,2.4))),y=730;
  if(dive>0){z=1.09*Math.pow(5.5,ease(dive));const k=ease(seg(t,2.45,3.0));x=lerp(610,SPOT[0],k);y=lerp(730,SPOT[1],k)}
  const cam={x:x+Math.sin(t*2.1)*4,y:y+Math.cos(t*1.6)*3,z};
  if(dive>0||t>1.0)inside(Math.max(t,2.45));
  room(cam,0);world(cam);
  const react=clamp(hit);
  person.draw(t,{open:t<T[3]?1:1+.18*react,gx:8*seg(t,.15,.45),gy:t<T[3]?0:1,brow:.25+.75*react,smile:0,o:.25+.45*react},{tilt:-.015*react});
  bump(.35*seg(t,.2,2.4),.55);
  biting(t,Math.abs(Math.sin(t*9))*9*(1-seg(t,2.2,2.45)));
  for(let i=0;i<3;i++){const u=((t*1.5+i/3)%1);E(SPOT[0],SPOT[1],18+u*95,(18+u*95)*.8);stroke(`rgba(255,246,214,${(1-u)*.85*(1-dive)})`,7*(1-u)+2)}
  /* x-ray: the skin below the bite turns clear and shows the needle inside, then closes */
  const xr=win(t,1.05,2.45,.35);
  if(xr>0&&dive<=0){const sx=(SPOT[0]-cam.x)*z+540,sy=(SPOT[1]-cam.y)*z+800,k=.5;ctx.setTransform(1,0,0,1,0,0);
    ctx.save();ctx.globalAlpha=xr*.97;E(sx,sy+170,250,215);ctx.clip();
    /* entry point of the inside view (552,760) sits exactly on the bite */
    const c=keys(CAM(),2.45),ex=540+(552-c[0])*c[2],ey=860+(760-c[1])*c[2];
    ctx.translate(sx,sy);ctx.scale(k,k);ctx.drawImage(ins,-ex,-ey);ctx.restore();
    ctx.save();ctx.globalAlpha=xr;E(sx,sy+170,250,215);stroke('rgba(255,205,180,.5)',10);ctx.restore()}
  grade();
  if(dive>0){const q=ease(seg(t,2.45,3.2)),sx=(SPOT[0]-cam.x)*cam.z+540,sy=(SPOT[1]-cam.y)*cam.z+800,r=lerp(40,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,860,q),Math.max(lerp(.25,1,q),Math.min(1,r/500)),seg(t,2.45,2.65));
    const f=ease(seg(t,3.1,3.3));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
const OUT=20.35;
function closing(t){
  const u=ease(seg(t,OUT,21.3));
  if(u<1)inside(Math.min(t,OUT+.3));
  const z=Math.exp(lerp(Math.log(1.7),Math.log(1.02),u))*(1+.03*ease(seg(t,21.3,DUR)));
  const cam={x:lerp(660,585,u)+Math.sin(t*2)*4,y:lerp(728,730,u),z};
  const pass=ease(seg(t,21.3,DUR-.25)),days=pass*3;
  room(cam,days);world(cam);
  const relief=ease(seg(t,21.7,22.5)),blink=1-gauss((t-22.1)/.07),next=seg(t,DUR-.35,DUR);
  person.draw(t,{open:blink*(1-.12*relief),gx:-2+10*seg(t,DUR-.45,DUR-.25),gy:1,brow:.1+.6*next,smile:.2+.75*relief*(1-next),o:.25*next},{tilt:.02*relief});
  bump(1.15*(1-pass),.85*(1-pass));
  for(let i=0;i<3;i++){path([[SPOT[0]-30+i*8,SPOT[1]-26+i*22],[SPOT[0],SPOT[1]-34+i*22,SPOT[0]+34,SPOT[1]-16+i*20]],false);stroke(`rgba(180,30,40,${.7*(1-ease(seg(t,21.3,22.6)))})`,4)}
  const k=(1-Math.cos(days*TAU))/2;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=`rgba(40,30,110,${pass>0&&pass<1?.28*(1-k)*Math.min(1,pass*6):0})`;ctx.fillRect(0,0,W,H);
  const inb=ease(seg(t,DUR-.65,DUR));if(inb>0){world(cam);onCheek(t,lerp(1250,SPOT[0],inb),lerp(200,SPOT[1]-340*HS_,inb)+Math.sin(t*23)*14*(1-inb),HS_,true)}
  grade();
  if(u<1){const q=ease(seg(t,OUT,21.1)),sx=(SPOT[0]-cam.x)*cam.z+540,sy=(SPOT[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(860,sy,q),Math.max(.25,Math.min(1,r/500)),1-seg(t,20.95,21.2))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<3.3)opening(t);else if(t<OUT){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
const baseWords=setWords;
window.setWords=(w,d)=>{const T=window.T_=w.map(x=>x.start);baseWords(w,d);
  window.EVENTS=[{t:0,type:'buzz',dur:2.5,g:-14},{t:T[3],type:'puncture',dur:.3,g:-9},{t:2.45,type:'whoosh',dur:.95,g:-9},
   {t:T[7],type:'scrape',dur:1.0,g:-13},{t:T[10],type:'puncture',dur:.25,g:-10},{t:T[11],type:'click',dur:.25,g:-13},{t:T[16],type:'scrape',dur:.6,g:-15},{t:T[20],type:'puncture',dur:.3,g:-9},
   {t:T[27],type:'liquid',dur:1.2,g:-12},{t:T[29],type:'suction',dur:1.6,g:-11},{t:T[35],type:'whoosh',dur:.6,g:-13},{t:T[42],type:'impact',dur:.45,g:-11},
   {t:14.0,type:'buzz',dur:.9,g:-16},{t:T[46],type:'liquid',dur:1.2,g:-12},{t:T[52],type:'thump',dur:.45,g:-11},
   {t:T[55],type:'scrape',dur:.8,g:-9},{t:T[55]+.85,type:'scrape',dur:.8,g:-10},{t:T[60],type:'scrape',dur:.7,g:-10},
   {t:OUT,type:'whoosh',dur:.9,g:-10},{t:d-.7,type:'buzz',dur:.7,g:-15}];};
